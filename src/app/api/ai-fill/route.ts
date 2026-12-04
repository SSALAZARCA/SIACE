import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { SUBSTANTIVE_ROLES } from "@/lib/rbac";

const AiFillRequestSchema = z.object({
  formato: z.enum(["snies", "cna"]).default("snies"),
  tipo: z.string().trim().min(1, "El campo 'tipo' es requerido.").max(100),
  subtipo: z.string().trim().max(100).optional(),
  datosDisponibles: z.record(z.unknown()).default({}),
  camposSolicitados: z.array(z.string().trim().max(100)).max(50).default([]),
});

const aiRateLimiter = new Map<string, { count: number; resetAt: number }>();
const AI_MAX_REQUESTS_PER_MINUTE = 10;

function checkAiRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = aiRateLimiter.get(userId);
  if (!entry || now > entry.resetAt) {
    aiRateLimiter.set(userId, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= AI_MAX_REQUESTS_PER_MINUTE) {
    return false;
  }
  entry.count++;
  return true;
}

/**
 * POST /api/ai-fill
 *
 * Recibe el tipo de formato (SNIES o CNA), un subtipo opcional, y los datos
 * ya cargados de la BD. Usa Google Gemini para generar textos cualitativos
 * (descripciones, narrativas, sugerencias de URLs) que complementen la
 * información cuantitativa que ya viene del auto-fill.
 *
 * Body esperado:
 * {
 *   formato: "snies" | "cna",
 *   tipo: string,          // Ej: "InformacionInstitucional", "Investigacion"
 *   subtipo?: string,      // Ej: "ComplementariaIES"
 *   datosDisponibles: Record<string, unknown>,  // Datos de BD
 *   camposSolicitados?: string[],               // Campos específicos a sugerir
 * }
 */

// ── Prompt system ─────────────────────────────────────────────────

const SYSTEM_PROMPT = `Eres un asistente experto en formularios SNIES (Sistema Nacional de Información de la Educación Superior de Colombia) y CNA (Credenciales de Acreditación Nacional de Calidad) para instituciones de educación superior colombianas.

Tus respuestas DEBEN ser:
1. En español formal y técnico-académico propio del sector educativo colombiano.
2. Basadas en los datos reales de la institución que se proporcionan.
3. Concisas pero completas — cada texto sugerido debe tener entre 50 y 300 palabras.
4. Format JSON válido con los campos solicitados.

Si no hay datos suficientes para un campo, indica "Requiere información adicional de la institución".

Para URLs de políticas/estatutos: Si no existen en la BD, sugiere una URL genérica basada en el nombre de la institución, o retorna "Pendiente de carga en portal institucional".

Nunca inventes datos numéricos — solo textos descriptivos y cualitativos.`;

// ── Prompts por tipo de formato ───────────────────────────────────

function buildPrompt(
  formato: string,
  tipo: string,
  subtipo: string | undefined,
  datosDisponibles: Record<string, unknown>,
  camposSolicitados: string[]
): string {
  const datosStr = JSON.stringify(datosDisponibles, null, 2);
  const camposStr = camposSolicitados.length > 0
    ? `Campos específicos a generar: ${camposSolicitados.join(", ")}`
    : "Genera todos los campos cualitativos relevantes para este formato.";

  return `FORMATO: ${formato.toUpperCase()}
TIPO: ${tipo}
SUBTIPO: ${subtipo || "N/A"}

DATOS DISPONIBLES DE LA INSTITUCIÓN:
${datosStr}

INSTRUCCIÓN:
${camposStr}

Genera un objeto JSON con las sugerencias para cada campo. Usa los nombres exactos de los campos SNIES/CNA como claves.
Si el campo es una URL, retorna una URL sugerida o "Pendiente de carga".
Si el campo es descriptivo, genera el texto basándote en los datos de la institución.
Si el campo es numérico o de selección, no lo incluyas (solo campos cualitativos).

Responde ÚNICAMENTE con el JSON, sin markdown ni explicaciones.`;
}

// ── Templates predefinidos por tipo ───────────────────────────────

/** Fallback cuando Gemini no está disponible — retorna textos template básicos. */
function getTemplateFallback(
  tipo: string,
  subtipo: string | undefined,
  datos: Record<string, unknown>
): Record<string, string> {
  const nombreIes = (datos.nombreIes as string) || (datos.nombre as string) || "la Institución";
  const nit = (datos.nit as string) || "";

  const templates: Record<string, Record<string, string>> = {
    "InformacionInstitucional:ComplementariaIES": {
      nombreEstatutoGeneral: `Estatuto General de ${nombreIes}`,
      urlEstatutoGeneral: "Pendiente de carga en portal institucional",
      nombreEstatutoDocente: `Estatuto Docente de ${nombreIes}`,
      urlEstatutoDocente: "Pendiente de carga en portal institucional",
      nombreReglamentoAdministrativo: `Reglamento Administrativo de ${nombreIes}`,
      urlReglamentoAdministrativo: "Pendiente de carga en portal institucional",
      nombreReglamentoEstudiantil: `Reglamento Estudiantil de ${nombreIes}`,
      urlReglamentoEstudiantil: "Pendiente de carga en portal institucional",
      urlRequisitosAdmision: "Pendiente de carga en portal institucional",
      urlProcesoAutoevaluacion: "Pendiente de carga en portal institucional",
      urlActividadesCulturales: "Pendiente de carga en portal institucional",
      urlActividadesDeportivas: "Pendiente de carga en portal institucional",
      urlAreasSalud: "Pendiente de carga en portal institucional",
      urlAreasSociales: "Pendiente de carga en portal institucional",
      urlProyeccionComunitaria: "Pendiente de carga en portal institucional",
      urlFinanciamientoEstudiantes: "Pendiente de carga en portal institucional",
      urlDirectorioAutoridades: "Pendiente de carga en portal institucional",
      nombreMaximoOrganoGobierno: `Consejo Superior de ${nombreIes}`,
      urlEleccionOrganoGobierno: "Pendiente de carga en portal institucional",
      urlParticipacionEstudiantil: "Pendiente de carga en portal institucional",
      urlParticipacionDocente: "Pendiente de carga en portal institucional",
    },
    InformacionInstitucional: {
      descripcionInstitucional: `${nombreIes} (NIT: ${nit}) es una institución de educación superior comprometida con la formación integral, la investigación y la proyección social. Con programas de pregrado, especialización, maestría y educación continua, la institución se distingue por su contribución al desarrollo regional y nacional.`,
      mision: `${nombreIes} tiene como misión formar profesionales íntegros mediante procesos de enseñanza, investigación y extensión que promuevan el conocimiento, la innovación y el servicio a la sociedad.`,
      vision: `${nombreIes} aspira a ser reconocida como una institución de educación superior de excelencia, líder en generación de conocimiento y formación de profesionales que contribuyan al desarrollo sostenible del país.`,
    },
    Investigacion: {
      descripcionLineaInvestigacion: `${nombreIes} desarrolla líneas de investigación articuladas con las necesidades del desarrollo regional y nacional, contribuyendo a la generación de conocimiento y la innovación en diversas áreas del saber.`,
      politicaInvestigacion: `La política de investigación de ${nombreIes} se orienta al fomento de la investigación científica, tecnológica e innovación, promoviendo la participación activa de docentes, estudiantes y comunidad en proyectos que generen impacto social.`,
    },
    Extension: {
      descripcionProyeccionSocial: `${nombreIes} ejecuta programas y proyectos de extensión y proyección social dirigidos a fortalecer el vínculo entre la institución y la comunidad, promoviendo el desarrollo sostenible y la mejora de la calidad de vida.`,
    },
    Internacionalizacion: {
      descripcionInternacionalizacion: `${nombreIes} promueve la internacionalización como estrategia transversal, facilitando movilidad académica de docentes y estudiantes, estableciendo convenios de cooperación con instituciones del exterior e integrando la dimensión internacional en todos sus procesos formativos.`,
    },
    Bienestar: {
      descripcionBienestar: `${nombreIes} cuenta con un programa integral de bienestar universitario que comprende actividades y servicios orientados al desarrollo físico, emocional, social y académico de la comunidad institucional, en concordancia con los principios de la Educación Superior.`,
    },
  };

  return templates[`${tipo}:${subtipo}`] || templates[tipo] || {};
}

// ── POST handler ──────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    const userRole = session.user.role || "";
    if (userRole !== "SuperAdmin" && !(SUBSTANTIVE_ROLES as readonly string[]).includes(userRole)) {
      return NextResponse.json({ error: "Permisos insuficientes para usar el asistente de IA." }, { status: 403 });
    }

    if (!checkAiRateLimit(session.user.id)) {
      return NextResponse.json(
        { error: "Límite de solicitudes de IA excedido. Intenta nuevamente en un minuto." },
        { status: 429 }
      );
    }

    const rawText = await request.text();
    if (rawText.length > 50_000) {
      return NextResponse.json({ error: "Payload demasiado grande (máx. 50 KB)." }, { status: 413 });
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
    }

    const validation = AiFillRequestSchema.safeParse(parsedBody);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0]?.message || "Solicitud inválida." },
        { status: 400 }
      );
    }

    const { formato, tipo, subtipo, datosDisponibles, camposSolicitados } = validation.data;

    // Intentar usar Gemini
    const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: "gemini-2.0-flash",
          systemInstruction: SYSTEM_PROMPT,
        });

        const prompt = buildPrompt(
          formato,
          tipo,
          subtipo,
          datosDisponibles,
          camposSolicitados
        );

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Extraer JSON de la respuesta
        let sugerencias: Record<string, unknown>;
        try {
          // Intentar parsear directamente
          sugerencias = JSON.parse(responseText);
        } catch {
          // Buscar JSON dentro de la respuesta (a veces viene con texto alrededor)
          const jsonMatch = responseText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            sugerencias = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error("No se pudo extraer JSON de la respuesta de Gemini");
          }
        }

        return NextResponse.json({
          success: true,
          source: "gemini",
          sugerencias,
          formato,
          tipo,
          subtipo,
        });
      } catch (geminiError) {
        console.error("Error con Gemini, usando fallback template:", geminiError);
        // Continuar con el fallback
      }
    }

    // Fallback: usar templates predefinidos cuando Gemini no está disponible
    const sugerencias = getTemplateFallback(tipo, subtipo, datosDisponibles);

    return NextResponse.json({
      success: true,
      source: "template",
      sugerencias,
      formato,
      tipo,
      subtipo,
      _nota: "Gemini no disponible — se usaron templates predefinidos. Configure GOOGLE_GENAI_API_KEY o GEMINI_API_KEY en .env para generar contenido dinámico con IA.",
    });
  } catch (error) {
    console.error("Error en /api/ai-fill:", error);
    return NextResponse.json(
      { error: "Error interno del servidor al procesar solicitud de IA." },
      { status: 500 }
    );
  }
}
