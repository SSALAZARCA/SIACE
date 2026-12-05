"use server";

/**
 * Server Actions para el Motor de Generación de Horarios
 */

import {
  GeneracionInput,
  GeneracionResultado,
  HorarioSlot,
  cargarAsignaturas,
  cargarDocentesConDisponibilidad,
  cargarEspaciosConDisponibilidad,
  construirVariables,
  construirDominios,
  backtracking,
  convertirAsignacionAHorarios,
  validarHorarioCompleto,
  SolverContext,
} from "@/lib/horarios-engine";
import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { MANAGEMENT_ROLES, requireTenantContext } from "@/lib/rbac";

export type * from "@/lib/horarios-engine";

export async function generarHorarioAutomatico(input: GeneracionInput): Promise<GeneracionResultado> {
  const inicioTiempo = Date.now();
  const conflictos: string[] = [];
  const advertencias: string[] = [];

  try {
    const { institucionId } = await requireTenantContext(MANAGEMENT_ROLES);

    const [asignaturas, docentes, espacios] = await Promise.all([
      cargarAsignaturas(institucionId, input.programaIds),
      cargarDocentesConDisponibilidad(institucionId),
      cargarEspaciosConDisponibilidad(institucionId),
    ]);

    if (asignaturas.length === 0) {
      return {
        exito: false,
        horarios: [],
        conflictos: ["No hay asignaturas configuradas"],
        advertencias: [],
        estadisticas: {
          asignaturasProgramadas: 0,
          gruposProgramados: 0,
          conflictosDetectados: 0,
          tiempoEjecucionMs: Date.now() - inicioTiempo,
        },
      };
    }

    const variables = construirVariables(asignaturas);
    const dominios = construirDominios(variables, docentes, espacios, [], input.prioridad || "default");

    const ctx: SolverContext = {
      iteraciones: 0,
      maxIteraciones: Math.min(input.maxIteraciones || 10000, 100000),
    };

    const asignacion = backtracking({}, variables, dominios, docentes, espacios, [], input.prioridad || "default", ctx);

    if (!asignacion) {
      conflictos.push("No se encontró solución factible con las restricciones actuales");
      return {
        exito: false,
        horarios: [],
        conflictos,
        advertencias,
        estadisticas: {
          asignaturasProgramadas: 0,
          gruposProgramados: 0,
          conflictosDetectados: conflictos.length,
          tiempoEjecucionMs: Date.now() - inicioTiempo,
        },
      };
    }

    const horariosGenerados = convertirAsignacionAHorarios(asignacion, variables);
    const validacion = validarHorarioCompleto(horariosGenerados, docentes, espacios, variables);
    conflictos.push(...validacion.conflictos);
    advertencias.push(...validacion.advertencias);

    const exito = conflictos.length === 0;

    return {
      exito,
      horarios: horariosGenerados,
      conflictos,
      advertencias,
      estadisticas: {
        asignaturasProgramadas: new Set(horariosGenerados.map((h) => h.asignaturaId)).size,
        gruposProgramados: horariosGenerados.length,
        conflictosDetectados: conflictos.length,
        tiempoEjecucionMs: Date.now() - inicioTiempo,
      },
    };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return {
      exito: false,
      horarios: [],
      conflictos: [error],
      advertencias: [],
      estadisticas: {
        asignaturasProgramadas: 0,
        gruposProgramados: 0,
        conflictosDetectados: 1,
        tiempoEjecucionMs: Date.now() - inicioTiempo,
      },
    };
  }
}

export async function ejecutarGeneracionHorario(input: GeneracionInput): Promise<GeneracionResultado> {
  return generarHorarioAutomatico(input);
}

export async function guardarHorarioGenerado(
  horarios: HorarioSlot[],
  ano: number,
  semestre: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { user, institucionId } = await requireTenantContext(MANAGEMENT_ROLES);

    if (!Array.isArray(horarios) || horarios.length === 0) {
      return { success: false, error: "No se puede guardar una programación de horarios vacía." };
    }

    // Validar que todas las asignaturas referenciadas pertenezcan a la institución activa
    const asignaturaIds = Array.from(new Set(horarios.map((h) => h.asignaturaId)));
    const validAsignaturas = await prisma.asignatura.findMany({
      where: { id: { in: asignaturaIds }, institucionId },
      select: { id: true },
    });
    if (validAsignaturas.length !== asignaturaIds.length) {
      return { success: false, error: "Una o más asignaturas no pertenecen a la institución activa." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.asignacionDocente.deleteMany({
        where: {
          horario: { institucionId, ano, semestre },
        },
      });

      await tx.horario.deleteMany({
        where: { institucionId, ano, semestre },
      });

      for (const h of horarios) {
        const horario = await tx.horario.create({
          data: {
            asignaturaId: h.asignaturaId,
            grupo: h.grupo,
            diaSemana: h.diaSemana,
            horaInicio: h.horaInicio,
            horaFin: h.horaFin,
            aulaId: h.aulaId,
            programaId: h.programaId,
            ano,
            semestre,
            estado: "Generado",
            institucionId,
          },
        });

        if (h.docenteId) {
          await tx.asignacionDocente.create({
            data: {
              horarioId: horario.id,
              docenteId: h.docenteId,
              institucionId,
            },
          });
        }
      }
    });

    await logAudit(user.id, "SAVE", "Horario", `Saved ${horarios.length} horarios for ${ano}-${semestre}`);
    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido al guardar horario";
    return { success: false, error };
  }
}