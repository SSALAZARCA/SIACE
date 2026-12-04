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

export async function getPAPMI() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.pAPMI.findMany({
      where: filter,
      include: { ciclo: true, hallazgo: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo PAPMI:", error);
    return [];
  }
}

export async function getPAPMIById(id: string) {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.pAPMI.findFirst({
      where: { id, ...filter },
      include: { ciclo: true, hallazgo: true },
    });
  } catch (error) {
    console.error("Error obteniendo PAPMI por id:", error);
    return null;
  }
}

export async function createPAPMI(data: {
  cicloId: string;
  meta: string;
  tipoMeta: string;
  accion: string;
  responsable: string;
  hallazgoId?: string;
  fuenteRecursos?: string;
  cronograma?: string;
  indicadorSeguimiento?: string;
  periodicidad?: string;
  estado?: string;
  fechaInicio?: Date;
  fechaFin?: Date;
}) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const institucionId = await getActiveInstitucionId();
    if (!institucionId) throw new Error("No hay institución activa");

    return await prisma.pAPMI.create({
      data: {
        cicloId: data.cicloId,
        meta: data.meta,
        tipoMeta: data.tipoMeta,
        accion: data.accion,
        responsable: data.responsable,
        hallazgoId: data.hallazgoId || undefined,
        fuenteRecursos: data.fuenteRecursos || undefined,
        cronograma: data.cronograma || undefined,
        indicadorSeguimiento: data.indicadorSeguimiento || undefined,
        periodicidad: data.periodicidad || undefined,
        estado: data.estado || "Pendiente",
        fechaInicio: data.fechaInicio || undefined,
        fechaFin: data.fechaFin || undefined,
        institucionId,
      },
    });
  } catch (error) {
    console.error("Error creando PAPMI:", error);
    return null;
  }
}

export async function updatePAPMI(
  id: string,
  data: {
    cicloId?: string;
    meta?: string;
    tipoMeta?: string;
    accion?: string;
    responsable?: string;
    hallazgoId?: string | null;
    fuenteRecursos?: string | null;
    cronograma?: string | null;
    indicadorSeguimiento?: string | null;
    periodicidad?: string | null;
    estado?: string;
    fechaInicio?: Date | null;
    fechaFin?: Date | null;
  }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const filter = await getInstitucionFilter();

    const existing = await prisma.pAPMI.findFirst({ where: { id, ...filter } });
    if (!existing) throw new Error("PAPMI no encontrado o no autorizado");

    return await prisma.pAPMI.update({
      where: { id },
      data: {
        ...(data.cicloId !== undefined && { cicloId: data.cicloId }),
        ...(data.meta !== undefined && { meta: data.meta }),
        ...(data.tipoMeta !== undefined && { tipoMeta: data.tipoMeta }),
        ...(data.accion !== undefined && { accion: data.accion }),
        ...(data.responsable !== undefined && { responsable: data.responsable }),
        ...(data.hallazgoId !== undefined && { hallazgoId: data.hallazgoId }),
        ...(data.fuenteRecursos !== undefined && { fuenteRecursos: data.fuenteRecursos }),
        ...(data.cronograma !== undefined && { cronograma: data.cronograma }),
        ...(data.indicadorSeguimiento !== undefined && { indicadorSeguimiento: data.indicadorSeguimiento }),
        ...(data.periodicidad !== undefined && { periodicidad: data.periodicidad }),
        ...(data.estado !== undefined && { estado: data.estado }),
        ...(data.fechaInicio !== undefined && { fechaInicio: data.fechaInicio }),
        ...(data.fechaFin !== undefined && { fechaFin: data.fechaFin }),
      },
    });
  } catch (error) {
    console.error("Error actualizando PAPMI:", error);
    return null;
  }
}

export async function deletePAPMI(id: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const filter = await getInstitucionFilter();

    const existing = await prisma.pAPMI.findFirst({ where: { id, ...filter } });
    if (!existing) throw new Error("PAPMI no encontrado o no autorizado");

    await prisma.pAPMI.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    console.error("Error eliminando PAPMI:", error);
    return { success: false, error: String(error) };
  }
}
