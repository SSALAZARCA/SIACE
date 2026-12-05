"use server";

/**
 * Auto-fill Server Actions para formularios SNIES y CNA.
 *
 * Cada función consulta la base de datos vía Prisma y retorna un objeto
 * con los campos precargados que el front-end puede inyectar en los formularios.
 *
 * Todas las funciones usan getActiveInstitucionId() para multi-tenancy
 * y validan que exista una sesión activa.
 */

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

// ─── Tipos auxiliares ─────────────────────────────────────────────

export type AutoFillResult = Record<string, unknown>;

interface AuthContext {
  institucionId: string | null;
}

/** Valida sesión y retorna institución activa. Lanza si no hay sesión. */
async function requireAuth(): Promise<AuthContext> {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");
  const institucionId = await getActiveInstitucionId();
  return { institucionId };
}

// ─── 1. Datos institucionales básicos ─────────────────────────────

/**
 * Auto-llena campos de información institucional básica SNIES:
 * nombre de la IES, NIT, estado, etc.
 */
export async function autoFillInstitucion(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const institucion = await prisma.institucion.findUnique({
      where: { id: institucionId },
      select: {
        nombre: true,
        nit: true,
        contacto: true,
        estado: true,
      },
    });

    if (!institucion) return {};

    return {
      nombreIes: institucion.nombre,
      nit: institucion.nit || "",
      estadoIes: institucion.estado || "Activo",
      contactoGeneral: institucion.contacto || "",
    };
  } catch (error) {
    console.error("Error auto-fill institución:", error);
    return {};
  }
}

// ─── 2. Información complementaria IES (URLs, reglamentos) ────────

/**
 * Auto-llena campos del formulario de información complementaria IES.
 * Para URLs de políticas que no están en la BD, retorna valores por defecto.
 */
export async function autoFillComplementariaIES(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const institucion = await prisma.institucion.findUnique({
      where: { id: institucionId },
      select: { nombre: true, nit: true },
    });

    // La información complementaria (estatutos, reglamentos, URLs)
    // generalmente no vive en la BD — se retornan valores sugeridos
    return {
      nombreEstatutoGeneral: `Estatuto General ${institucion?.nombre || ""}`,
      nombreEstatutoDocente: `Estatuto Docente ${institucion?.nombre || ""}`,
      nombreReglamentoAdministrativo: `Reglamento Administrativo ${institucion?.nombre || ""}`,
      nombreReglamentoEstudiantil: `Reglamento Estudiantil ${institucion?.nombre || ""}`,
      nombreMaximoOrganoGobierno: `Consejo Superior ${institucion?.nombre || ""}`,
      // URLs pendientes de carga
      urlEstatutoGeneral: "Pendiente de carga",
      urlEstatutoDocente: "Pendiente de carga",
      urlReglamentoAdministrativo: "Pendiente de carga",
      urlReglamentoEstudiantil: "Pendiente de carga",
      urlRequisitosAdmision: "Pendiente de carga",
      urlProcesoAutoevaluacion: "Pendiente de carga",
      urlActividadesCulturales: "Pendiente de carga",
      urlActividadesDeportivas: "Pendiente de carga",
      urlAreasSalud: "Pendiente de carga",
      urlAreasSociales: "Pendiente de carga",
      urlProyeccionComunitaria: "Pendiente de carga",
      urlFinanciamientoEstudiantes: "Pendiente de carga",
      urlDirectorioAutoridades: "Pendiente de carga",
      urlEleccionOrganoGobierno: "Pendiente de carga",
      urlParticipacionEstudiantil: "Pendiente de carga",
      urlParticipacionDocente: "Pendiente de carga",
    };
  } catch (error) {
    console.error("Error auto-fill complementaria IES:", error);
    return {};
  }
}

// ─── 3. Unidad organizacional ─────────────────────────────────────

/**
 * Auto-llena el listado de unidades organizacionales SNIES desde la BD.
 * Retorna un array de objetos, cada uno con los campos del formato SNIES.
 */
export async function autoFillUnidadesOrganizacionales(): Promise<AutoFillResult[]> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return [];

    const unidades = await prisma.unidadOrganizacional.findMany({
      where: institucionId ? { institucionId } : {},
      select: {
        codigo: true,
        nombre: true,
        tipo: true,
        descripcion: true,
        mision: true,
        vision: true,
      },
      orderBy: { nombre: "asc" },
    });

    return unidades.map((u) => ({
      codigoUnidadOrganizacional: u.codigo,
      idTipoUndOrganizacional: u.tipo,
      nombreUnidad: u.nombre,
      idPais: "170", // Colombia
      idMunicipio: "11001", // Bogotá por defecto
      fechaCreacionUnidad: new Date().toISOString().split("T")[0],
      emailUnidad: "",
      urlUnidad: "",
      // Campos extra del dominio
      descripcion: u.descripcion || "",
      mision: u.mision || "",
      vision: u.vision || "",
    }));
  } catch (error) {
    console.error("Error auto-fill unidades organizacionales:", error);
    return [];
  }
}

// ─── 4. Población estudiantil ─────────────────────────────────────

/**
 * Auto-llena totales de población estudiantil SNIES desde la BD.
 * Retorna conteos por programa, nivel, etc.
 */
export async function autoFillPoblacionEstudiantil(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    // Total de estudiantes
    const totalEstudiantes = await prisma.estudiante.count({ where });

    // Estudiantes por programa
    const estudiantesPorPrograma = await prisma.estudiante.groupBy({
      by: ["programaId"],
      where,
      _count: { id: true },
    });

    // Programas educativos para mapear nombres
    const programas = await prisma.programaEducativo.findMany({
      where: institucionId ? { institucionId } : {},
      select: { id: true, nombre: true, nivel: true, codigoSnies: true },
    });

    const programaMap = new Map(programas.map((p) => [p.id, p]));

    const detallePorPrograma = estudiantesPorPrograma.map((ep) => {
      const prog = programaMap.get(ep.programaId || "");
      return {
        programa: prog?.nombre || "Sin programa",
        nivel: prog?.nivel || "",
        codigoSnies: prog?.codigoSnies || "",
        totalEstudiantes: ep._count.id,
      };
    });

    // Estudiantes por cohorte
    const totalCohortes = await prisma.cohorte.count({ where });

    return {
      totalEstudiantes,
      totalCohortes,
      totalProgramas: programas.length,
      detallePorPrograma,
    };
  } catch (error) {
    console.error("Error auto-fill población estudiantil:", error);
    return {};
  }
}

// ─── 5. Recurso humano (docentes) ─────────────────────────────────

/**
 * Auto-llena datos de recurso humano SNIES: total docentes, por contrato, por escalafón.
 */
export async function autoFillRecursoHumano(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    const totalDocentes = await prisma.docente.count({ where });

    // Docentes por tipo de contrato
    const porContrato = await prisma.docente.groupBy({
      by: ["tipoContrato"],
      where,
      _count: { id: true },
    });

    // Docentes por escalafón
    const porEscalafon = await prisma.docente.groupBy({
      by: ["escalafon"],
      where,
      _count: { id: true },
    });

    // Docentes por unidad
    const porUnidad = await prisma.docente.groupBy({
      by: ["unidadId"],
      where,
      _count: { id: true },
    });

    const unidades = await prisma.unidadOrganizacional.findMany({
      where: institucionId ? { institucionId } : {},
      select: { id: true, nombre: true },
    });

    const unidadMap = new Map(unidades.map((u) => [u.id, u.nombre]));

    return {
      totalDocentes,
      docentesPorContrato: porContrato.map((c) => ({
        tipo: c.tipoContrato || "No especificado",
        total: c._count.id,
      })),
      docentesPorEscalafon: porEscalafon.map((e) => ({
        escalafon: e.escalafon || "No especificado",
        total: e._count.id,
      })),
      docentesPorUnidad: porUnidad.map((u) => ({
        unidad: unidadMap.get(u.unidadId || "") || "Sin unidad",
        total: u._count.id,
      })),
    };
  } catch (error) {
    console.error("Error auto-fill recurso humano:", error);
    return {};
  }
}

// ─── 6. Investigación ─────────────────────────────────────────────

/**
 * Auto-llena datos de investigación SNIES: proyectos, grupos, semilleros.
 */
export async function autoFillInvestigacion(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    const totalProyectos = await prisma.proyectoInvestigacion.count({ where });
    const totalGrupos = await prisma.grupoInvestigacion.count({ where });

    // Proyectos por estado
    const proyectosPorEstado = await prisma.proyectoInvestigacion.groupBy({
      by: ["estado"],
      where,
      _count: { id: true },
    });

    // Grupos por categoría
    const gruposPorCategoria = await prisma.grupoInvestigacion.groupBy({
      by: ["categoria"],
      where,
      _count: { id: true },
    });

    // Presupuesto total de investigación
    const presupuestoResult = await prisma.proyectoInvestigacion.aggregate({
      where,
      _sum: { presupuesto: true },
    });

    return {
      totalProyectosInvestigacion: totalProyectos,
      totalGruposInvestigacion: totalGrupos,
      proyectosPorEstado: proyectosPorEstado.map((p) => ({
        estado: p.estado || "No definido",
        total: p._count.id,
      })),
      gruposPorCategoria: gruposPorCategoria.map((g) => ({
        categoria: g.categoria || "Sin categoría",
        total: g._count.id,
      })),
      presupuestoTotalInvestigacion: presupuestoResult._sum.presupuesto || 0,
    };
  } catch (error) {
    console.error("Error auto-fill investigación:", error);
    return {};
  }
}

// ─── 7. Extensión ─────────────────────────────────────────────────

/**
 * Auto-llena datos de proyección social / extensión SNIES.
 */
export async function autoFillExtension(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    const totalProyectos = await prisma.proyectoExtension.count({ where });

    // Valor total de proyectos de extensión
    const valorTotal = await prisma.proyectoExtension.aggregate({
      where,
      _sum: { valorProyecto: true },
    });

    // Proyectos por año
    const proyectosPorAno = await prisma.proyectoExtension.groupBy({
      by: ["ano"],
      where,
      _count: { id: true },
      orderBy: { ano: "desc" },
    });

    return {
      totalProyectosExtension: totalProyectos,
      valorTotalExtension: valorTotal._sum.valorProyecto || 0,
      proyectosPorAno: proyectosPorAno
        .filter((p) => p.ano !== null)
        .map((p) => ({
          ano: p.ano,
          total: p._count.id,
        })),
    };
  } catch (error) {
    console.error("Error auto-fill extensión:", error);
    return {};
  }
}

// ─── 8. Internacionalización ──────────────────────────────────────

/**
 * Auto-llena datos de internacionalización SNIES: convenios y movilidad.
 */
export async function autoFillInternacionalizacion(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    const totalConvenios = await prisma.convenioInternacional.count({ where });
    const totalMovilidades = await prisma.movilidad.count({ where });

    // Convenios por país
    const conveniosPorPais = await prisma.convenioInternacional.groupBy({
      by: ["pais"],
      where,
      _count: { id: true },
    });

    // Convenios por tipo
    const conveniosPorTipo = await prisma.convenioInternacional.groupBy({
      by: ["tipo"],
      where,
      _count: { id: true },
    });

    // Movilidades por tipo
    const movilidadesPorTipo = await prisma.movilidad.groupBy({
      by: ["tipoMovilidad"],
      where,
      _count: { id: true },
    });

    // Movilidades por rol
    const movilidadesPorRol = await prisma.movilidad.groupBy({
      by: ["rol"],
      where,
      _count: { id: true },
    });

    // Países únicos
    const paisesUnicos = await prisma.convenioInternacional.findMany({
      where,
      select: { pais: true },
      distinct: ["pais"],
    });

    return {
      totalConveniosInternacionales: totalConvenios,
      totalMovilidades,
      totalPaisesConvenio: paisesUnicos.length,
      conveniosPorPais: conveniosPorPais.map((c) => ({
        pais: c.pais,
        total: c._count.id,
      })),
      conveniosPorTipo: conveniosPorTipo.map((c) => ({
        tipo: c.tipo,
        total: c._count.id,
      })),
      movilidadesPorTipo: movilidadesPorTipo.map((m) => ({
        tipo: m.tipoMovilidad,
        total: m._count.id,
      })),
      movilidadesPorRol: movilidadesPorRol.map((m) => ({
        rol: m.rol,
        total: m._count.id,
      })),
    };
  } catch (error) {
    console.error("Error auto-fill internacionalización:", error);
    return {};
  }
}

// ─── 9. Bienestar ─────────────────────────────────────────────────

/**
 * Auto-llena datos de bienestar SNIES: actividades y servicios.
 */
export async function autoFillBienestar(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    const totalActividades = await prisma.actividadBienestar.count({ where });
    const totalServicios = await prisma.servicioBienestar.count({ where });

    // Actividades por tipo
    const actividadesPorTipo = await prisma.actividadBienestar.groupBy({
      by: ["tipo"],
      where,
      _count: { id: true },
    });

    // Servicios por tipo
    const serviciosPorTipo = await prisma.servicioBienestar.groupBy({
      by: ["tipo"],
      where,
      _count: { id: true },
    });

    // Presupuesto total de actividades de bienestar
    const presupuestoBienestar = await prisma.actividadBienestar.aggregate({
      where,
      _sum: { presupuesto: true },
    });

    return {
      totalActividadesBienestar: totalActividades,
      totalServiciosBienestar: totalServicios,
      presupuestoTotalBienestar: presupuestoBienestar._sum.presupuesto || 0,
      actividadesPorTipo: actividadesPorTipo.map((a) => ({
        tipo: a.tipo,
        total: a._count.id,
      })),
      serviciosPorTipo: serviciosPorTipo.map((s) => ({
        tipo: s.tipo,
        total: s._count.id,
      })),
    };
  } catch (error) {
    console.error("Error auto-fill bienestar:", error);
    return {};
  }
}

// ─── 10. Programas educativos ────────────────────────────────────

/**
 * Auto-llena listado de programas educativos SNIES con niveles y duración.
 */
export async function autoFillProgramasEducativos(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    const programas = await prisma.programaEducativo.findMany({
      where,
      select: {
        id: true,
        codigoSnies: true,
        nombre: true,
        nivel: true,
        descripcion: true,
        estatus: true,
        unidadId: true,
        _count: {
          select: {
            estudiantes: true,
            aulas: true,
            gruposInvestigacion: true,
          },
        },
      },
      orderBy: { nombre: "asc" },
    });

    // Obtener nombres de unidades
    const unidadIdSet = new Set<string>();
    for (const p of programas) {
      if (p.unidadId) unidadIdSet.add(p.unidadId);
    }
    const unidadIds = Array.from(unidadIdSet);
    const unidades = await prisma.unidadOrganizacional.findMany({
      where: { id: { in: unidadIds } },
      select: { id: true, nombre: true },
    });
    const unidadMap = new Map(unidades.map((u) => [u.id, u.nombre]));

    return {
      totalProgramas: programas.length,
      programas: programas.map((p) => ({
        codigoSnies: p.codigoSnies || "",
        nombre: p.nombre,
        nivel: p.nivel,
        estatus: p.estatus || "Activo",
        unidad: unidadMap.get(p.unidadId) || "",
        totalEstudiantes: p._count.estudiantes,
        totalAulas: p._count.aulas,
        totalGruposInvestigacion: p._count.gruposInvestigacion,
      })),
    };
  } catch (error) {
    console.error("Error auto-fill programas educativos:", error);
    return {};
  }
}

// ─── 11. Recursos (físicos y tecnológicos) ────────────────────────

/**
 * Auto-llena datos de recursos SNIES (infraestructura y tecnología).
 */
export async function autoFillRecursos(): Promise<AutoFillResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return {};

    const where = institucionId ? { institucionId } : {};

    const totalFisicos = await prisma.recursoFisico.count({ where });
    const totalTecnologicos = await prisma.recursoTecnologico.count({ where });
    const totalAulas = await prisma.aula.count({ where });

    // Recursos físicos por tipo
    const fisicosPorTipo = await prisma.recursoFisico.groupBy({
      by: ["tipo"],
      where,
      _count: { id: true },
    });

    // Recursos tecnológicos por tipo
    const tecnologicosPorTipo = await prisma.recursoTecnologico.groupBy({
      by: ["tipo"],
      where,
      _count: { id: true },
    });

    // Capacidad total de aulas
    const capacidadAulas = await prisma.aula.aggregate({
      where,
      _sum: { capacidad: true },
    });

    return {
      totalRecursosFisicos: totalFisicos,
      totalRecursosTecnologicos: totalTecnologicos,
      totalAulas,
      capacidadTotalAulas: capacidadAulas._sum.capacidad || 0,
      recursosFisicosPorTipo: fisicosPorTipo.map((r) => ({
        tipo: r.tipo,
        total: r._count.id,
      })),
      recursosTecnologicosPorTipo: tecnologicosPorTipo.map((r) => ({
        tipo: r.tipo,
        total: r._count.id,
      })),
    };
  } catch (error) {
    console.error("Error auto-fill recursos:", error);
    return {};
  }
}

// ─── 12. Datos consolidados CNA (Credenciales de Acreditación) ──

/**
 * Auto-llena todos los datos necesarios para los formularios CNA
 * de una sola vez, agrupados por dimensión.
 */
export async function autoFillCNACompleto(): Promise<AutoFillResult> {
  try {
    const [institucion, programas, recursoHumano, investigacion, extension, internacionalizacion, bienestar, recursos] =
      await Promise.all([
        autoFillInstitucion(),
        autoFillProgramasEducativos(),
        autoFillRecursoHumano(),
        autoFillInvestigacion(),
        autoFillExtension(),
        autoFillInternacionalizacion(),
        autoFillBienestar(),
        autoFillRecursos(),
      ]);

    return {
      informacionBasica: institucion,
      programasEducativos: programas,
      recursoHumano,
      investigacion,
      extension,
      internacionalizacion,
      bienestar,
      recursos,
    };
  } catch (error) {
    console.error("Error auto-fill CNA completo:", error);
    return {};
  }
}

// ─── 13. Datos consolidados SNIES por tipo ───────────────────────

/**
 * Dispatch centralizado: dado el tipo/subtipo del formulario SNIES,
 * retorna los datos de BD correspondientes.
 */
export async function autoFillSniesByTipo(
  tipo: string,
  subtipo?: string
): Promise<AutoFillResult> {
  const key = subtipo ? `${tipo}:${subtipo}` : tipo;

  const handlers: Record<string, () => Promise<AutoFillResult | AutoFillResult[]>> = {
    "InformacionInstitucional:ComplementariaIES": autoFillComplementariaIES,
    "InformacionInstitucional:UnidadOrganizacional": async () => ({
      unidades: await autoFillUnidadesOrganizacionales(),
    }),
    "PoblacionEstudiantil": autoFillPoblacionEstudiantil,
    "RecursoHumano": autoFillRecursoHumano,
    "Investigacion": autoFillInvestigacion,
    "Extension": autoFillExtension,
    "Internacionalizacion": autoFillInternacionalizacion,
    "Bienestar": autoFillBienestar,
    "InformacionFinanciera": autoFillInstitucion, // fallback básico
  };

  const handler = handlers[key] || handlers[tipo];

  if (!handler) {
    return {
      _mensaje: `No hay auto-fill configurado para tipo="${tipo}" subtipo="${subtipo}". Se retornan datos básicos.`,
      ...(await autoFillInstitucion()),
    };
  }

  try {
    const data = await handler();
    return typeof data === "object" && !Array.isArray(data) ? data : { registros: data };
  } catch (error) {
    console.error(`Error auto-fill para ${key}:`, error);
    return {};
  }
}
