import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  AsignaturaConProgramas,
  backtracking,
  construirDominios,
  construirVariables,
  convertirAsignacionAHorarios,
  DocenteDisponibilidad,
  duracionHoras,
  esConsistente,
  EspacioDisponibilidad,
  forwardChecking,
  HorarioSlot,
  minutesToTime,
  seSolapa,
  SolverContext,
  timeToMinutes,
  validarHorarioCompleto,
  ValorDominio,
  VariableCSP,
} from "@/lib/horarios-engine";
import { guardarHorarioGenerado } from "@/app/actions/horarios-engine";
import {
  getBienestarKPIsMEN,
  getDocenciaKPIsMEN,
  getExtensionKPIsMEN,
  getGestionKPIsMEN,
  getInternacionalizacionKPIsMEN,
  getInvestigacionKPIsMEN,
  getMENKPIsAll,
} from "@/app/actions/men-kpis";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

// Mock dependencies
vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: vi.fn(async (cb: any) => cb({
      horario: {
        deleteMany: vi.fn().mockResolvedValue({ count: 10 }),
        create: vi.fn().mockResolvedValue({ id: "horario-mock-id" }),
      },
      asignacionDocente: {
        deleteMany: vi.fn().mockResolvedValue({ count: 10 }),
        create: vi.fn().mockResolvedValue({ id: "asig-mock-id" }),
      },
    })),
    horario: {
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
    asignacionDocente: {
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
    asignatura: {
      findMany: vi.fn(),
    },
    docente: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
    user: {
      findMany: vi.fn(),
    },
    disponibilidadDocente: {
      findMany: vi.fn(),
    },
    aula: {
      findMany: vi.fn(),
      aggregate: vi.fn(),
    },
    recursoFisico: {
      findMany: vi.fn(),
    },
    disponibilidadEspacio: {
      findMany: vi.fn(),
    },
    estudiante: {
      count: vi.fn(),
    },
    proyectoInvestigacion: {
      count: vi.fn(),
      aggregate: vi.fn(),
    },
    evidencia: {
      count: vi.fn(),
    },
    proyectoExtension: {
      count: vi.fn(),
      findMany: vi.fn(),
    },
    servicioBienestar: {
      count: vi.fn(),
    },
    actividadBienestar: {
      count: vi.fn(),
    },
    movilidad: {
      findMany: vi.fn(),
    },
    convenioInternacional: {
      findMany: vi.fn(),
    },
    documentoGestion: {
      count: vi.fn(),
    },
    programaEducativo: {
      count: vi.fn(),
    },
  },
}));

vi.mock("@/lib/tenant", () => ({
  getActiveInstitucionId: vi.fn(),
}));

vi.mock("next-auth/next", () => ({
  getServerSession: vi.fn(() => Promise.resolve({ user: { id: "test-user", email: "tester@siace.edu.co" } })),
}));

describe("ADVERSARIAL STRESS TEST SUITE: Horarios CSP Engine & MEN KPIs", () => {
  const mockTenantId = "tenant-adversarial-test-999";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getActiveInstitucionId).mockResolvedValue(mockTenantId);
  });

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 1: TIMETABLE CSP ENGINE UNDER EXTREME CONSTRAINTS
  // ═══════════════════════════════════════════════════════════════════

  describe("Timetable Engine: Boundary Values & Time Logic", () => {
    it("handles extreme midnight and border times in time conversions", () => {
      expect(timeToMinutes("00:00")).toBe(0);
      expect(timeToMinutes("23:59")).toBe(1439);
      expect(minutesToTime(0)).toBe("00:00");
      expect(minutesToTime(1439)).toBe("23:59");
    });

    it("evaluates interval overlap with 0-duration and inverted intervals without throwing", () => {
      // 0-duration slot [08:00, 08:00] vs [07:00, 09:00]
      expect(seSolapa("08:00", "08:00", "07:00", "09:00")).toBe(false);
      // Equal start and end
      expect(seSolapa("08:00", "08:00", "08:00", "08:00")).toBe(false);
    });

    it("calculates exact fractional and 0-duration hour lengths", () => {
      expect(duracionHoras("08:00", "08:45")).toBe(0.75);
      expect(duracionHoras("08:00", "08:00")).toBe(0);
      expect(duracionHoras("07:00", "19:00")).toBe(12);
    });
  });

  describe("Timetable Engine: Multi-Session Variable Expansion Stress", () => {
    it("handles extreme credit values (0 credits, 12 credits) gracefully", () => {
      const zeroCreditSubject: AsignaturaConProgramas = {
        id: "asig-zero",
        codigo: "SEM000",
        nombre: "Seminario Cero Créditos",
        creditos: 0,
        semestreNivel: 1,
        intensidadHorariaTeoricaSemanal: 0,
        intensidadHorariaPracticaSemanal: 0,
        intensidadHorariaLaboratorioSemanal: 0,
        estimadoEstudiantesPorGrupo: 15,
        numeroGrupos: 0, // Should default to 1 group
        requisitosAula: null,
        prerrequisitos: null,
        correquisitos: null,
        bloquesHorariosPreferidos: null,
        bloquesHorariosNoDisponibles: null,
        programaIds: "prog-1",
      };

      const varsZero = construirVariables([zeroCreditSubject]);
      expect(varsZero).toHaveLength(1);
      expect(varsZero[0].grupo).toBe("G1");
      expect(varsZero[0].sesionesRequeridas).toBe(1);

      const heavySubject: AsignaturaConProgramas = {
        id: "asig-heavy",
        codigo: "MED999",
        nombre: "Internado Médico Rotatorio",
        creditos: 12,
        semestreNivel: 10,
        intensidadHorariaTeoricaSemanal: 12,
        intensidadHorariaPracticaSemanal: 8,
        intensidadHorariaLaboratorioSemanal: 4, // 24 hours total -> 12 sessions of 2h
        estimadoEstudiantesPorGrupo: 10,
        numeroGrupos: 3,
        requisitosAula: "Hospital",
        prerrequisitos: null,
        correquisitos: null,
        bloquesHorariosPreferidos: null,
        bloquesHorariosNoDisponibles: null,
        programaIds: "prog-med",
      };

      const varsHeavy = construirVariables([heavySubject]);
      // 3 groups * 12 sessions = 36 variables
      expect(varsHeavy).toHaveLength(36);
      expect(varsHeavy[0].sesionesRequeridas).toBe(12);
    });
  });

  describe("Timetable Engine: Extreme Classroom Occupancy & Zero Capacity", () => {
    it("filters out classrooms with insufficient or zero capacity during domain generation", () => {
      const subjectLarge: AsignaturaConProgramas = {
        id: "asig-auditorio",
        codigo: "CON101",
        nombre: "Conferencia Magistral",
        creditos: 2,
        semestreNivel: 1,
        intensidadHorariaTeoricaSemanal: 2,
        intensidadHorariaPracticaSemanal: 0,
        intensidadHorariaLaboratorioSemanal: 0,
        estimadoEstudiantesPorGrupo: 100, // Requires 100 seats
        numeroGrupos: 1,
        requisitosAula: "Auditorio",
        prerrequisitos: null,
        correquisitos: null,
        bloquesHorariosPreferidos: null,
        bloquesHorariosNoDisponibles: null,
        programaIds: "prog-derecho",
      };

      const vars = construirVariables([subjectLarge]);

      const docentes: DocenteDisponibilidad[] = [
        {
          docenteId: "doc-1",
          nombre: "Dra. Magistral",
          asignaturasCalificado: ["CON101"],
          disponibilidad: [
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
          ],
        },
      ];

      const espacios: EspacioDisponibilidad[] = [
        {
          espacioId: "aula-pequena",
          nombre: "Aula 101",
          tipo: "Aula",
          capacidad: 30, // 30 < 100 -> Ineligible
          disponibilidad: [
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
          ],
        },
        {
          espacioId: "aula-zero",
          nombre: "Aula Inactiva",
          tipo: "Aula",
          capacidad: 0, // 0 < 100 -> Ineligible
          disponibilidad: [
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
          ],
        },
        {
          espacioId: "auditorio-principal",
          nombre: "Auditorio Mayor",
          tipo: "Auditorio",
          capacidad: 250, // 250 >= 100 -> Eligible
          disponibilidad: [
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
          ],
        },
      ];

      const dominios = construirDominios(vars, docentes, espacios, []);
      const varDomain = dominios.get(vars[0].id);

      expect(varDomain).toBeDefined();
      expect(varDomain!.valores.length).toBeGreaterThan(0);
      // All selected slots must be in auditorio-principal
      for (const val of varDomain!.valores) {
        expect(val.aulaId).toBe("auditorio-principal");
      }
    });

    it("respects day unavailability blacklists (bloquesHorariosNoDisponibles)", () => {
      const subjectNoFridays: AsignaturaConProgramas = {
        id: "asig-no-viernes",
        codigo: "REL101",
        nombre: "Religión Comparada",
        creditos: 2,
        semestreNivel: 1,
        intensidadHorariaTeoricaSemanal: 2,
        intensidadHorariaPracticaSemanal: 0,
        intensidadHorariaLaboratorioSemanal: 0,
        estimadoEstudiantesPorGrupo: 20,
        numeroGrupos: 1,
        requisitosAula: null,
        prerrequisitos: null,
        correquisitos: null,
        bloquesHorariosPreferidos: null,
        bloquesHorariosNoDisponibles: "Viernes, Sábado", // Blacklisted
        programaIds: "prog-filosofia",
      };

      const vars = construirVariables([subjectNoFridays]);

      const docentes: DocenteDisponibilidad[] = [
        {
          docenteId: "doc-1",
          nombre: "Profesor",
          asignaturasCalificado: ["REL101"],
          disponibilidad: [
            { diaSemana: "Viernes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
          ],
        },
      ];

      const espacios: EspacioDisponibilidad[] = [
        {
          espacioId: "aula-1",
          nombre: "Aula 1",
          tipo: "Aula",
          capacidad: 30,
          disponibilidad: [
            { diaSemana: "Viernes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "13:00", tipo: "Disponible" },
          ],
        },
      ];

      const dominios = construirDominios(vars, docentes, espacios, []);
      const varDomain = dominios.get(vars[0].id);

      expect(varDomain).toBeDefined();
      expect(varDomain!.valores.every(v => v.diaSemana !== "Viernes" && v.diaSemana !== "Sábado")).toBe(true);
      expect(varDomain!.valores.some(v => v.diaSemana === "Lunes")).toBe(true);
    });
  });

  describe("Timetable Engine: Impossible Constraints & Forward Checking Pruning", () => {
    it("detects impossible schedule (insufficient room slots) and returns null safely within maxIteraciones", () => {
      // 5 distinct subjects in Semester 1 (cohort collision if overlapping)
      // Only 1 room and only 1 time slot on Monday (Lunes 07:00-09:00)
      const subjects: AsignaturaConProgramas[] = [1, 2, 3, 4, 5].map(i => ({
        id: `asig-${i}`,
        codigo: `COD-${i}`,
        nombre: `Materia ${i}`,
        creditos: 2,
        semestreNivel: 1, // Same semester & program
        intensidadHorariaTeoricaSemanal: 2,
        intensidadHorariaPracticaSemanal: 0,
        intensidadHorariaLaboratorioSemanal: 0,
        estimadoEstudiantesPorGrupo: 20,
        numeroGrupos: 1,
        requisitosAula: null,
        prerrequisitos: null,
        correquisitos: null,
        bloquesHorariosPreferidos: null,
        bloquesHorariosNoDisponibles: null,
        programaIds: "prog-sistemas",
      }));

      const vars = construirVariables(subjects); // 5 variables

      const docentes: DocenteDisponibilidad[] = [
        {
          docenteId: "doc-1",
          nombre: "Profesor Unico",
          asignaturasCalificado: [],
          disponibilidad: [
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "09:00", tipo: "Disponible" }, // Only 1 slot!
          ],
        },
      ];

      const espacios: EspacioDisponibilidad[] = [
        {
          espacioId: "aula-1",
          nombre: "Aula Unica",
          tipo: "Aula",
          capacidad: 30,
          disponibilidad: [
            { diaSemana: "Lunes", horaInicio: "07:00", horaFin: "09:00", tipo: "Disponible" },
          ],
        },
      ];

      const dominios = construirDominios(vars, docentes, espacios, []);
      const ctx: SolverContext = { iteraciones: 0, maxIteraciones: 500 };

      const resultado = backtracking({}, vars, dominios, docentes, espacios, [], "default", ctx);

      // Should be impossible because 5 subjects need 5 slots, but only 1 slot exists
      expect(resultado).toBeNull();
      expect(ctx.iteraciones).toBeLessThanOrEqual(500);
    });

    it("verifies forward checking prunes incompatible domains on partial assignment", () => {
      const sub1: AsignaturaConProgramas = {
        id: "s1",
        codigo: "C1",
        nombre: "S1",
        creditos: 2,
        semestreNivel: 1,
        intensidadHorariaTeoricaSemanal: 2,
        intensidadHorariaPracticaSemanal: 0,
        intensidadHorariaLaboratorioSemanal: 0,
        estimadoEstudiantesPorGrupo: 20,
        numeroGrupos: 1,
        requisitosAula: null,
        prerrequisitos: null,
        correquisitos: null,
        bloquesHorariosPreferidos: null,
        bloquesHorariosNoDisponibles: null,
        programaIds: "prog-1",
      };

      const sub2: AsignaturaConProgramas = {
        id: "s2",
        codigo: "C2",
        nombre: "S2",
        creditos: 2,
        semestreNivel: 1, // Same semester
        intensidadHorariaTeoricaSemanal: 2,
        intensidadHorariaPracticaSemanal: 0,
        intensidadHorariaLaboratorioSemanal: 0,
        estimadoEstudiantesPorGrupo: 20,
        numeroGrupos: 1,
        requisitosAula: null,
        prerrequisitos: null,
        correquisitos: null,
        bloquesHorariosPreferidos: null,
        bloquesHorariosNoDisponibles: null,
        programaIds: "prog-1",
      };

      const var1: VariableCSP = { id: "s1-G1-S1", asignatura: sub1, grupo: "G1", sesionNumero: 1, sesionesRequeridas: 1, duracionSesion: 1 };
      const var2: VariableCSP = { id: "s2-G1-S1", asignatura: sub2, grupo: "G1", sesionNumero: 1, sesionesRequeridas: 1, duracionSesion: 1 };
      const vars = [var1, var2];

      const valMon7: ValorDominio = {
        diaSemana: "Lunes",
        franja: { inicio: "07:00", fin: "09:00" },
        docenteId: "doc-1",
        aulaId: "aula-1",
        puntuacion: 100,
      };

      const valTue7: ValorDominio = {
        diaSemana: "Martes",
        franja: { inicio: "07:00", fin: "09:00" },
        docenteId: "doc-1",
        aulaId: "aula-1",
        puntuacion: 100,
      };

      const dominios = new Map<string, any>();
      dominios.set("s1-G1-S1", { variableId: "s1-G1-S1", valores: [valMon7, valTue7] });
      dominios.set("s2-G1-S1", { variableId: "s2-G1-S1", valores: [valMon7, valTue7] });

      // If var1 is assigned valMon7, forwardChecking on var2 should filter out valMon7 (cohort conflict & teacher conflict)
      const reducedDominios = forwardChecking(var1, valMon7, vars, dominios, [], {});

      expect(reducedDominios).not.toBeNull();
      const var2Dom = reducedDominios!.get("s2-G1-S1");
      expect(var2Dom!.valores).toHaveLength(1);
      expect(var2Dom!.valores[0].diaSemana).toBe("Martes");
    });
  });

  // ═══════════════════════════════════════════════════════════════════
  // SECTION 2: MEN REGULATORY KPIS UNDER ADVERSARIAL STRESS CONDITIONS
  // ═══════════════════════════════════════════════════════════════════

  describe("MEN KPIs: Extreme Dropout, Zero Students, Zero Capacity", () => {
    it("handles 100% dropout catastrophe (all students dropped out) without crashing", async () => {
      // 500 total, 0 active, 500 desertores, 0 graduados
      (vi.mocked(prisma.estudiante.count) as any).mockImplementation(async (args: any) => {
        if (!args?.where?.estado) return 500;
        const estados = args.where.estado.in;
        if (estados.includes("Desertor")) return 500;
        return 0;
      });
      vi.mocked(prisma.docente.count).mockResolvedValue(10);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 500 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.totalEstudiantes).toBe(500);
      expect(kpis.desertores).toBe(500);
      expect(kpis.matriculadosActivos).toBe(0);
      expect(kpis.graduados).toBe(0);
      expect(kpis.tasaDesercion).toBe(100);
      expect(kpis.tasaGraduacion).toBe(0);
      expect(kpis.eficienciaInterna).toBe(0); // 0 / 500
    });

    it("handles 100% graduation scenario (all students graduated)", async () => {
      // 400 total, 0 active, 0 desertores, 400 graduados
      (vi.mocked(prisma.estudiante.count) as any).mockImplementation(async (args: any) => {
        if (!args?.where?.estado) return 400;
        const estados = args.where.estado.in;
        if (estados.includes("Graduado")) return 400;
        return 0;
      });
      vi.mocked(prisma.docente.count).mockResolvedValue(20);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 400 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.totalEstudiantes).toBe(400);
      expect(kpis.desertores).toBe(0);
      expect(kpis.graduados).toBe(400);
      expect(kpis.tasaDesercion).toBe(0);
      expect(kpis.tasaGraduacion).toBe(100);
      expect(kpis.eficienciaInterna).toBe(100); // 400 / 400
    });

    it("handles null aggregate capacity from database safely without NaN or crash", async () => {
      vi.mocked(prisma.estudiante.count).mockResolvedValue(250);
      vi.mocked(prisma.docente.count).mockResolvedValue(15);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: null } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.capacidadAulasTotal).toBe(0);
      expect(kpis.tasaOcupacionAulas).toBe(0);
      expect(kpis.coberturaNeta).toBe(0);
      expect(Number.isNaN(kpis.tasaOcupacionAulas)).toBe(false);
    });

    it("handles database throw inside getDocenciaKPIsMEN and returns safe zeroed structure", async () => {
      vi.mocked(prisma.estudiante.count).mockRejectedValue(new Error("Database connection timeout"));

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.totalEstudiantes).toBe(0);
      expect(kpis.tasaDesercion).toBe(0);
      expect(kpis.tasaGraduacion).toBe(0);
      expect(kpis.tasaOcupacionAulas).toBe(0);
    });
  });

  describe("MEN KPIs: Extension Hours Boundary Cases & Inverted Dates", () => {
    it("handles inverted project dates (start date after end date) with fallback hours", async () => {
      const invertedStart = new Date("2026-12-31T00:00:00Z");
      const invertedEnd = new Date("2026-01-01T00:00:00Z"); // diffMs < 0

      vi.mocked(prisma.proyectoExtension.count).mockResolvedValue(1);
      vi.mocked(prisma.proyectoExtension.findMany).mockResolvedValue([
        {
          id: "p-invertido",
          nombre: "Proyecto con Fechas Invertidas",
          fechaInicio: invertedStart,
          fechaFinal: invertedEnd,
          beneficiarios: 50,
        },
      ] as any);

      const kpis = await getExtensionKPIsMEN(mockTenantId);

      // Falls back to standard 40h
      expect(kpis.horasServicioComunitario).toBe(40);
      expect(kpis.beneficiariosExternos).toBe(50);
    });

    it("handles negative or zero beneficiaries gracefully (defaulting to minimum 1)", async () => {
      vi.mocked(prisma.proyectoExtension.count).mockResolvedValue(2);
      vi.mocked(prisma.proyectoExtension.findMany).mockResolvedValue([
        {
          id: "p1",
          nombre: "P1",
          horasDedicacion: 20,
          beneficiarios: 0, // Should count as 1
        },
        {
          id: "p2",
          nombre: "P2",
          horasDedicacion: 30,
          beneficiarios: -10, // Should count as 1
        },
      ] as any);

      const kpis = await getExtensionKPIsMEN(mockTenantId);

      expect(kpis.horasServicioComunitario).toBe(50);
      expect(kpis.beneficiariosExternos).toBe(2);
    });
  });

  describe("MEN KPIs: Research, Welfare & Governance Edge Cases", () => {
    it("handles 0 research projects and 0 professors without division by zero", async () => {
      vi.mocked(prisma.proyectoInvestigacion.count).mockResolvedValue(0);
      vi.mocked(prisma.docente.count).mockResolvedValue(0);
      vi.mocked(prisma.proyectoInvestigacion.aggregate).mockResolvedValue({ _sum: { presupuesto: null } } as any);
      vi.mocked(prisma.evidencia.count).mockResolvedValue(0);

      const kpis = await getInvestigacionKPIsMEN(mockTenantId);

      expect(kpis.totalProyectos).toBe(0);
      expect(kpis.productividadInvestigacion).toBe(0);
      expect(kpis.ratioProyectosActivos).toBe(0);
      expect(kpis.presupuestoInversionInvestigacion).toBe(0);
      expect(kpis.publicaciones).toBe(0);
    });

    it("handles 0 educational programs in governance KPIs without NaN", async () => {
      vi.mocked(prisma.docente.count).mockResolvedValue(0);
      vi.mocked(prisma.documentoGestion.count).mockResolvedValue(0);
      vi.mocked(prisma.programaEducativo.count).mockResolvedValue(0);

      const kpis = await getGestionKPIsMEN(mockTenantId);

      expect(kpis.ocupacionDocente).toBe(0);
      expect(kpis.densidadBibliografica).toBe(0);
      expect(Number.isNaN(kpis.densidadBibliografica)).toBe(false);
    });
  });
});
