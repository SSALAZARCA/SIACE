"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

async function getInstitucionFilter() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");
  const institucionId = await getActiveInstitucionId();
  return institucionId ? { institucionId } : {};
}

// ── Evaluadores Externos ─────────────────────────────────────────

export async function getEvaluadores() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.evaluadorExterno.findMany({
      where: filter,
      include: { visitas: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo evaluadores externos:", error);
    return [];
  }
}

export async function invitarEvaluador(data: {
  nombre: string;
  email: string;
  especialidad?: string;
  institucionOrigen?: string;
}) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const institucionId = await getActiveInstitucionId();
    if (!institucionId) throw new Error("No hay institución activa");

    return await prisma.evaluadorExterno.create({
      data: {
        nombre: data.nombre,
        email: data.email.trim().toLowerCase(),
        especialidad: data.especialidad || undefined,
        institucionOrigen: data.institucionOrigen || undefined,
        estado: "Pendiente",
        institucionId,
      },
    });
  } catch (error) {
    console.error("Error invitando evaluador:", error);
    return null;
  }
}

export async function actualizarEstadoEvaluador(id: string, estado: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const filter = await getInstitucionFilter();

    const existing = await prisma.evaluadorExterno.findFirst({ where: { id, ...filter } });
    if (!existing) throw new Error("Evaluador no encontrado o no autorizado");

    return await prisma.evaluadorExterno.update({
      where: { id },
      data: { estado },
    });
  } catch (error) {
    console.error("Error actualizando estado evaluador:", error);
    return null;
  }
}

// ── Visitas de Evaluación ────────────────────────────────────────

export async function getVisitasEvaluacion() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.visitaEvaluacion.findMany({
      where: filter,
      include: { evaluador: true, ciclo: true, programa: true },
      orderBy: { fechaInicio: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo visitas de evaluación:", error);
    return [];
  }
}

export async function asignarVisita(data: {
  evaluadorId: string;
  cicloId: string;
  programaId?: string;
  fechaInicio: Date;
  fechaFin?: Date;
}) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const institucionId = await getActiveInstitucionId();
    if (!institucionId) throw new Error("No hay institución activa");

    return await prisma.visitaEvaluacion.create({
      data: {
        evaluadorId: data.evaluadorId,
        cicloId: data.cicloId,
        programaId: data.programaId || undefined,
        fechaInicio: data.fechaInicio,
        fechaFin: data.fechaFin || undefined,
        estado: "Programada",
        institucionId,
      },
    });
  } catch (error) {
    console.error("Error asignando visita:", error);
    return null;
  }
}

export async function registrarInforme(
  visitaId: string,
  data: {
    hallazgos?: string;
    recomendaciones?: string;
    informe?: string;
    estado?: string;
  }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const filter = await getInstitucionFilter();

    const existing = await prisma.visitaEvaluacion.findFirst({ where: { id: visitaId, ...filter } });
    if (!existing) throw new Error("Visita no encontrada o no autorizada");

    return await prisma.visitaEvaluacion.update({
      where: { id: visitaId },
      data: {
        ...(data.hallazgos !== undefined && { hallazgos: data.hallazgos }),
        ...(data.recomendaciones !== undefined && { recomendaciones: data.recomendaciones }),
        ...(data.informe !== undefined && { informe: data.informe }),
        ...(data.estado !== undefined && { estado: data.estado }),
      },
    });
  } catch (error) {
    console.error("Error registrando informe:", error);
    return null;
  }
}
