"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

/**
 * Resuelve el filtro de institución garantizando SIEMPRE autenticación
 * y aislamiento multi-tenant. Un usuario no-SuperAdmin nunca puede consultar
 * una institución distinta a la suya pasando `institucionIdParam`.
 */
async function getInstitucionFilter(institucionIdParam?: string) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");

  const activeInstitucionId = await getActiveInstitucionId();

  if (institucionIdParam) {
    if (session.user.role === "SuperAdmin" || institucionIdParam === activeInstitucionId) {
      return { institucionId: institucionIdParam };
    }
    throw new Error("No autorizado para consultar otra institución");
  }

  if (activeInstitucionId) {
    return { institucionId: activeInstitucionId };
  }

  if (session.user.role === "SuperAdmin") {
    return {};
  }

  throw new Error("Sin institución activa");
}

// ── MEN KPIs: Docencia ───────────────────────────────────────────

export async function getDocenciaKPIsMEN(institucionId?: string) {
  try {
    const filter = await getInstitucionFilter(institucionId);
    const instFilter = filter.institucionId ? { institucionId: filter.institucionId } : {};

    const [totalEstudiantes, matriculadosActivos, desertores, graduados, totalDocentes, cupoTotal] =
      await Promise.all([
        prisma.estudiante.count({ where: instFilter }),
        prisma.estudiante.count({
          where: {
            ...instFilter,
            estado: { in: ["Activo", "Matriculado", "En curso", "Regular"], mode: "insensitive" },
          },
        }),
        prisma.estudiante.count({
          where: {
            ...instFilter,
            estado: { in: ["Desertor", "Retirado", "Inactivo", "Suspendido", "Abandono"], mode: "insensitive" },
          },
        }),
        prisma.estudiante.count({
          where: {
            ...instFilter,
            estado: { in: ["Graduado", "Egresado", "Titulado"], mode: "insensitive" },
          },
        }),
        prisma.docente.count({ where: instFilter }),
        prisma.aula.aggregate({
          _sum: { capacidad: true },
          where: instFilter,
        }),
      ]);

    const sumaEstados = matriculadosActivos + desertores + graduados;
    const baseCalculo = sumaEstados > 0 ? sumaEstados : totalEstudiantes;

    const tasaDesercion = baseCalculo > 0 ? (desertores / baseCalculo) * 100 : 0;
    const tasaGraduacion = baseCalculo > 0 ? (graduados / baseCalculo) * 100 : 0;

    const baseEficiencia = graduados + desertores > 0 ? graduados + desertores : baseCalculo;
    const eficienciaInterna = baseEficiencia > 0 ? (graduados / baseEficiencia) * 100 : 0;

    const razonDocenteEstudiante = totalEstudiantes > 0 ? totalDocentes / totalEstudiantes : 0;

    const capacidadAulasTotal = cupoTotal._sum.capacidad ?? 0;
    const tasaOcupacionAulas = capacidadAulasTotal > 0 ? (totalEstudiantes / capacidadAulasTotal) * 100 : 0;

    return {
      tasaDesercion: Math.round(tasaDesercion * 100) / 100,
      tasaGraduacion: Math.round(tasaGraduacion * 100) / 100,
      razonDocenteEstudiante: Math.round(razonDocenteEstudiante * 1000) / 1000,
      tasaOcupacionAulas: Math.round(tasaOcupacionAulas * 100) / 100,
      coberturaNeta: Math.round(tasaOcupacionAulas * 100) / 100,
      eficienciaInterna: Math.round(eficienciaInterna * 100) / 100,
      totalEstudiantes,
      totalDocentes,
      capacidadAulasTotal,
      desertores,
      graduados,
      matriculadosActivos,
    };
  } catch (error) {
    console.error("Error calculando KPIs Docencia MEN:", error);
    return {
      tasaDesercion: 0,
      tasaGraduacion: 0,
      razonDocenteEstudiante: 0,
      tasaOcupacionAulas: 0,
      coberturaNeta: 0,
      eficienciaInterna: 0,
      totalEstudiantes: 0,
      totalDocentes: 0,
      capacidadAulasTotal: 0,
      desertores: 0,
      graduados: 0,
      matriculadosActivos: 0,
    };
  }
}

// ── MEN KPIs: Investigación ──────────────────────────────────────

export async function getInvestigacionKPIsMEN(institucionId?: string) {
  try {
    const filter = await getInstitucionFilter(institucionId);
    const instFilter = filter.institucionId ? { institucionId: filter.institucionId } : {};

    const [totalProyectos, proyectosActivos, proyectosCompletados, totalDocentes, presupuestoResult, publicaciones] =
      await Promise.all([
        prisma.proyectoInvestigacion.count({ where: instFilter }),
        prisma.proyectoInvestigacion.count({
          where: { ...instFilter, estado: { contains: "Activo", mode: "insensitive" } },
        }),
        prisma.proyectoInvestigacion.count({
          where: { ...instFilter, estado: { contains: "Complet", mode: "insensitive" } },
        }),
        prisma.docente.count({ where: instFilter }),
        prisma.proyectoInvestigacion.aggregate({
          _sum: { presupuesto: true },
          where: instFilter,
        }),
        prisma.evidencia.count({
          where: {
            ...instFilter,
            funcionSustantiva: { contains: "investiga", mode: "insensitive" },
          },
        }),
      ]);

    const productividadInvestigacion = totalProyectos > 0 ? (proyectosCompletados / totalProyectos) * 100 : 0;
    const ratioProyectosActivos = totalDocentes > 0 ? proyectosActivos / totalDocentes : 0;
    const presupuestoInversionInvestigacion = presupuestoResult._sum.presupuesto ?? 0;

    return {
      productividadInvestigacion: Math.round(productividadInvestigacion * 100) / 100,
      ratioProyectosActivos: Math.round(ratioProyectosActivos * 100) / 100,
      presupuestoInversionInvestigacion,
      totalProyectos,
      proyectosActivos,
      proyectosCompletados,
      publicaciones,
    };
  } catch (error) {
    console.error("Error calculando KPIs Investigación MEN:", error);
    return {
      productividadInvestigacion: 0,
      ratioProyectosActivos: 0,
      presupuestoInversionInvestigacion: 0,
      totalProyectos: 0,
      proyectosActivos: 0,
      proyectosCompletados: 0,
      publicaciones: 0,
    };
  }
}

// ── MEN KPIs: Extensión ──────────────────────────────────────────

export async function getExtensionKPIsMEN(institucionId?: string) {
  try {
    const filter = await getInstitucionFilter(institucionId);
    const instFilter = filter.institucionId ? { institucionId: filter.institucionId } : {};

    const [proyectosActivos, proyectos] = await Promise.all([
      prisma.proyectoExtension.count({
        where: {
          ...instFilter,
          OR: [
            { estado: { contains: "Activo", mode: "insensitive" } },
            { estado: { contains: "En Curso", mode: "insensitive" } },
            { estado: { contains: "Ejecución", mode: "insensitive" } },
            { estado: null },
          ],
        },
      }),
      prisma.proyectoExtension.findMany({ where: instFilter }),
    ]);

    const horasServicioComunitario = proyectos.reduce((acc, p) => {
      if (typeof p.horasDedicacion === "number" && p.horasDedicacion > 0) {
        return acc + p.horasDedicacion;
      }

      if (p.fechaInicio && p.fechaFinal) {
        const start = new Date(p.fechaInicio).getTime();
        const end = new Date(p.fechaFinal).getTime();
        const diffMs = end - start;
        if (diffMs > 0) {
          const diffDays = diffMs / (1000 * 60 * 60 * 24);
          const semanas = Math.max(1, Math.round(diffDays / 7));
          const horasSemanales =
            typeof p.horasSemanales === "number" && p.horasSemanales > 0 ? p.horasSemanales : 4;
          return acc + semanas * horasSemanales;
        } else if (diffMs === 0) {
          return acc + 4;
        }
      }

      return acc + 40;
    }, 0);

    const beneficiariosExternos = proyectos.reduce((acc, p) => {
      const legacyBenef = (p as { beneficiarios?: number | null }).beneficiarios;
      const ben = p.numeroBeneficiarios ?? legacyBenef;
      return acc + (typeof ben === "number" && ben > 0 ? ben : 1);
    }, 0);

    return {
      horasServicioComunitario: Math.round(horasServicioComunitario),
      proyectosExtensionActivos: proyectosActivos,
      beneficiariosExternos,
      totalProyectosExtension: proyectos.length,
    };
  } catch (error) {
    console.error("Error calculando KPIs Extensión MEN:", error);
    return {
      horasServicioComunitario: 0,
      proyectosExtensionActivos: 0,
      beneficiariosExternos: 0,
      totalProyectosExtension: 0,
    };
  }
}

// ── MEN KPIs: Bienestar ──────────────────────────────────────────

export async function getBienestarKPIsMEN(institucionId?: string) {
  try {
    const filter = await getInstitucionFilter(institucionId);
    const instFilter = filter.institucionId ? { institucionId: filter.institucionId } : {};

    const [totalEstudiantes, totalServicios, totalActividades] = await Promise.all([
      prisma.estudiante.count({ where: instFilter }),
      prisma.servicioBienestar.count({ where: instFilter }),
      prisma.actividadBienestar.count({ where: instFilter }),
    ]);

    // Si existen registros de asistentes reales y estado completada, utilizarlos; si no, fallback seguro
    let asistentesReales = 0;
    let actividadesCompletadas: number | null = null;
    if (typeof prisma.actividadBienestar.aggregate === "function") {
      try {
        const [asistAgg, compCount] = await Promise.all([
          prisma.actividadBienestar.aggregate({
            _sum: { asistentes: true },
            where: instFilter,
          }),
          prisma.actividadBienestar.count({
            where: { ...instFilter, completada: true },
          }),
        ]);
        asistentesReales = asistAgg?._sum?.asistentes ?? 0;
        actividadesCompletadas = typeof compCount === "number" ? compCount : null;
      } catch {
        // Fallback silencioso si la tabla/mock no soporta aggregate
      }
    }

    const participaciones = asistentesReales > 0 ? asistentesReales : totalActividades;
    const coberturaBeneficiarios = totalEstudiantes > 0 ? (participaciones / totalEstudiantes) * 100 : 0;
    const eficienciaProgramas =
      totalActividades > 0
        ? actividadesCompletadas !== null && actividadesCompletadas > 0
          ? (actividadesCompletadas / totalActividades) * 100
          : 100
        : 0;

    return {
      coberturaBeneficiarios: Math.round(coberturaBeneficiarios * 100) / 100,
      programasActivos: totalServicios,
      eficienciaProgramas: Math.round(eficienciaProgramas * 100) / 100,
      totalActividades,
      totalServicios,
      totalEstudiantes,
    };
  } catch (error) {
    console.error("Error calculando KPIs Bienestar MEN:", error);
    return {
      coberturaBeneficiarios: 0,
      programasActivos: 0,
      eficienciaProgramas: 0,
      totalActividades: 0,
      totalServicios: 0,
      totalEstudiantes: 0,
    };
  }
}

// ── MEN KPIs: Internacionalización ────────────────────────────────

export async function getInternacionalizacionKPIsMEN(institucionId?: string) {
  try {
    const filter = await getInstitucionFilter(institucionId);
    const instFilter = filter.institucionId ? { institucionId: filter.institucionId } : {};

    const [movilidades, convenios] = await Promise.all([
      prisma.movilidad.findMany({ where: instFilter }),
      prisma.convenioInternacional.findMany({ where: instFilter }),
    ]);

    const movilidadEntrante = movilidades.filter((m) =>
      m.tipoMovilidad?.toLowerCase().includes("entrante")
    ).length;
    const movilidadSaliente = movilidades.filter((m) =>
      m.tipoMovilidad?.toLowerCase().includes("saliente")
    ).length;

    const conveniosActivos = convenios.filter(
      (c) => c.estado?.toLowerCase().includes("activo") || c.estado?.toLowerCase().includes("vigente")
    ).length;

    const paisesConvenio = Array.from(new Set(convenios.map((c) => c.pais).filter(Boolean))).length;

    return {
      movilidadEstudiantilEntrante: movilidadEntrante,
      movilidadEstudiantilSaliente: movilidadSaliente,
      conveniosActivos,
      paisesConvenio,
      totalMovilidades: movilidades.length,
      totalConvenios: convenios.length,
    };
  } catch (error) {
    console.error("Error calculando KPIs Internacionalización MEN:", error);
    return {
      movilidadEstudiantilEntrante: 0,
      movilidadEstudiantilSaliente: 0,
      conveniosActivos: 0,
      paisesConvenio: 0,
      totalMovilidades: 0,
      totalConvenios: 0,
    };
  }
}

// ── MEN KPIs: Gestión ────────────────────────────────────────────

export async function getGestionKPIsMEN(institucionId?: string) {
  try {
    const filter = await getInstitucionFilter(institucionId);
    const instFilter = filter.institucionId ? { institucionId: filter.institucionId } : {};

    const [totalDocentes, docentesConUnidad, totalDocumentos, totalProgramas] = await Promise.all([
      prisma.docente.count({ where: instFilter }),
      prisma.docente.count({ where: { ...instFilter, unidadId: { not: null } } }),
      prisma.documentoGestion.count({ where: instFilter }),
      prisma.programaEducativo.count({ where: instFilter }),
    ]);

    const eficienciaRecaudo = 0; // Requiere integración con módulo de cartera
    const ocupacionDocente = totalDocentes > 0 ? (docentesConUnidad / totalDocentes) * 100 : 0;
    const densidadBibliografica = totalProgramas > 0 ? totalDocumentos / totalProgramas : 0;

    return {
      eficienciaRecaudo,
      ocupacionDocente: Math.round(ocupacionDocente * 100) / 100,
      densidadBibliografica: Math.round(densidadBibliografica * 100) / 100,
      totalDocumentos,
      totalProgramas,
      totalDocentes,
    };
  } catch (error) {
    console.error("Error calculando KPIs Gestión MEN:", error);
    return {
      eficienciaRecaudo: 0,
      ocupacionDocente: 0,
      densidadBibliografica: 0,
      totalDocumentos: 0,
      totalProgramas: 0,
      totalDocentes: 0,
    };
  }
}

// ── KPIs Consolidados MEN ────────────────────────────────────────

export async function getMENKPIsAll(institucionId?: string) {
  try {
    const [docencia, investigacion, extension, bienestar, internacionalizacion, gestion] = await Promise.all([
      getDocenciaKPIsMEN(institucionId),
      getInvestigacionKPIsMEN(institucionId),
      getExtensionKPIsMEN(institucionId),
      getBienestarKPIsMEN(institucionId),
      getInternacionalizacionKPIsMEN(institucionId),
      getGestionKPIsMEN(institucionId),
    ]);
    return { docencia, investigacion, extension, bienestar, internacionalizacion, gestion };
  } catch (error) {
    console.error("Error calculando KPIs MEN consolidados:", error);
    return {
      docencia: {
        tasaDesercion: 0,
        tasaGraduacion: 0,
        razonDocenteEstudiante: 0,
        tasaOcupacionAulas: 0,
        coberturaNeta: 0,
        eficienciaInterna: 0,
        totalEstudiantes: 0,
        totalDocentes: 0,
        capacidadAulasTotal: 0,
        desertores: 0,
        graduados: 0,
        matriculadosActivos: 0,
      },
      investigacion: {
        productividadInvestigacion: 0,
        ratioProyectosActivos: 0,
        presupuestoInversionInvestigacion: 0,
        totalProyectos: 0,
        proyectosActivos: 0,
        proyectosCompletados: 0,
        publicaciones: 0,
      },
      extension: {
        horasServicioComunitario: 0,
        proyectosExtensionActivos: 0,
        beneficiariosExternos: 0,
        totalProyectosExtension: 0,
      },
      bienestar: {
        coberturaBeneficiarios: 0,
        programasActivos: 0,
        eficienciaProgramas: 0,
        totalActividades: 0,
        totalServicios: 0,
        totalEstudiantes: 0,
      },
      internacionalizacion: {
        movilidadEstudiantilEntrante: 0,
        movilidadEstudiantilSaliente: 0,
        conveniosActivos: 0,
        paisesConvenio: 0,
        totalMovilidades: 0,
        totalConvenios: 0,
      },
      gestion: {
        eficienciaRecaudo: 0,
        ocupacionDocente: 0,
        densidadBibliografica: 0,
        totalDocumentos: 0,
        totalProgramas: 0,
        totalDocentes: 0,
      },
    };
  }
}
