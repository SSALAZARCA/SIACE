"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { MANAGEMENT_ROLES, requireTenantContext, SUBSTANTIVE_ROLES } from "@/lib/rbac";

const CreateRapSchema = z.object({
  programaId: z.string().min(1, "El programa educativo es requerido"),
  codigo: z.string().trim().min(2, "El código es requerido (ej. RAP-01)").max(40),
  descripcion: z.string().trim().min(5, "La descripción debe tener al menos 5 caracteres").max(2000),
  categoria: z.enum(["Saber", "Saber Hacer", "Saber Ser", "Genérico", "Específico"]).optional(),
  nivelEsperado: z.enum(["Inicial", "Intermedio", "Avanzado"]).optional(),
});

const UpsertTributacionSchema = z.object({
  rapId: z.string().min(1),
  asignaturaId: z.string().min(1),
  nivelAporte: z.enum(["Introductorio", "Medio", "Avanzado"]),
  ponderacion: z.number().min(0).max(100).optional(),
  actividadEvaluacion: z.string().trim().max(500).optional(),
  criterioEvaluacion: z.string().trim().max(500).optional(),
});

export async function getRapsMatrixData(programaId?: string) {
  try {
    const { institucionId } = await requireTenantContext(SUBSTANTIVE_ROLES);

    const programas = await prisma.programaEducativo.findMany({
      where: { unidad: { institucionId } },
      select: { id: true, nombre: true, nivel: true, codigoSnies: true },
      orderBy: { nombre: "asc" },
    });

    const selectedProgramaId =
      programaId && programas.some((p) => p.id === programaId)
        ? programaId
        : programas[0]?.id || null;

    if (!selectedProgramaId) {
      return {
        programas,
        selectedProgramaId: null,
        raps: [],
        asignaturas: [],
        tributaciones: [],
        alertas: [],
      };
    }

    const [raps, allAsignaturas, tributaciones] = await Promise.all([
      prisma.resultadoAprendizaje.findMany({
        where: { programaId: selectedProgramaId, institucionId },
        orderBy: { codigo: "asc" },
      }),
      prisma.asignatura.findMany({
        where: { institucionId },
        select: { id: true, codigo: true, nombre: true, semestreNivel: true, programaIds: true },
        orderBy: [{ semestreNivel: "asc" }, { codigo: "asc" }],
      }),
      prisma.matrizTributacionRAP.findMany({
        where: { institucionId, rap: { programaId: selectedProgramaId } },
      }),
    ]);

    const asignaturas = allAsignaturas.filter((a) => {
      const ids = (a.programaIds || "").split(",").map((s) => s.trim()).filter(Boolean);
      return ids.length === 0 || ids.includes(selectedProgramaId);
    });

    // Alertas automáticas Decreto 1330
    const alertas: Array<{ tipo: "error" | "warning"; mensaje: string }> = [];
    for (const rap of raps) {
      const aportes = tributaciones.filter((t) => t.rapId === rap.id);
      if (aportes.length === 0) {
        alertas.push({
          tipo: "error",
          mensaje: `${rap.codigo} no tiene ninguna asignatura tributando (brecha curricular Decreto 1330).`,
        });
      } else if (!aportes.some((a) => a.nivelAporte === "Avanzado")) {
        alertas.push({
          tipo: "warning",
          mensaje: `${rap.codigo} aún no alcanza nivel de aporte "Avanzado" en ninguna asignatura.`,
        });
      }
    }

    return {
      programas,
      selectedProgramaId,
      raps,
      asignaturas,
      tributaciones,
      alertas,
    };
  } catch (error) {
    console.error("Error cargando matriz RAPs:", error);
    return {
      programas: [],
      selectedProgramaId: null,
      raps: [],
      asignaturas: [],
      tributaciones: [],
      alertas: [],
    };
  }
}

export async function createRap(data: {
  programaId: string;
  codigo: string;
  descripcion: string;
  categoria?: string;
  nivelEsperado?: string;
}) {
  try {
    const { user, institucionId } = await requireTenantContext(MANAGEMENT_ROLES);
    const validated = CreateRapSchema.parse(data);

    // Verificar que el programa pertenezca a la institución activa
    const prog = await prisma.programaEducativo.findFirst({
      where: { id: validated.programaId, unidad: { institucionId } },
      select: { id: true },
    });
    if (!prog) {
      return { success: false, error: "Programa educativo no encontrado en tu institución." };
    }

    const rap = await prisma.resultadoAprendizaje.create({
      data: {
        programaId: prog.id,
        codigo: validated.codigo.toUpperCase(),
        descripcion: validated.descripcion,
        categoria: validated.categoria || null,
        nivelEsperado: validated.nivelEsperado || null,
        institucionId,
      },
    });

    await logAudit(user.id, "CREATE", "ResultadoAprendizaje", `Created RAP ${rap.codigo} for programa ${prog.id}`);
    revalidatePath("/docencia/raps");
    return { success: true, data: rap };
  } catch (error: unknown) {
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear Resultado de Aprendizaje.";
    return { success: false, error: message };
  }
}

export async function deleteRap(id: string) {
  try {
    const { user, institucionId } = await requireTenantContext(MANAGEMENT_ROLES);
    const existing = await prisma.resultadoAprendizaje.findFirst({
      where: { id, institucionId },
    });
    if (!existing) {
      return { success: false, error: "RAP no encontrado o no autorizado." };
    }

    await prisma.resultadoAprendizaje.delete({ where: { id: existing.id } });
    await logAudit(user.id, "DELETE", "ResultadoAprendizaje", `Deleted RAP ${id}`);
    revalidatePath("/docencia/raps");
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Error al eliminar RAP." };
  }
}

export async function upsertTributacionRap(data: {
  rapId: string;
  asignaturaId: string;
  nivelAporte: string;
  ponderacion?: number;
  actividadEvaluacion?: string;
  criterioEvaluacion?: string;
}) {
  try {
    const { user, institucionId } = await requireTenantContext(MANAGEMENT_ROLES);
    const validated = UpsertTributacionSchema.parse(data);

    const [rap, asignatura] = await Promise.all([
      prisma.resultadoAprendizaje.findFirst({ where: { id: validated.rapId, institucionId }, select: { id: true } }),
      prisma.asignatura.findFirst({ where: { id: validated.asignaturaId, institucionId }, select: { id: true } }),
    ]);

    if (!rap || !asignatura) {
      return { success: false, error: "El RAP o la asignatura no pertenecen a tu institución." };
    }

    const row = await prisma.matrizTributacionRAP.upsert({
      where: {
        rapId_asignaturaId: {
          rapId: rap.id,
          asignaturaId: asignatura.id,
        },
      },
      update: {
        nivelAporte: validated.nivelAporte,
        ponderacion: validated.ponderacion ?? null,
        actividadEvaluacion: validated.actividadEvaluacion ?? null,
        criterioEvaluacion: validated.criterioEvaluacion ?? null,
      },
      create: {
        rapId: rap.id,
        asignaturaId: asignatura.id,
        nivelAporte: validated.nivelAporte,
        ponderacion: validated.ponderacion ?? null,
        actividadEvaluacion: validated.actividadEvaluacion ?? null,
        criterioEvaluacion: validated.criterioEvaluacion ?? null,
        institucionId,
      },
    });

    await logAudit(user.id, "UPSERT", "MatrizTributacionRAP", `RAP ${rap.id} x Asig ${asignatura.id} -> ${validated.nivelAporte}`);
    revalidatePath("/docencia/raps");
    return { success: true, data: row };
  } catch (error: unknown) {
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al guardar tributación RAP.";
    return { success: false, error: message };
  }
}

export async function deleteTributacionRap(rapId: string, asignaturaId: string) {
  try {
    const { user, institucionId } = await requireTenantContext(MANAGEMENT_ROLES);
    const existing = await prisma.matrizTributacionRAP.findFirst({
      where: { rapId, asignaturaId, institucionId },
    });
    if (!existing) {
      return { success: false, error: "Registro de tributación no encontrado." };
    }

    await prisma.matrizTributacionRAP.delete({ where: { id: existing.id } });
    await logAudit(user.id, "DELETE", "MatrizTributacionRAP", `Removed RAP ${rapId} x Asig ${asignaturaId}`);
    revalidatePath("/docencia/raps");
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Error al eliminar tributación." };
  }
}
