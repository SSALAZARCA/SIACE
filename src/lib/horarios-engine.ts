/**
 * Motor de Generación de Horarios - Algoritmo de Satisfacción de Restricciones (CSP)
 * 
 * Implementa backtracking con forward checking y heurísticas MRV (Minimum Remaining Values)
 * para generar horarios óptimos respetando:
 * - Disponibilidad de docentes
 * - Disponibilidad de espacios (aulas)
 * - Restricciones de cohorte estudiantil (no solapamiento de asignaturas del mismo semestre)
 * - Múltiples sesiones semanales distribuidas en diferentes días
 * - Carga máxima docente y prevención de colisiones
 */

import { prisma } from "@/lib/prisma";

// ─── Tipos ────────────────────────────────────────────────────────

export interface AsignaturaConProgramas {
  id: string;
  codigo: string;
  nombre: string;
  creditos: number;
  semestreNivel: number;
  intensidadHorariaTeoricaSemanal: number | null;
  intensidadHorariaPracticaSemanal: number | null;
  intensidadHorariaLaboratorioSemanal: number | null;
  estimadoEstudiantesPorGrupo: number | null;
  numeroGrupos: number;
  requisitosAula: string | null;
  prerrequisitos: string | null;
  correquisitos: string | null;
  bloquesHorariosPreferidos: string | null;
  bloquesHorariosNoDisponibles: string | null;
  programaIds: string;
}

export interface DocenteDisponibilidad {
  docenteId: string;
  nombre: string;
  asignaturasCalificado: string[];
  disponibilidad: DisponibilidadSlot[];
}

export interface DisponibilidadSlot {
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  tipo: string;
}

export interface EspacioDisponibilidad {
  espacioId: string;
  nombre: string;
  tipo: string;
  capacidad: number;
  disponibilidad: DisponibilidadSlot[];
}

export interface HorarioSlot {
  asignaturaId: string;
  grupo: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  aulaId: string | null;
  docenteId: string | null;
  programaId?: string | null;
}

export interface GeneracionInput {
  ano: number;
  semestre: string;
  programaIds?: string[];
  prioridad?: "docentes" | "aulas" | "carga" | "default";
  maxIteraciones?: number;
}

export interface GeneracionResultado {
  exito: boolean;
  horarios: HorarioSlot[];
  conflictos: string[];
  advertencias: string[];
  estadisticas: {
    asignaturasProgramadas: number;
    gruposProgramados: number;
    conflictosDetectados: number;
    tiempoEjecucionMs: number;
  };
}

export interface VariableCSP {
  id: string;
  asignatura: AsignaturaConProgramas;
  grupo: string;
  sesionNumero: number;
  sesionesRequeridas: number;
  duracionSesion: number;
}

export interface DominioVariable {
  variableId: string;
  valores: ValorDominio[];
}

export interface ValorDominio {
  diaSemana: string;
  franja: { inicio: string; fin: string };
  docenteId: string | null;
  aulaId: string | null;
  puntuacion: number;
}

export interface SolverContext {
  iteraciones: number;
  maxIteraciones: number;
}

// ─── Utilidades de tiempo ────────────────────────────────────────

export const DIAS_SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const FRANJAS_HORARIAS = [
  { inicio: "07:00", fin: "09:00" },
  { inicio: "09:00", fin: "11:00" },
  { inicio: "11:00", fin: "13:00" },
  { inicio: "14:00", fin: "16:00" },
  { inicio: "16:00", fin: "18:00" },
  { inicio: "18:00", fin: "20:00" },
];

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export function seSolapa(inicio1: string, fin1: string, inicio2: string, fin2: string): boolean {
  const mIni1 = timeToMinutes(inicio1);
  const mFin1 = timeToMinutes(fin1);
  const mIni2 = timeToMinutes(inicio2);
  const mFin2 = timeToMinutes(fin2);

  if (mIni1 >= mFin1 || mIni2 >= mFin2) {
    return false;
  }

  return mIni1 < mFin2 && mIni2 < mFin1;
}

export function duracionHoras(inicio: string, fin: string): number {
  return (timeToMinutes(fin) - timeToMinutes(inicio)) / 60;
}

// ─── Carga de datos ──────────────────────────────────────────────

export async function cargarAsignaturas(institucionId: string, programaIds?: string[]): Promise<AsignaturaConProgramas[]> {
  const where: Record<string, unknown> = { institucionId };
  const asignaturas = await prisma.asignatura.findMany({ where });
  
  if (programaIds && programaIds.length > 0) {
    return asignaturas.filter(a => {
      const progIds = (a.programaIds || "").split(",").map(s => s.trim());
      return progIds.some(pid => programaIds.includes(pid));
    });
  }
  
  return asignaturas;
}

export async function cargarDocentesConDisponibilidad(institucionId: string): Promise<DocenteDisponibilidad[]> {
  const [docentesModel, users] = await Promise.all([
    prisma.docente.findMany({ where: { institucionId } }),
    prisma.user.findMany({
      where: { institucionId, role: { in: ["Docente", "Jefe Área"] } },
      select: { id: true, name: true, email: true, asignaturasCalificadoCsv: true },
    }),
  ]);

  const disponibilidad = await prisma.disponibilidadDocente.findMany({
    where: { institucionId, tipoDisponibilidad: "Disponible" },
  });

  const dispPorDocente = new Map<string, DisponibilidadSlot[]>();
  for (const d of disponibilidad) {
    if (!dispPorDocente.has(d.docenteId)) dispPorDocente.set(d.docenteId, []);
    dispPorDocente.get(d.docenteId)!.push({
      diaSemana: d.diaSemana,
      horaInicio: d.horaInicio,
      horaFin: d.horaFin,
      tipo: d.tipoDisponibilidad,
    });
  }

  const result: DocenteDisponibilidad[] = [];
  const byEmailOrName = new Map<string, DocenteDisponibilidad>();

  for (const d of docentesModel) {
    const entry: DocenteDisponibilidad = {
      docenteId: d.id,
      nombre: d.nombre,
      asignaturasCalificado: [],
      disponibilidad: [...(dispPorDocente.get(d.id) || [])],
    };
    result.push(entry);
    if (d.identificacion) byEmailOrName.set(d.identificacion.trim().toLowerCase(), entry);
    if (d.nombre) byEmailOrName.set(`name:${d.nombre.trim().toLowerCase()}`, entry);
  }

  for (const u of users) {
    const emailKey = u.email?.trim().toLowerCase();
    const nameKey = u.name ? `name:${u.name.trim().toLowerCase()}` : undefined;
    const existing = (emailKey && byEmailOrName.get(emailKey)) || (nameKey && byEmailOrName.get(nameKey));
    const calificados = u.asignaturasCalificadoCsv
      ? u.asignaturasCalificadoCsv.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const userDisp = dispPorDocente.get(u.id) || [];

    if (existing) {
      // Fusionar calificaciones y disponibilidad en el registro Docente existente para evitar doble asignación
      const merged = new Set([...existing.asignaturasCalificado, ...calificados]);
      existing.asignaturasCalificado = Array.from(merged);
      if (userDisp.length > 0) {
        existing.disponibilidad.push(...userDisp);
      }
    } else {
      const entry: DocenteDisponibilidad = {
        docenteId: u.id,
        nombre: u.name || `Usuario ${u.id}`,
        asignaturasCalificado: calificados,
        disponibilidad: [...userDisp],
      };
      result.push(entry);
      if (emailKey) byEmailOrName.set(emailKey, entry);
    }
  }

  return result;
}

export async function cargarEspaciosConDisponibilidad(institucionId: string): Promise<EspacioDisponibilidad[]> {
  const [aulas, recursosFisicos, dispEspacios] = await Promise.all([
    prisma.aula.findMany({ where: { institucionId } }),
    prisma.recursoFisico.findMany({ where: { institucionId } }),
    prisma.disponibilidadEspacio.findMany({ where: { institucionId, tipoDisponibilidad: "Disponible" } }),
  ]);

  const dispPorEspacio = new Map<string, DisponibilidadSlot[]>();
  for (const d of dispEspacios) {
    if (!dispPorEspacio.has(d.espacioId)) dispPorEspacio.set(d.espacioId, []);
    dispPorEspacio.get(d.espacioId)!.push({
      diaSemana: d.diaSemana,
      horaInicio: d.horaInicio,
      horaFin: d.horaFin,
      tipo: d.tipoDisponibilidad,
    });
  }

  const espacios: EspacioDisponibilidad[] = [];

  for (const a of aulas) {
    espacios.push({
      espacioId: a.id,
      nombre: a.nombre,
      tipo: a.tipo,
      capacidad: a.capacidad,
      disponibilidad: dispPorEspacio.get(a.id) || [],
    });
  }

  for (const r of recursosFisicos) {
    if (r.tipo === "Aula" || r.tipo === "Laboratorio" || r.tipo === "Auditorio") {
      espacios.push({
        espacioId: r.id,
        nombre: r.nombre,
        tipo: r.tipo,
        capacidad: r.capacidad || 30,
        disponibilidad: dispPorEspacio.get(r.id) || [],
      });
    }
  }

  return espacios;
}

// ─── Construcción de Variables CSP ────────────────────────────────

export function construirVariables(asignaturas: AsignaturaConProgramas[]): VariableCSP[] {
  const variables: VariableCSP[] = [];

  for (const asig of asignaturas) {
    const numGrupos = asig.numeroGrupos > 0 ? asig.numeroGrupos : 1;
    const horasTeoricas = asig.intensidadHorariaTeoricaSemanal || 0;
    const horasPracticas = asig.intensidadHorariaPracticaSemanal || 0;
    const horasLab = asig.intensidadHorariaLaboratorioSemanal || 0;
    const totalHoras = horasTeoricas + horasPracticas + horasLab;
    
    const horasCalculadas = totalHoras > 0 ? totalHoras : Math.max(2, (asig.creditos || 1) * 2);
    const sesionesPorGrupo = Math.max(1, Math.ceil(horasCalculadas / 2));
    
    for (let g = 1; g <= numGrupos; g++) {
      for (let s = 1; s <= sesionesPorGrupo; s++) {
        variables.push({
          id: `${asig.id}-G${g}-S${s}`,
          asignatura: asig,
          grupo: `G${g}`,
          sesionNumero: s,
          sesionesRequeridas: sesionesPorGrupo,
          duracionSesion: 1,
        });
      }
    }
  }

  return variables;
}

// ─── Construcción de Dominios ─────────────────────────────────────

export function construirDominios(
  variables: VariableCSP[],
  docentes: DocenteDisponibilidad[],
  espacios: EspacioDisponibilidad[],
  horariosExistentes: HorarioSlot[] = [],
  prioridad: "docentes" | "aulas" | "carga" | "default" = "default"
): Map<string, DominioVariable> {
  const dominios = new Map<string, DominioVariable>();

  for (const v of variables) {
    const valores: ValorDominio[] = [];
    const asig = v.asignatura;

    const docentesCalificados = docentes.filter(
      (d) => d.asignaturasCalificado && d.asignaturasCalificado.includes(asig.codigo)
    );

    const docentesDisponibles = docentesCalificados.length > 0 ? docentesCalificados : docentes;

    // Detectar requisito explícito de tipo de espacio (ej. Laboratorio, Auditorio)
    const reqAulaLower = (asig.requisitosAula || "").toLowerCase();
    const requiereLab = reqAulaLower.includes("laboratorio");
    const requiereAuditorio = reqAulaLower.includes("auditorio");

    const espaciosCompatiblesTipo = espacios.filter((e) => {
      const tipoLower = (e.tipo || "").toLowerCase();
      if (requiereLab) return tipoLower.includes("laboratorio");
      if (requiereAuditorio) return tipoLower.includes("auditorio");
      return true;
    });
    const poolEspacios = espaciosCompatiblesTipo.length > 0 ? espaciosCompatiblesTipo : espacios;

    for (const dia of DIAS_SEMANA) {
      if (asig.bloquesHorariosNoDisponibles?.includes(dia)) continue;

      for (const franja of FRANJAS_HORARIAS) {
        const esPreferido = asig.bloquesHorariosPreferidos?.includes(`${dia} ${franja.inicio}-${franja.fin}`) || false;

        const docentesEnFranja = docentesDisponibles.filter((d) =>
          d.disponibilidad.some(
            (disp) =>
              disp.diaSemana === dia &&
              timeToMinutes(disp.horaInicio) <= timeToMinutes(franja.inicio) &&
              timeToMinutes(disp.horaFin) >= timeToMinutes(franja.fin)
          )
        );

        const espaciosEnFranja = poolEspacios.filter((e) =>
          e.disponibilidad.some(
            (disp) =>
              disp.diaSemana === dia &&
              timeToMinutes(disp.horaInicio) <= timeToMinutes(franja.inicio) &&
              timeToMinutes(disp.horaFin) >= timeToMinutes(franja.fin)
          )
        );

        for (const docente of docentesEnFranja) {
          for (const espacio of espaciosEnFranja) {
            const capacidadOk =
              !asig.estimadoEstudiantesPorGrupo ||
              (espacio.capacidad && espacio.capacidad >= asig.estimadoEstudiantesPorGrupo);

            if (!capacidadOk) continue;

            const conflictoExistente = horariosExistentes.some(
              (h) =>
                h.diaSemana === dia &&
                seSolapa(h.horaInicio, h.horaFin, franja.inicio, franja.fin) &&
                (h.docenteId === docente.docenteId || h.aulaId === espacio.espacioId)
            );

            if (conflictoExistente) continue;

            let puntuacion = 0;
            if (esPreferido) puntuacion += 100;

            const esCalificado = docentesCalificados.some((d) => d.docenteId === docente.docenteId);
            const cargaDocente = horariosExistentes.filter((h) => h.docenteId === docente.docenteId).length;
            const sobranteCapacidad = asig.estimadoEstudiantesPorGrupo
              ? Math.max(0, espacio.capacidad - asig.estimadoEstudiantesPorGrupo)
              : 0;

            // Ponderación según prioridad elegida
            if (prioridad === "docentes") {
              if (esCalificado) puntuacion += 120;
              puntuacion += Math.max(0, 30 - cargaDocente * 6);
            } else if (prioridad === "aulas") {
              if (esCalificado) puntuacion += 40;
              // Premiar ajuste exacto de capacidad de aula (evita desperdiciar auditorios en grupos pequeños)
              puntuacion += Math.max(0, 60 - sobranteCapacidad);
            } else if (prioridad === "carga") {
              if (esCalificado) puntuacion += 50;
              puntuacion += Math.max(0, 80 - cargaDocente * 15);
            } else {
              if (esCalificado) puntuacion += 50;
              puntuacion += Math.max(0, 20 - cargaDocente * 5);
            }

            valores.push({
              diaSemana: dia,
              franja,
              docenteId: docente.docenteId,
              aulaId: espacio.espacioId,
              puntuacion,
            });
          }
        }

        if (docentesEnFranja.length === 0 && espaciosEnFranja.length > 0) {
          for (const espacio of espaciosEnFranja) {
            const capacidadOk =
              !asig.estimadoEstudiantesPorGrupo ||
              (espacio.capacidad && espacio.capacidad >= asig.estimadoEstudiantesPorGrupo);
            if (!capacidadOk) continue;

            const conflictoExistente = horariosExistentes.some(
              (h) =>
                h.diaSemana === dia &&
                seSolapa(h.horaInicio, h.horaFin, franja.inicio, franja.fin) &&
                h.aulaId === espacio.espacioId
            );
            if (conflictoExistente) continue;

            valores.push({
              diaSemana: dia,
              franja,
              docenteId: null,
              aulaId: espacio.espacioId,
              puntuacion: -100,
            });
          }
        }
      }
    }

    valores.sort((a, b) => b.puntuacion - a.puntuacion);
    dominios.set(v.id, { variableId: v.id, valores });
  }

  return dominios;
}

// ─── Backtracking con Forward Checking y Contexto de Concurrencia ─

export function backtracking(
  asignacion: Record<string, ValorDominio>,
  variables: VariableCSP[],
  dominios: Map<string, DominioVariable>,
  docentes: DocenteDisponibilidad[],
  espacios: EspacioDisponibilidad[],
  horariosExistentes: HorarioSlot[],
  prioridad: string,
  ctx: SolverContext
): Record<string, ValorDominio> | null {
  ctx.iteraciones++;
  if (ctx.iteraciones > ctx.maxIteraciones) return null;

  if (Object.keys(asignacion).length === variables.length) {
    return asignacion;
  }

  const variablesNoAsignadas = variables.filter((v) => !asignacion[v.id]);
  if (variablesNoAsignadas.length === 0) return asignacion;

  const variable = variablesNoAsignadas.reduce((min, v) => {
    const domMin = dominios.get(min.id)?.valores.length ?? Number.MAX_SAFE_INTEGER;
    const domV = dominios.get(v.id)?.valores.length ?? Number.MAX_SAFE_INTEGER;
    return domV < domMin ? v : min;
  });

  const dominio = dominios.get(variable.id);
  if (!dominio || dominio.valores.length === 0) return null;

  const varMap = new Map(variables.map((v) => [v.id, v]));

  for (const valor of dominio.valores) {
    if (ctx.iteraciones > ctx.maxIteraciones) return null;

    if (!esConsistente(valor, variable, asignacion, variables, horariosExistentes, varMap)) {
      continue;
    }

    asignacion[variable.id] = valor;

    const dominiosReducidos = forwardChecking(
      variable,
      valor,
      variables,
      dominios,
      horariosExistentes,
      asignacion,
      varMap
    );
    if (!dominiosReducidos) {
      delete asignacion[variable.id];
      continue;
    }

    const resultado = backtracking(
      asignacion,
      variables,
      dominiosReducidos,
      docentes,
      espacios,
      horariosExistentes,
      prioridad,
      ctx
    );
    if (resultado) return resultado;

    delete asignacion[variable.id];
  }

  return null;
}

export function esConsistente(
  valor: ValorDominio,
  variable: VariableCSP,
  asignacion: Record<string, ValorDominio>,
  variables: VariableCSP[],
  horariosExistentes: HorarioSlot[] = [],
  varMap?: Map<string, VariableCSP>
): boolean {
  for (const h of horariosExistentes) {
    if (
      h.diaSemana === valor.diaSemana &&
      seSolapa(h.horaInicio, h.horaFin, valor.franja.inicio, valor.franja.fin)
    ) {
      if (valor.docenteId && h.docenteId === valor.docenteId) return false;
      if (valor.aulaId && h.aulaId === valor.aulaId) return false;
    }
  }

  for (const [varId, valAsignado] of Object.entries(asignacion)) {
    if (varId === variable.id) continue;
    const otherVar = varMap ? varMap.get(varId) : variables.find((v) => v.id === varId);
    if (!otherVar) continue;

    if (
      valor.docenteId &&
      valAsignado.docenteId === valor.docenteId &&
      valAsignado.diaSemana === valor.diaSemana &&
      seSolapa(valAsignado.franja.inicio, valAsignado.franja.fin, valor.franja.inicio, valor.franja.fin)
    ) {
      return false;
    }

    if (
      valor.aulaId &&
      valAsignado.aulaId === valor.aulaId &&
      valAsignado.diaSemana === valor.diaSemana &&
      seSolapa(valAsignado.franja.inicio, valAsignado.franja.fin, valor.franja.inicio, valor.franja.fin)
    ) {
      return false;
    }

    if (otherVar.asignatura.id === variable.asignatura.id && otherVar.grupo === variable.grupo) {
      if (valAsignado.diaSemana === valor.diaSemana) {
        if (seSolapa(valAsignado.franja.inicio, valAsignado.franja.fin, valor.franja.inicio, valor.franja.fin)) {
          return false;
        }
        if (variable.sesionesRequeridas <= 5) {
          return false;
        }
      }
    }

    if (
      otherVar.asignatura.id !== variable.asignatura.id &&
      otherVar.asignatura.semestreNivel === variable.asignatura.semestreNivel &&
      valAsignado.diaSemana === valor.diaSemana &&
      seSolapa(valAsignado.franja.inicio, valAsignado.franja.fin, valor.franja.inicio, valor.franja.fin)
    ) {
      const progA = (variable.asignatura.programaIds || "").split(",").map((s) => s.trim()).filter(Boolean);
      const progB = (otherVar.asignatura.programaIds || "").split(",").map((s) => s.trim()).filter(Boolean);
      const compartenPrograma = progA.length === 0 || progB.length === 0 || progA.some((p) => progB.includes(p));

      if (compartenPrograma) {
        return false;
      }
    }
  }

  return true;
}

export function forwardChecking(
  variableAsignada: VariableCSP,
  valorAsignado: ValorDominio,
  variables: VariableCSP[],
  dominios: Map<string, DominioVariable>,
  horariosExistentes: HorarioSlot[],
  asignacionParcial: Record<string, ValorDominio>,
  varMap?: Map<string, VariableCSP>
): Map<string, DominioVariable> | null {
  const nuevosDominios = new Map(dominios);
  const asignacionSimulada = { ...asignacionParcial, [variableAsignada.id]: valorAsignado };
  const lookupMap = varMap ?? new Map(variables.map((v) => [v.id, v]));

  for (const v of variables) {
    if (asignacionParcial[v.id]) continue;
    if (v.id === variableAsignada.id) continue;

    const dominio = nuevosDominios.get(v.id);
    if (!dominio) continue;

    const valoresFiltrados = dominio.valores.filter((val) =>
      esConsistente(val, v, asignacionSimulada, variables, horariosExistentes, lookupMap)
    );

    if (valoresFiltrados.length === 0) return null;

    nuevosDominios.set(v.id, { ...dominio, valores: valoresFiltrados });
  }

  return nuevosDominios;
}

// ─── Conversión y Validación ──────────────────────────────────────

export function convertirAsignacionAHorarios(
  asignacion: Record<string, ValorDominio>,
  variables: VariableCSP[]
): HorarioSlot[] {
  const horarios: HorarioSlot[] = [];

  for (const [varId, valor] of Object.entries(asignacion)) {
    const variable = variables.find(v => v.id === varId);
    if (!variable) continue;

    const progIds = (variable.asignatura.programaIds || "").split(",").map(s => s.trim()).filter(Boolean);
    const programaId = progIds.length > 0 ? progIds[0] : null;

    horarios.push({
      asignaturaId: variable.asignatura.id,
      grupo: variable.grupo,
      diaSemana: valor.diaSemana,
      horaInicio: valor.franja.inicio,
      horaFin: valor.franja.fin,
      aulaId: valor.aulaId,
      docenteId: valor.docenteId,
      programaId,
    });
  }

  return horarios;
}

export function validarHorarioCompleto(
  horarios: HorarioSlot[],
  docentes: DocenteDisponibilidad[],
  espacios: EspacioDisponibilidad[],
  variables?: VariableCSP[]
): { conflictos: string[]; advertencias: string[] } {
  const conflictos: string[] = [];
  const advertencias: string[] = [];

  const sinDocente = horarios.filter(h => !h.docenteId);
  if (sinDocente.length > 0) {
    advertencias.push(`${sinDocente.length} sesiones sin docente asignado`);
  }

  const cargaPorDocente = new Map<string, number>();
  for (const h of horarios) {
    if (h.docenteId) {
      const dur = duracionHoras(h.horaInicio, h.horaFin);
      cargaPorDocente.set(h.docenteId, (cargaPorDocente.get(h.docenteId) || 0) + dur);
    }
  }
  const MAX_CARGA = 20;
  for (const [docenteId, carga] of Array.from(cargaPorDocente.entries())) {
    const docente = docentes.find(d => d.docenteId === docenteId);
    if (carga > MAX_CARGA) {
      advertencias.push(`Docente ${docente?.nombre || docenteId} tiene ${carga}h (máx recomendado ${MAX_CARGA}h)`);
    }
  }

  for (let i = 0; i < horarios.length; i++) {
    for (let j = i + 1; j < horarios.length; j++) {
      const a = horarios[i], b = horarios[j];
      if (a.diaSemana === b.diaSemana && seSolapa(a.horaInicio, a.horaFin, b.horaInicio, b.horaFin)) {
        if (a.docenteId && a.docenteId === b.docenteId) {
          conflictos.push(`Conflicto docente: ${a.docenteId} tiene clases solapadas (${a.diaSemana} ${a.horaInicio}-${a.horaFin} / ${b.horaInicio}-${b.horaFin})`);
        }
        if (a.aulaId && a.aulaId === b.aulaId) {
          conflictos.push(`Conflicto aula: ${a.aulaId} tiene clases solapadas (${a.diaSemana} ${a.horaInicio}-${a.horaFin} / ${b.horaInicio}-${b.horaFin})`);
        }
      }
    }
  }

  return { conflictos, advertencias };
}
