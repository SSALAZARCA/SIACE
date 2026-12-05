"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

async function getInstitucionIdOrFail(): Promise<string> {
  const institucionId = await getActiveInstitucionId();
  if (!institucionId) throw new Error("No hay institución activa");
  return institucionId;
}

export async function getAnalisisDashboardData(funcionSustantiva?: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");

    const institucionId = await getInstitucionIdOrFail();
    const baseFilter = { institucionId };
    const activeFilter = funcionSustantiva && funcionSustantiva !== "all" ? funcionSustantiva : undefined;

    const planesFilter = activeFilter ? { ...baseFilter, funcionSustantiva: activeFilter } : baseFilter;
    const evidenciasFilter = activeFilter ? { ...baseFilter, funcionSustantiva: activeFilter } : baseFilter;
    const hallazgosFilter = activeFilter ? { ...baseFilter, funcionSustantiva: activeFilter } : baseFilter;

    // Ejecutar todas las consultas en paralelo para evitar waterfall secuencial
    const [
      planes,
      respuestasAgg,
      totalEvidencias,
      totalHallazgos,
      proyectosInvestigacion,
      proyectosExtensionList,
      serviciosBienestar,
      actividadesBienestar,
      movilidades,
      ciclosEnCurso,
      totalEstudiantes,
      graduadosCount,
      ciclosCerrados,
    ] = await Promise.all([
      prisma.planMejoramiento.findMany({
        where: planesFilter,
        select: {
          id: true,
          titulo: true,
          funcionSustantiva: true,
          estado: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.respuestaEvaluacion.aggregate({
        _avg: { puntaje: true },
        _count: true,
        where: baseFilter,
      }),
      prisma.evidencia.count({ where: evidenciasFilter }),
      prisma.hallazgo.count({ where: hallazgosFilter }),
      prisma.proyectoInvestigacion.findMany({
        where: baseFilter,
        select: { id: true, presupuesto: true, createdAt: true },
      }),
      prisma.proyectoExtension.findMany({
        where: baseFilter,
        select: { id: true, ano: true, estado: true, numeroBeneficiarios: true, createdAt: true },
      }),
      prisma.servicioBienestar.count({ where: baseFilter }),
      prisma.actividadBienestar.count({ where: baseFilter }),
      prisma.movilidad.count({ where: baseFilter }),
      prisma.cicloEvaluacion.count({
        where: { ...baseFilter, estado: "EnCurso" },
      }),
      prisma.estudiante.count({ where: baseFilter }),
      prisma.estudiante.count({
        where: {
          ...baseFilter,
          estado: { in: ["Graduado", "Egresado", "Titulado"], mode: "insensitive" },
        },
      }),
      prisma.cicloEvaluacion.findMany({
        where: { ...baseFilter, estado: "Cerrado" },
        include: { respuestas: { select: { puntaje: true } } },
        orderBy: { fechaInicio: "asc" },
      }),
    ]);

    const tasaGraduacionActual =
      totalEstudiantes > 0 ? Math.round((graduadosCount / totalEstudiantes) * 10000) / 100 : 0;

    const allKpis = [
      {
        id: "kpi1",
        funcion: "Docencia",
        kpi: "Evaluación Docente Prom.",
        valor: Math.round((respuestasAgg._avg.puntaje ?? 0) * 100) / 100,
        meta: 4.0,
        unidad: "/5",
      },
      {
        id: "kpi2",
        funcion: "Investigación",
        kpi: "Proyectos de Investigación",
        valor: proyectosInvestigacion.length,
        meta: 10,
        unidad: "",
      },
      {
        id: "kpi3",
        funcion: "Extensión",
        kpi: "Proyectos Comunitarios Activos",
        valor: proyectosExtensionList.length,
        meta: 10,
        unidad: "",
      },
      {
        id: "kpi4",
        funcion: "Bienestar Universitario",
        kpi: "Servicios de Bienestar",
        valor: serviciosBienestar,
        meta: 5,
        unidad: "",
      },
      {
        id: "kpi5",
        funcion: "Internacionalización",
        kpi: "Movilidades Registradas",
        valor: movilidades,
        meta: 25,
        unidad: "",
      },
      {
        id: "kpi6",
        funcion: "Gestión Institucional",
        kpi: "Ciclos de Evaluación Activos",
        valor: ciclosEnCurso,
        meta: 2,
        unidad: "",
      },
      {
        id: "kpi7",
        funcion: "Docencia",
        kpi: "Total Estudiantes",
        valor: totalEstudiantes,
        meta: 500,
        unidad: "",
      },
      {
        id: "kpi8",
        funcion: "Gestión Institucional",
        kpi: "Total Evidencias Registradas",
        valor: totalEvidencias,
        meta: 20,
        unidad: "",
      },
      {
        id: "kpi9",
        funcion: "Gestión Institucional",
        kpi: "Hallazgos Identificados",
        valor: totalHallazgos,
        meta: 5,
        unidad: "",
      },
    ];

    const kpis = activeFilter ? allKpis.filter((k) => k.funcion === activeFilter) : allKpis;

    const docenciaTendencia = ciclosCerrados
      .filter((c) => c.tipo === "Autoevaluacion" || c.tipo === "Heteroevaluacion")
      .map((c) => ({
        name: c.nombre,
        promedioEvaluacion:
          c.respuestas.length > 0
            ? Math.round((c.respuestas.reduce((sum, r) => sum + (r.puntaje ?? 0), 0) / c.respuestas.length) * 100) /
              100
            : 0,
        tasaGraduacion: tasaGraduacionActual,
      }));

    // Agrupar proyectos de investigación por año
    const invByYear = new Map<string, { publicaciones: number; financiacionExterna: number }>();
    for (const p of proyectosInvestigacion) {
      const yr = String(p.createdAt.getFullYear());
      const cur = invByYear.get(yr) || { publicaciones: 0, financiacionExterna: 0 };
      cur.publicaciones += 1;
      if ((p.presupuesto ?? 0) > 0) cur.financiacionExterna += 1;
      invByYear.set(yr, cur);
    }
    const investigacionTendencia = Array.from(invByYear.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, vals]) => ({ name, ...vals }));

    // Agrupar proyectos de extensión por año
    const extByYear = new Map<string, { proyectosActivos: number; beneficiarios: number }>();
    for (const p of proyectosExtensionList) {
      const yr = String(p.ano ?? p.createdAt.getFullYear());
      const cur = extByYear.get(yr) || { proyectosActivos: 0, beneficiarios: 0 };
      cur.proyectosActivos += 1;
      cur.beneficiarios += p.numeroBeneficiarios ?? 1;
      extByYear.set(yr, cur);
    }
    const extensionTendencia = Array.from(extByYear.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, vals]) => ({ name, ...vals }));

    const bienestarTendencia =
      serviciosBienestar > 0 || actividadesBienestar > 0
        ? [
            {
              name: "Actual",
              satisfaccion: Math.round((respuestasAgg._avg.puntaje ?? 0) * 100) / 100,
              participacionEventos: actividadesBienestar,
            },
          ]
        : [{ name: "Sin datos", satisfaccion: 0, participacionEventos: 0 }];

    const tendencias = {
      docencia:
        docenciaTendencia.length > 0
          ? docenciaTendencia
          : [{ name: "Sin datos", promedioEvaluacion: 0, tasaGraduacion: 0 }],
      investigacion:
        investigacionTendencia.length > 0
          ? investigacionTendencia
          : [{ name: "Sin datos", publicaciones: 0, financiacionExterna: 0 }],
      extension:
        extensionTendencia.length > 0
          ? extensionTendencia
          : [{ name: "Sin datos", proyectosActivos: 0, beneficiarios: 0 }],
      bienestar: bienestarTendencia,
    };

    return {
      kpis,
      planes: planes.map((p) => ({
        id: p.id,
        nombre: p.titulo,
        funcion: p.funcionSustantiva || "General",
        estado: p.estado,
      })),
      tendencias,
    };
  } catch (error) {
    console.error("Error obteniendo datos del dashboard de análisis:", error);
    return {
      kpis: [],
      planes: [],
      tendencias: {
        docencia: [],
        investigacion: [],
        extension: [],
        bienestar: [],
      },
    };
  }
}
