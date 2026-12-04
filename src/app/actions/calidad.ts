"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QUALITY_WRITE_ROLES, requireRole } from "@/lib/rbac";
import { getActiveInstitucionId } from "@/lib/tenant";

async function getInstitucionFilter() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");
  const institucionId = await getActiveInstitucionId();
  if (!institucionId && session.user.role !== "SuperAdmin") {
    throw new Error("No hay institución activa");
  }
  return institucionId ? { institucionId } : {};
}

async function getInstitucionIdOrFail(): Promise<string> {
  await requireRole(QUALITY_WRITE_ROLES);
  const institucionId = await getActiveInstitucionId();
  if (!institucionId) throw new Error("No hay institución activa");
  return institucionId;
}

// ─── Ciclos de Evaluación ──────────────────────────────────────────
export async function getCiclosEvaluacion() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.cicloEvaluacion.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo ciclos:", error);
    return [];
  }
}

export async function createCicloEvaluacion(data: {
  nombre: string;
  tipo: string;
  fechaInicio: Date;
  fechaFin: Date;
  estado?: string;
}) {
  const institucionId = await getInstitucionIdOrFail();
  return prisma.cicloEvaluacion.create({
    data: {
      nombre: data.nombre,
      tipo: data.tipo,
      fechaInicio: data.fechaInicio,
      fechaFin: data.fechaFin,
      estado: data.estado || "Programado",
      institucionId,
    },
  });
}

export async function updateCicloEvaluacion(
  id: string,
  data: {
    nombre?: string;
    tipo?: string;
    fechaInicio?: Date;
    fechaFin?: Date;
    estado?: string;
  }
) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.cicloEvaluacion.findFirst({ where: { id, institucionId } });
  if (!existing) throw new Error("Ciclo no encontrado o no autorizado");
  return prisma.cicloEvaluacion.update({
    where: { id: existing.id },
    data: {
      ...(data.nombre !== undefined && { nombre: data.nombre }),
      ...(data.tipo !== undefined && { tipo: data.tipo }),
      ...(data.fechaInicio !== undefined && { fechaInicio: data.fechaInicio }),
      ...(data.fechaFin !== undefined && { fechaFin: data.fechaFin }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
  });
}

export async function deleteCicloEvaluacion(id: string) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.cicloEvaluacion.findFirst({ where: { id, institucionId } });
  if (!existing) throw new Error("Ciclo no encontrado o no autorizado");
  return prisma.cicloEvaluacion.delete({ where: { id: existing.id } });
}

// ─── Instrumentos de Evaluación ────────────────────────────────────
export async function getInstrumentosEvaluacion() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.instrumentoEvaluacion.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo instrumentos:", error);
    return [];
  }
}

export async function getInstrumentosByCiclo(cicloId: string) {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.instrumentoEvaluacion.findMany({
      where: { ...filter },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo instrumentos por ciclo:", error);
    return [];
  }
}

export async function createInstrumentoEvaluacion(data: {
  nombre: string;
  tipo: string;
  descripcion?: string;
  funcionSustantiva?: string;
  preguntas?: any;
} ) {
  const institucionId = await getInstitucionIdOrFail();
  return prisma.instrumentoEvaluacion.create({
    data: {
      ...data,
      institucionId,
    },
  });
}

// ─── Respuestas de Evaluación ──────────────────────────────────────
export async function getRespuestasEvaluacion(cicloId?: string) {
  try {
    const filter = await getInstitucionFilter();
    const where: any = { ...filter };
    if (cicloId) where.cicloId = cicloId;
    return await prisma.respuestaEvaluacion.findMany({
      where,
      include: { instrumento: true, ciclo: true },
      orderBy: { fechaRespuesta: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo respuestas:", error);
    return [];
  }
}

export async function createRespuestaEvaluacion(data: {
  instrumentoId: string;
  cicloId: string;
  respondentId: string;
  puntaje?: number;
  comentarios?: string;
  respuestas?: any;
}) {
  const institucionId = await getInstitucionIdOrFail();
  return prisma.respuestaEvaluacion.create({
    data: {
      instrumentoId: data.instrumentoId,
      cicloId: data.cicloId,
      respondentId: data.respondentId,
      puntaje: data.puntaje,
      comentarios: data.comentarios,
      fechaRespuesta: new Date(),
      institucionId,
    },
  });
}

// ─── Evidencias ────────────────────────────────────────────────────
export async function getEvidencias(cicloId?: string) {
  try {
    const filter = await getInstitucionFilter();
    const where: any = { ...filter };
    if (cicloId) where.cicloId = cicloId;
    return await prisma.evidencia.findMany({
      where,
      include: { ciclo: true, programa: true, autor: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo evidencias:", error);
    return [];
  }
}

export async function createEvidencia(data: {
  titulo: string;
  descripcion?: string;
  tipo: string;
  url: string;
  funcionSustantiva?: string;
  indicadorRef?: string;
  cicloId?: string;
  programaId?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");
  const institucionId = await getInstitucionIdOrFail();
  return prisma.evidencia.create({
    data: {
      ...data,
      creadoPor: session.user.id,
      institucionId,
    },
  });
}

export async function deleteEvidencia(id: string) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.evidencia.findFirst({ where: { id, institucionId } });
  if (!existing) throw new Error("Evidencia no encontrada o no autorizada");
  return prisma.evidencia.delete({ where: { id: existing.id } });
}

// ─── Hallazgos de Autoevaluación ───────────────────────────────────
export async function getHallazgos(cicloId?: string) {
  try {
    const filter = await getInstitucionFilter();
    const where: Record<string, unknown> = { ...filter };
    if (cicloId) where.cicloId = cicloId;
    return await prisma.hallazgo.findMany({
      where,
      include: { ciclo: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo hallazgos:", error);
    return [];
  }
}

export async function createHallazgo(data: {
  titulo: string;
  descripcion?: string;
  tipo: string;
  funcionSustantiva?: string;
  cicloId: string;
  indicadorRef?: string;
}) {
  const institucionId = await getInstitucionIdOrFail();
  return prisma.hallazgo.create({
    data: {
      titulo: data.titulo,
      descripcion: data.descripcion,
      tipo: data.tipo,
      funcionSustantiva: data.funcionSustantiva,
      cicloId: data.cicloId,
      indicadorRef: data.indicadorRef,
      institucionId,
    },
  });
}

export async function updateHallazgo(
  id: string,
  data: {
    titulo?: string;
    descripcion?: string;
    tipo?: string;
  }
) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.hallazgo.findFirst({ where: { id, institucionId } });
  if (!existing) throw new Error("Hallazgo no encontrado o no autorizado");
  return prisma.hallazgo.update({
    where: { id: existing.id },
    data: {
      ...(data.titulo !== undefined && { titulo: data.titulo }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
      ...(data.tipo !== undefined && { tipo: data.tipo }),
    },
  });
}

// ─── Planes de Mejoramiento ────────────────────────────────────────
export async function getPlanesMejoramiento() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.planMejoramiento.findMany({
      where: filter,
      include: {
        tareas: true,
        responsable: true,
        hallazgo: true,
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo planes:", error);
    return [];
  }
}

export async function createPlanMejoramiento(data: {
  titulo: string;
  descripcion?: string;
  estado?: string;
  prioridad?: string;
  fechaInicio?: Date;
  fechaFin?: Date;
  hallazgoId?: string;
  funcionSustantiva?: string;
  responsableId: string;
}) {
  const institucionId = await getInstitucionIdOrFail();
  return prisma.planMejoramiento.create({
    data: {
      titulo: data.titulo,
      descripcion: data.descripcion,
      estado: data.estado || "Programado",
      prioridad: data.prioridad || "Media",
      fechaInicio: data.fechaInicio,
      fechaFin: data.fechaFin,
      hallazgoId: data.hallazgoId,
      funcionSustantiva: data.funcionSustantiva,
      responsableId: data.responsableId,
      institucionId,
    },
  });
}

export async function updatePlanMejoramiento(
  id: string,
  data: {
    titulo?: string;
    descripcion?: string;
    estado?: string;
    prioridad?: string;
    fechaInicio?: Date;
    fechaFin?: Date;
  }
) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.planMejoramiento.findFirst({ where: { id, institucionId } });
  if (!existing) throw new Error("Plan no encontrado o no autorizado");
  return prisma.planMejoramiento.update({
    where: { id: existing.id },
    data: {
      ...(data.titulo !== undefined && { titulo: data.titulo }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.prioridad !== undefined && { prioridad: data.prioridad }),
      ...(data.fechaInicio !== undefined && { fechaInicio: data.fechaInicio }),
      ...(data.fechaFin !== undefined && { fechaFin: data.fechaFin }),
    },
  });
}

export async function deletePlanMejoramiento(id: string) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.planMejoramiento.findFirst({ where: { id, institucionId } });
  if (!existing) throw new Error("Plan no encontrado o no autorizado");
  return prisma.planMejoramiento.delete({ where: { id: existing.id } });
}

// ─── Tareas de Mejoramiento ────────────────────────────────────────
export async function createTareaMejoramiento(data: {
  titulo: string;
  descripcion?: string;
  estado?: string;
  fechaLimite?: Date;
  planId: string;
  responsableId: string;
}) {
  const institucionId = await getInstitucionIdOrFail();
  const plan = await prisma.planMejoramiento.findFirst({ where: { id: data.planId, institucionId } });
  if (!plan) throw new Error("Plan de mejoramiento no encontrado o no autorizado");
  return prisma.tareaMejoramiento.create({
    data: {
      titulo: data.titulo,
      descripcion: data.descripcion,
      estado: data.estado || "Pendiente",
      fechaLimite: data.fechaLimite,
      planId: plan.id,
      responsableId: data.responsableId,
    },
  });
}

export async function updateTareaMejoramiento(
  id: string,
  data: {
    titulo?: string;
    descripcion?: string;
    estado?: string;
    fechaLimite?: Date;
    evidenciaId?: string;
  }
) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.tareaMejoramiento.findFirst({
    where: { id, plan: { institucionId } },
  });
  if (!existing) throw new Error("Tarea no encontrada o no autorizada");
  return prisma.tareaMejoramiento.update({
    where: { id: existing.id },
    data: {
      ...(data.titulo !== undefined && { titulo: data.titulo }),
      ...(data.descripcion !== undefined && { descripcion: data.descripcion }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.fechaLimite !== undefined && { fechaLimite: data.fechaLimite }),
      ...(data.evidenciaId !== undefined && { evidenciaId: data.evidenciaId }),
    },
  });
}

export async function deleteTareaMejoramiento(id: string) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.tareaMejoramiento.findFirst({
    where: { id, plan: { institucionId } },
  });
  if (!existing) throw new Error("Tarea no encontrada o no autorizada");
  return prisma.tareaMejoramiento.delete({ where: { id: existing.id } });
}

// ─── Documentos de Gestión ─────────────────────────────────────────
export async function getDocumentosGestion() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.documentoGestion.findMany({
      where: filter,
      include: { autor: true, programa: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo documentos:", error);
    return [];
  }
}

export async function createDocumentoGestion(data: {
  titulo: string;
  descripcion?: string;
  categoria?: string;
  funcionSustantiva?: string;
  programaId?: string;
  tipo?: string;
  url: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");
  const institucionId = await getInstitucionIdOrFail();
  return prisma.documentoGestion.create({
    data: {
      titulo: data.titulo,
      descripcion: data.descripcion,
      categoria: data.categoria,
      funcionSustantiva: data.funcionSustantiva,
      programaId: data.programaId,
      tipo: data.tipo,
      url: data.url,
      autorId: session.user.id,
      institucionId,
    },
  });
}

export async function deleteDocumentoGestion(id: string) {
  const institucionId = await getInstitucionIdOrFail();
  const existing = await prisma.documentoGestion.findFirst({ where: { id, institucionId } });
  if (!existing) throw new Error("Documento no encontrado o no autorizado");
  return prisma.documentoGestion.delete({ where: { id: existing.id } });
}

// ─── Modelos de Calidad ────────────────────────────────────────────
export async function getModelosCalidad() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.modeloCalidad.findMany({
      where: filter,
      include: { factores: { include: { caracteristicas: { include: { indicadores: true } } } } },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo modelos de calidad:", error);
    return [];
  }
}

// ─── Indicadores ───────────────────────────────────────────────────
export async function getIndicadores() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.indicador.findMany({
      where: filter,
      include: { caracteristica: { include: { factor: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo indicadores:", error);
    return [];
  }
}

// ─── KPIs del Dashboard de Análisis ────────────────────────────────
export async function getAnalisisKPIs(funcionSustantiva?: string) {
  try {
    const filter = await getInstitucionFilter();
    
    // Planes de mejoramiento
    const planesFilter: any = { ...filter };
    if (funcionSustantiva) planesFilter.funcionSustantiva = funcionSustantiva;
    
    const planes = await prisma.planMejoramiento.findMany({
      where: planesFilter,
      select: {
        id: true,
        titulo: true,
        funcionSustantiva: true,
        estado: true,
      },
    });

    // Respuestas de evaluación (para KPIs)
    const respuestas = await prisma.respuestaEvaluacion.aggregate({
      _avg: { puntaje: true },
      _count: true,
      where: filter,
    });

    // Evidencias por función
    const evidenciasFilter: any = { ...filter };
    if (funcionSustantiva) evidenciasFilter.funcionSustantiva = funcionSustantiva;
    const totalEvidencias = await prisma.evidencia.count({ where: evidenciasFilter });

    // Hallazgos por función
    const hallazgosFilter: any = { ...filter };
    if (funcionSustantiva) hallazgosFilter.funcionSustantiva = funcionSustantiva;
    const totalHallazgos = await prisma.hallazgo.count({ where: hallazgosFilter });

    return {
      planes: planes.map((p) => ({
        id: p.id,
        nombre: p.titulo,
        funcion: p.funcionSustantiva || "General",
        estado: p.estado,
      })),
      kpis: {
        promedioEvaluacion: respuestas._avg.puntaje ?? 0,
        totalEvaluaciones: respuestas._count,
        totalEvidencias,
        totalHallazgos,
      },
    };
  } catch (error) {
    console.error("Error obteniendo KPIs análisis:", error);
    return { planes: [], kpis: { promedioEvaluacion: 0, totalEvaluaciones: 0, totalEvidencias: 0, totalHallazgos: 0 } };
  }
}

// ─── Usuarios (para selects de responsables) ───────────────────────
export async function getUsuariosBasicos() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.user.findMany({
      where: filter,
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("Error obteniendo usuarios:", error);
    return [];
  }
}

// ─── Programas Educativos ──────────────────────────────────────────
export async function getProgramasEducativos() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.programaEducativo.findMany({
      where: filter,
      select: { id: true, nombre: true, nivel: true, descripcion: true, unidadId: true },
      orderBy: { nombre: "asc" },
    });
  } catch (error) {
    console.error("Error obteniendo programas:", error);
    return [];
  }
}

// ─── Unidades Organizacionales ─────────────────────────────────────
export async function getUnidadesOrganizacionales() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.unidadOrganizacional.findMany({
      where: filter,
      select: { id: true, nombre: true, tipo: true },
      orderBy: { nombre: "asc" },
    });
  } catch (error) {
    console.error("Error obteniendo unidades:", error);
    return [];
  }
}

// ─── Docentes ──────────────────────────────────────────────────────
export async function getDocentesConDesempeno() {
  try {
    const filter = await getInstitucionFilter();
    const docentes = await prisma.docente.findMany({
      where: filter,
      include: { unidad: true },
      orderBy: { nombre: "asc" },
    });
    return docentes;
  } catch (error) {
    console.error("Error obteniendo docentes:", error);
    return [];
  }
}

// ─── Progreso Estudiantil ──────────────────────────────────────────
export async function getProgresoEstudiantil() {
  try {
    const filter = await getInstitucionFilter();
    const estudiantes = await prisma.estudiante.findMany({
      where: filter,
      include: { cohorte: true, programa: true },
    });

    const totalEstudiantes = estudiantes.length;
    const cohortes = await prisma.cohorte.findMany({
      where: filter,
      include: { _count: { select: { estudiantes: true } } },
      orderBy: { nombre: "asc" },
    });

    return {
      totalEstudiantes,
      cohortes: cohortes.map((c) => ({
        id: c.id,
        nombre: c.nombre,
        totalEstudiantes: c._count.estudiantes,
      })),
    };
  } catch (error) {
    console.error("Error obteniendo progreso estudiantil:", error);
    return { totalEstudiantes: 0, cohortes: [] };
  }
}

// ─── Investigación: Proyectos ──────────────────────────────────────
export async function getProyectosInvestigacionDetallados() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.proyectoInvestigacion.findMany({
      where: filter,
      include: { unidad: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo proyectos investigación:", error);
    return [];
  }
}

// ─── Bienestar ─────────────────────────────────────────────────────
export async function getActividadesBienestar() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.actividadBienestar.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo actividades bienestar:", error);
    return [];
  }
}

export async function getServiciosBienestar() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.servicioBienestar.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo servicios bienestar:", error);
    return [];
  }
}

// ─── Extensión ─────────────────────────────────────────────────────
export async function getProyectosExtension() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.proyectoExtension.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo proyectos extensión:", error);
    return [];
  }
}

// ─── Internacionalización ───────────────────────────────────────────
export async function getConveniosInternacionales() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.convenioInternacional.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo convenios internacionales:", error);
    return [];
  }
}

export async function getMovilidades() {
  try {
    const filter = await getInstitucionFilter();
    return await prisma.movilidad.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error obteniendo movilidades:", error);
    return [];
  }
}
