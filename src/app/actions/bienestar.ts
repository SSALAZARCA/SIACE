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

export async function getActividadesBienestar() {
  try { 
    const filter = await getInstitucionFilter();
    return await prisma.actividadBienestar.findMany({ where: filter }); 
  } catch (e) { return []; }
}

export async function getServiciosBienestar() {
  try { 
    const filter = await getInstitucionFilter();
    return await prisma.servicioBienestar.findMany({ where: filter }); 
  } catch (e) { return []; }
}

export async function getBienestarKPIs() {
  try {
    const filter = await getInstitucionFilter();
    const actividades = await prisma.actividadBienestar.count({ where: filter });
    const servicios = await prisma.servicioBienestar.count({ where: filter });
    const evidencias = await prisma.evidencia.count({
      where: { ...filter, funcionSustantiva: { contains: "bienestar", mode: "insensitive" } },
    });
    return { numActividades: actividades, numServicios: servicios, numEvidencias: evidencias };
  } catch (error) {
    return { numActividades: 0, numServicios: 0, numEvidencias: 0 };
  }
}
