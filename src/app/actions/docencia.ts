"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveProgramaId, getActiveInstitucionId } from "@/lib/tenant";

async function getAuthFilter() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");

  const programaId = await getActiveProgramaId();
  const institucionId = await getActiveInstitucionId();

  if (programaId) {
    return {
      programaId,
      ...(institucionId ? { programa: { unidad: { institucionId } } } : {}),
    };
  }

  if (institucionId) {
    return {
      programa: {
        unidad: {
          institucionId,
        },
      },
    };
  }

  return { id: "none" };
}

export async function getRecursosFisicos() {
  try {
    const filter = await getAuthFilter();
    return await prisma.recursoFisico.findMany({ where: filter });
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getRecursosTecnologicos() {
  try {
    const filter = await getAuthFilter();
    return await prisma.recursoTecnologico.findMany({ where: filter });
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getDocenciaKPIs() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");

    const filter = await getAuthFilter();
    const institucionId = await getActiveInstitucionId();
    const programaId = await getActiveProgramaId();

    // Construir filtro válido para Docente (Docente se relaciona con UnidadOrganizacional e Institucion, no directamente con programa)
    let docenteFilter: Record<string, unknown> = { id: "none" };
    if (programaId) {
      const prog = await prisma.programaEducativo.findFirst({
        where: { id: programaId, ...(institucionId ? { unidad: { institucionId } } : {}) },
        select: { unidadId: true },
      });
      if (prog) {
        docenteFilter = { unidadId: prog.unidadId };
      }
    } else if (institucionId) {
      docenteFilter = { institucionId };
    }

    const [docentes, evals, recursosFisicos, recursosTecnologicos] = await Promise.all([
      prisma.docente.count({ where: docenteFilter }),
      prisma.respuestaEvaluacion.aggregate({
        _avg: { puntaje: true },
        _count: true,
        where: {
          ...(institucionId ? { institucionId } : { id: "none" }),
          instrumento: { tipo: { contains: "Docente", mode: "insensitive" } },
        },
      }),
      prisma.recursoFisico.count({ where: filter }),
      prisma.recursoTecnologico.count({ where: filter }),
    ]);

    return {
      promedioEvaluacionDocente: evals._avg.puntaje ?? 0,
      numEvaluacionesDocente: evals._count,
      numDocentesActivos: docentes,
      recursosFisicos,
      recursosTecnologicos,
    };
  } catch (error) {
    console.error("Error calculando KPIs docencia:", error);
    return {
      promedioEvaluacionDocente: 0,
      numEvaluacionesDocente: 0,
      numDocentesActivos: 0,
      recursosFisicos: 0,
      recursosTecnologicos: 0,
    };
  }
}

export async function getAulas() {
  try {
    const filter = await getAuthFilter();
    return await prisma.aula.findMany({ where: filter });
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getDocentes() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");

    const programaId = await getActiveProgramaId();
    const institucionId = await getActiveInstitucionId();

    let filter: Record<string, unknown> = {};

    if (programaId) {
      const prog = await prisma.programaEducativo.findFirst({
        where: { id: programaId, ...(institucionId ? { unidad: { institucionId } } : {}) },
      });
      if (prog) {
        filter = { unidadId: prog.unidadId };
      } else {
        return [];
      }
    } else if (institucionId) {
      filter = { institucionId };
    } else {
      return [];
    }

    return await prisma.docente.findMany({ where: filter });
  } catch (error) {
    console.error(error);
    return [];
  }
}
