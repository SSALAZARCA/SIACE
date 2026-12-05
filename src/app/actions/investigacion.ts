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

export async function getGruposInvestigacion() {
  try { 
    const filter = await getInstitucionFilter();
    return await prisma.grupoInvestigacion.findMany({ where: filter }); 
  } catch (e) { return []; }
}

export async function getProyectosInvestigacion() {
  try { 
    const filter = await getInstitucionFilter();
    return await prisma.proyectoInvestigacion.findMany({ where: filter }); 
  } catch (e) { return []; }
}

export async function getInvestigacionKPIs() {
  try {
    const filter = await getInstitucionFilter();

    const grupos = await prisma.grupoInvestigacion.count({ where: filter });
    const proyectos = await prisma.proyectoInvestigacion.count({ where: filter });
    const recursos = await prisma.recursoUnidad.count({ where: filter });

    const proyectosCompletados = await prisma.proyectoInvestigacion.count({
      where: { ...filter, estado: { contains: "Complet", mode: "insensitive" } },
    });
    const proyectosActivos = await prisma.proyectoInvestigacion.count({
      where: { ...filter, estado: { contains: "Activo", mode: "insensitive" } },
    });

    const publicaciones = await prisma.evidencia.count({
      where: {
        ...filter,
        tipo: { contains: "Documento", mode: "insensitive" },
        funcionSustantiva: { contains: "investiga", mode: "insensitive" },
      },
    });

    return {
      numGrupos: grupos,
      numProyectos: proyectos,
      numRecursos: recursos,
      proyectosActivos,
      proyectosCompletados,
      publicaciones,
      presupuestoTotal: (await prisma.proyectoInvestigacion.aggregate({ _sum: { presupuesto: true }, where: filter }))._sum.presupuesto ?? 0,
    };
  } catch (error) {
    console.error("Error calculando KPIs investigacion:", error);
    return { numGrupos: 0, numProyectos: 0, numRecursos: 0, proyectosActivos: 0, proyectosCompletados: 0, publicaciones: 0, presupuestoTotal: 0 };
  }
}
