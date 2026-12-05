"use server";

/**
 * Server Actions para Módulo de Gestión de Horarios.
 * CRUD completo para Asignaturas, Disponibilidad, Horarios y Asignaciones.
 */

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

// ─── Tipos auxiliares ─────────────────────────────────────────────

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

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

// ─── ASIGNATURAS ──────────────────────────────────────────────────

export interface AsignaturaInput {
  codigo: string;
  nombre: string;
  creditos?: number;
  semestreNivel?: number;
  intensidadHorariaTeoricaSemanal?: number | null;
  intensidadHorariaPracticaSemanal?: number | null;
  intensidadHorariaLaboratorioSemanal?: number | null;
  estimadoEstudiantesPorGrupo?: number | null;
  numeroGrupos?: number;
  requisitosAula?: string | null;
  prerrequisitos?: string | null;
  correquisitos?: string | null;
  bloquesHorariosPreferidos?: string | null;
  bloquesHorariosNoDisponibles?: string | null;
  programaIds: string; // comma-separated
}

export async function getAsignaturas(): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const asignaturas = await prisma.asignatura.findMany({
      where: { institucionId },
      orderBy: { codigo: "asc" },
    });

    return { success: true, data: asignaturas };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function createAsignatura(input: AsignaturaInput): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    // Check unique codigo
    const existing = await prisma.asignatura.findUnique({ where: { codigo: input.codigo } });
    if (existing) return { success: false, error: "El código de asignatura ya existe" };

    const asignatura = await prisma.asignatura.create({
      data: {
        ...input,
        institucionId,
      },
    });

    return { success: true, data: asignatura };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function updateAsignatura(id: string, input: Partial<AsignaturaInput>): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const asignatura = await prisma.asignatura.update({
      where: { id, institucionId },
      data: input,
    });

    return { success: true, data: asignatura };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function deleteAsignatura(id: string): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    await prisma.asignatura.delete({ where: { id, institucionId } });
    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

// ─── DISPONIBILIDAD DOCENTE ───────────────────────────────────────

export interface DisponibilidadDocenteInput {
  docenteId: string;
  asignaturaId?: string | null;
  diaSemana: string;
  horaInicio: string; // HH:MM
  horaFin: string;    // HH:MM
  tipoDisponibilidad?: string;
  notas?: string | null;
}

export async function getDisponibilidadesDocente(): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const data = await prisma.disponibilidadDocente.findMany({
      where: { institucionId },
      orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
      include: { asignatura: { select: { codigo: true, nombre: true } } },
    });

    return { success: true, data };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function createDisponibilidadDocente(input: DisponibilidadDocenteInput): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const data = await prisma.disponibilidadDocente.create({
      data: { ...input, institucionId },
    });

    return { success: true, data };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function updateDisponibilidadDocente(id: string, input: Partial<DisponibilidadDocenteInput>): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const data = await prisma.disponibilidadDocente.update({
      where: { id, institucionId },
      data: input,
    });

    return { success: true, data };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function deleteDisponibilidadDocente(id: string): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    await prisma.disponibilidadDocente.delete({ where: { id, institucionId } });
    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

// ─── DISPONIBILIDAD ESPACIO ───────────────────────────────────────

export interface DisponibilidadEspacioInput {
  espacioId: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  tipoDisponibilidad?: string;
  notas?: string | null;
}

export async function getDisponibilidadesEspacio(): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const data = await prisma.disponibilidadEspacio.findMany({
      where: { institucionId },
      orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
    });

    return { success: true, data };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function createDisponibilidadEspacio(input: DisponibilidadEspacioInput): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const data = await prisma.disponibilidadEspacio.create({
      data: { ...input, institucionId },
    });

    return { success: true, data };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function updateDisponibilidadEspacio(id: string, input: Partial<DisponibilidadEspacioInput>): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const data = await prisma.disponibilidadEspacio.update({
      where: { id, institucionId },
      data: input,
    });

    return { success: true, data };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function deleteDisponibilidadEspacio(id: string): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    await prisma.disponibilidadEspacio.delete({ where: { id, institucionId } });
    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

// ─── HORARIOS ──────────────────────────────────────────────────────

export interface HorarioInput {
  asignaturaId: string;
  grupo: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  aulaId?: string | null;
  programaId?: string | null;
  ano: number;
  semestre: string;
  estado?: string;
}

export async function getHorarios(params?: { ano?: number; semestre?: string; programaId?: string }): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const where: Record<string, unknown> = { institucionId };
    if (params?.ano) where.ano = params.ano;
    if (params?.semestre) where.semestre = params.semestre;
    if (params?.programaId) where.programaId = params.programaId;

    const horarios = await prisma.horario.findMany({
      where,
      include: {
        asignatura: { select: { codigo: true, nombre: true } },
        asignacion: { select: { docenteId: true } },
      },
      orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
    });

    return { success: true, data: horarios };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function createHorario(input: HorarioInput): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const horario = await prisma.horario.create({
      data: { ...input, institucionId },
    });

    return { success: true, data: horario };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function createHorariosBulk(inputs: HorarioInput[]): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const result = await prisma.horario.createMany({
      data: inputs.map(i => ({ ...i, institucionId })),
      skipDuplicates: true,
    });

    return { success: true, data: { count: result.count } };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function updateHorario(id: string, input: Partial<HorarioInput>): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const horario = await prisma.horario.update({
      where: { id, institucionId },
      data: input,
    });

    return { success: true, data: horario };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function deleteHorario(id: string): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    // Delete asignacion if exists
    await prisma.asignacionDocente.deleteMany({ where: { horarioId: id } });
    await prisma.horario.delete({ where: { id, institucionId } });

    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function deleteAllHorarios(ano: number, semestre: string): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    // Delete asignaciones first
    const horarios = await prisma.horario.findMany({
      where: { institucionId, ano, semestre },
      select: { id: true },
    });
    const horarioIds = horarios.map(h => h.id);
    await prisma.asignacionDocente.deleteMany({ where: { horarioId: { in: horarioIds } } });
    await prisma.horario.deleteMany({ where: { institucionId, ano, semestre } });

    return { success: true, data: { deleted: horarioIds.length } };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

// ─── ASIGNACIÓN DOCENTE ───────────────────────────────────────────

export interface AsignacionDocenteInput {
  horarioId: string;
  docenteId: string;
  notas?: string | null;
}

export async function getAsignacionesDocente(): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const data = await prisma.asignacionDocente.findMany({
      where: { institucionId },
      include: {
        horario: {
          include: { asignatura: { select: { codigo: true, nombre: true } } },
        },
      },
    });

    return { success: true, data };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function createAsignacionDocente(input: AsignacionDocenteInput): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    // Verify horario exists and no existing asignacion
    const existing = await prisma.asignacionDocente.findUnique({ where: { horarioId: input.horarioId } });
    if (existing) return { success: false, error: "Este horario ya tiene un docente asignado" };

    const asignacion = await prisma.asignacionDocente.create({
      data: { ...input, institucionId },
    });

    return { success: true, data: asignacion };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function updateAsignacionDocente(horarioId: string, docenteId: string): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const existing = await prisma.asignacionDocente.findFirst({
      where: { horarioId, horario: { institucionId } },
    });
    if (!existing) return { success: false, error: "Asignación no encontrada o no autorizada" };

    const asignacion = await prisma.asignacionDocente.update({
      where: { horarioId: existing.horarioId },
      data: { docenteId },
    });

    return { success: true, data: asignacion };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function deleteAsignacionDocente(horarioId: string): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const existing = await prisma.asignacionDocente.findFirst({
      where: { horarioId, horario: { institucionId } },
    });
    if (!existing) return { success: false, error: "Asignación no encontrada o no autorizada" };

    await prisma.asignacionDocente.delete({ where: { horarioId: existing.horarioId } });
    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

// ─── DOCENTES / AULAS / PROGRAMAS (lookups) ───────────────────────

export async function getDocentesParaHorarios(): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    // Get from Docente model + User with role Docente
    const [docentes, users] = await Promise.all([
      prisma.docente.findMany({ where: { institucionId }, select: { id: true, nombre: true } }),
      prisma.user.findMany({
        where: { institucionId, role: { in: ["Docente", "Jefe Área"] } },
        select: { id: true, name: true, asignaturasCalificadoCsv: true },
      }),
    ]);

    // Combine and format
    const result = [
      ...docentes.map(d => ({ id: d.id, nombre: d.nombre, source: "docente" })),
      ...users.map(u => ({ id: u.id, nombre: u.name || `User ${u.id}`, source: "user", asignaturasCalificado: u.asignaturasCalificadoCsv?.split(",") || [] })),
    ];

    return { success: true, data: result };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function getAulas(): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const aulas = await prisma.aula.findMany({
      where: { institucionId },
      select: { id: true, nombre: true, capacidad: true, tipo: true, programaId: true },
    });

    return { success: true, data: aulas };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}

export async function getProgramasEducativos(): Promise<ActionResult> {
  try {
    const { institucionId } = await requireAuth();
    if (!institucionId) return { success: false, error: "Sin institución activa" };

    const programas = await prisma.programaEducativo.findMany({
      where: { institucionId },
      select: { id: true, nombre: true, codigoSnies: true },
      orderBy: { nombre: "asc" },
    });

    return { success: true, data: programas };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : "Error desconocido";
    return { success: false, error };
  }
}