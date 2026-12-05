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
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

// Mock prisma and tenant
vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: vi.fn(async (cb: any) => cb({
      horario: {
        deleteMany: vi.fn().mockResolvedValue({ count: 5 }),
        create: vi.fn().mockResolvedValue({ id: "h-created-1" }),
      },
      asignacionDocente: {
        deleteMany: vi.fn().mockResolvedValue({ count: 5 }),
        create: vi.fn().mockResolvedValue({ id: "asig-created-1" }),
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
    },
    user: {
      findMany: vi.fn(),
    },
    disponibilidadDocente: {
      findMany: vi.fn(),
    },
    aula: {
      findMany: vi.fn(),
    },
    recursoFisico: {
      findMany: vi.fn(),
    },
    disponibilidadEspacio: {
      findMany: vi.fn(),
    },
    auditLog: {
      create: vi.fn().mockResolvedValue({ id: "audit-1" }),
    },
  },
}));

vi.mock("@/lib/tenant", () => ({
  getActiveInstitucionId: vi.fn(),
}));

vi.mock("next-auth/next", () => ({
  getServerSession: vi.fn(() =>
    Promise.resolve({
      user: {
        id: "admin-1",
        email: "admin@siace.edu.co",
        role: "Administrador General",
        institucionId: "tenant-ingenieria-001",
      },
    })
  ),
}));

describe("Timetable CSP Engine (horarios-engine.ts)", () => {
  const mockTenantId = "tenant-ingenieria-001";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getActiveInstitucionId).mockResolvedValue(mockTenantId);
    vi.mocked(prisma.asignatura.findMany).mockResolvedValue([{ id: "asig-101" }] as any);
  });

  describe("Time Math and Overlap Utilities", () => {
    it("converts time string to minutes and back accurately", () => {
      expect(timeToMinutes("07:00")).toBe(420);
      expect(timeToMinutes("09:30")).toBe(570);
      expect(timeToMinutes("18:00")).toBe(1080);

      expect(minutesToTime(420)).toBe("07:00");
      expect(minutesToTime(570)).toBe("09:30");
      expect(minutesToTime(1080)).toBe("18:00");
    });

    it("accurately detects overlapping and non-overlapping time intervals", () => {
      // Direct overlap
      expect(seSolapa("07:00", "09:00", "07:00", "09:00")).toBe(true);
      // Partial overlap
      expect(seSolapa("07:00", "09:00", "08:00", "10:00")).toBe(true);
      expect(seSolapa("08:00", "10:00", "07:00", "09:00")).toBe(true);
      // Enclosure
      expect(seSolapa("07:00", "11:00", "08:00", "10:00")).toBe(true);

      // Adjacent (boundary condition - touching boundaries do not overlap)
      expect(seSolapa("07:00", "09:00", "09:00", "11:00")).toBe(false);
      expect(seSolapa("09:00", "11:00", "07:00", "09:00")).toBe(false);
      // Disjoint
      expect(seSolapa("07:00", "09:00", "14:00", "16:00")).toBe(false);
    });

    it("computes duration in hours between two time strings", () => {
      expect(duracionHoras("07:00", "09:00")).toBe(2);
      expect(duracionHoras("14:00", "18:00")).toBe(4);
      expect(duracionHoras("09:00", "10:30")).toBe(1.5);
    });
  });

  describe("Multi-Session CSP Variable Expansion", () => {
    it("expands a 4-hour course into 2 session variables per group", () => {
      const asignaturas: AsignaturaConProgramas[] = [
        {
          id: "asig-calc-1",
          codigo: "MAT101",
          nombre: "Cálculo Diferencial",
          creditos: 3,
          semestreNivel: 1,
          intensidadHorariaTeoricaSemanal: 4,
          intensidadHorariaPracticaSemanal: 0,
          intensidadHorariaLaboratorioSemanal: 0,
          estimadoEstudiantesPorGrupo: 35,
          numeroGrupos: 1,
          requisitosAula: "Aula",
          prerrequisitos: null,
          correquisitos: null,
          bloquesHorariosPreferidos: null,
          bloquesHorariosNoDisponibles: null,
          programaIds: "prog-ing-sistemas",
        },
      ];

      const vars = construirVariables(asignaturas);

      expect(vars).toHaveLength(2);
      expect(vars[0].id).toBe("asig-calc-1-G1-S1");
      expect(vars[0].sesionNumero).toBe(1);
      expect(vars[0].sesionesRequeridas).toBe(2);

      expect(vars[1].id).toBe("asig-calc-1-G1-S2");
      expect(vars[1].sesionNumero).toBe(2);
      expect(vars[1].sesionesRequeridas).toBe(2);
    });

    it("expands a 6-hour course with 2 groups into 6 distinct session variables", () => {
      const asignaturas: AsignaturaConProgramas[] = [
        {
          id: "asig-prog-1",
          codigo: "SIS101",
          nombre: "Programación I",
          creditos: 4,
          semestreNivel: 1,
          intensidadHorariaTeoricaSemanal: 4,
          intensidadHorariaPracticaSemanal: 2,
          intensidadHorariaLaboratorioSemanal: 0,
          estimadoEstudiantesPorGrupo: 30,
          numeroGrupos: 2,
          requisitosAula: "Laboratorio",
          prerrequisitos: null,
          correquisitos: null,
          bloquesHorariosPreferidos: null,
          bloquesHorariosNoDisponibles: null,
          programaIds: "prog-ing-sistemas",
        },
      ];

      const vars = construirVariables(asignaturas);

      expect(vars).toHaveLength(6);
      const varIds = vars.map(v => v.id);
      expect(varIds).toEqual([
        "asig-prog-1-G1-S1",
        "asig-prog-1-G1-S2",
        "asig-prog-1-G1-S3",
        "asig-prog-1-G2-S1",
        "asig-prog-1-G2-S2",
        "asig-prog-1-G2-S3",
      ]);
    });

    it("handles 2-hour course with 1 session variable", () => {
      const asignaturas: AsignaturaConProgramas[] = [
        {
          id: "asig-etica",
          codigo: "HUM101",
          nombre: "Ética y Sociedad",
          creditos: 2,
          semestreNivel: 1,
          intensidadHorariaTeoricaSemanal: 2,
          intensidadHorariaPracticaSemanal: 0,
          intensidadHorariaLaboratorioSemanal: 0,
          estimadoEstudiantesPorGrupo: 40,
          numeroGrupos: 1,
          requisitosAula: "Aula",
          prerrequisitos: null,
          correquisitos: null,
          bloquesHorariosPreferidos: null,
          bloquesHorariosNoDisponibles: null,
          programaIds: "prog-ing-sistemas",
        },
      ];

      const vars = construirVariables(asignaturas);

      expect(vars).toHaveLength(1);
      expect(vars[0].id).toBe("asig-etica-G1-S1");
      expect(vars[0].sesionesRequeridas).toBe(1);
    });
  });

  describe("CSP Consistency Validation (esConsistente)", () => {
    const mockSubject1: AsignaturaConProgramas = {
      id: "asig-1",
      codigo: "MAT101",
      nombre: "Cálculo I",
      creditos: 3,
      semestreNivel: 1,
      intensidadHorariaTeoricaSemanal: 4,
      intensidadHorariaPracticaSemanal: 0,
      intensidadHorariaLaboratorioSemanal: 0,
      estimadoEstudiantesPorGrupo: 30,
      numeroGrupos: 1,
      requisitosAula: null,
      prerrequisitos: null,
      correquisitos: null,
      bloquesHorariosPreferidos: null,
      bloquesHorariosNoDisponibles: null,
      programaIds: "prog-sistemas",
    };

    const mockSubject2: AsignaturaConProgramas = {
      id: "asig-2",
      codigo: "FIS101",
      nombre: "Física I",
      creditos: 3,
      semestreNivel: 1, // Same semester
      intensidadHorariaTeoricaSemanal: 4,
      intensidadHorariaPracticaSemanal: 0,
      intensidadHorariaLaboratorioSemanal: 0,
      estimadoEstudiantesPorGrupo: 30,
      numeroGrupos: 1,
      requisitosAula: null,
      prerrequisitos: null,
      correquisitos: null,
      bloquesHorariosPreferidos: null,
      bloquesHorariosNoDisponibles: null,
      programaIds: "prog-sistemas", // Same program
    };

    const mockSubjectSemester3: AsignaturaConProgramas = {
      id: "asig-3",
      codigo: "EST301",
      nombre: "Estructuras de Datos",
      creditos: 3,
      semestreNivel: 3, // Different semester
      intensidadHorariaTeoricaSemanal: 4,
      intensidadHorariaPracticaSemanal: 0,
      intensidadHorariaLaboratorioSemanal: 0,
      estimadoEstudiantesPorGrupo: 30,
      numeroGrupos: 1,
      requisitosAula: null,
      prerrequisitos: null,
      correquisitos: null,
      bloquesHorariosPreferidos: null,
      bloquesHorariosNoDisponibles: null,
      programaIds: "prog-sistemas",
    };

    const var1_S1: VariableCSP = {
      id: "asig-1-G1-S1",
      asignatura: mockSubject1,
      grupo: "G1",
      sesionNumero: 1,
      sesionesRequeridas: 2,
      duracionSesion: 1,
    };

    const var1_S2: VariableCSP = {
      id: "asig-1-G1-S2",
      asignatura: mockSubject1,
      grupo: "G1",
      sesionNumero: 2,
      sesionesRequeridas: 2,
      duracionSesion: 1,
    };

    const var2_S1: VariableCSP = {
      id: "asig-2-G1-S1",
      asignatura: mockSubject2,
      grupo: "G1",
      sesionNumero: 1,
      sesionesRequeridas: 2,
      duracionSesion: 1,
    };

    const var3_S1: VariableCSP = {
      id: "asig-3-G1-S1",
      asignatura: mockSubjectSemester3,
      grupo: "G1",
      sesionNumero: 1,
      sesionesRequeridas: 2,
      duracionSesion: 1,
    };

    const allVars = [var1_S1, var1_S2, var2_S1, var3_S1];

    it("rejects assignment when the same teacher is scheduled at the same time slot on the same day", () => {
      const asignacion: Record<string, ValorDominio> = {
        "asig-1-G1-S1": {
          diaSemana: "Lunes",
          franja: { inicio: "07:00", fin: "09:00" },
          docenteId: "docente-prof-garcia",
          aulaId: "aula-101",
          puntuacion: 100,
        },
      };

      // Candidate tries to put doc-garcia in aula-102 at Monday 07:00-09:00
      const candidate: ValorDominio = {
        diaSemana: "Lunes",
        franja: { inicio: "07:00", fin: "09:00" },
        docenteId: "docente-prof-garcia",
        aulaId: "aula-102",
        puntuacion: 80,
      };

      const consistent = esConsistente(candidate, var3_S1, asignacion, allVars);
      expect(consistent).toBe(false);
    });

    it("rejects assignment when the same room (aula) is scheduled at the same time slot on the same day", () => {
      const asignacion: Record<string, ValorDominio> = {
        "asig-1-G1-S1": {
          diaSemana: "Martes",
          franja: { inicio: "09:00", fin: "11:00" },
          docenteId: "docente-prof-garcia",
          aulaId: "aula-lab-computo-1",
          puntuacion: 100,
        },
      };

      // Candidate tries to use same room with different teacher and different semester
      const candidate: ValorDominio = {
        diaSemana: "Martes",
        franja: { inicio: "09:00", fin: "11:00" },
        docenteId: "docente-prof-rodriguez",
        aulaId: "aula-lab-computo-1",
        puntuacion: 90,
      };

      const consistent = esConsistente(candidate, var3_S1, asignacion, allVars);
      expect(consistent).toBe(false);
    });

    it("rejects cohort conflict when two subjects of the same semester and program overlap", () => {
      // Calculus 1 is scheduled on Monday 07:00-09:00 in aula 101 with teacher Garcia
      const asignacion: Record<string, ValorDominio> = {
        "asig-1-G1-S1": {
          diaSemana: "Lunes",
          franja: { inicio: "07:00", fin: "09:00" },
          docenteId: "docente-prof-garcia",
          aulaId: "aula-101",
          puntuacion: 100,
        },
      };

      // Physics 1 (Semester 1, same students) tries to schedule on Monday 07:00-09:00 in aula 102 with teacher Rodriguez
      const candidate: ValorDominio = {
        diaSemana: "Lunes",
        franja: { inicio: "07:00", fin: "09:00" },
        docenteId: "docente-prof-rodriguez",
        aulaId: "aula-102",
        puntuacion: 90,
      };

      // Even though teacher and aula are different, Semester 1 students cannot attend both!
      const consistent = esConsistente(candidate, var2_S1, asignacion, allVars);
      expect(consistent).toBe(false);
    });

    it("permits subjects from DIFFERENT semesters to be scheduled simultaneously in different rooms", () => {
      // Semester 1 is Monday 07:00-09:00 in aula 101
      const asignacion: Record<string, ValorDominio> = {
        "asig-1-G1-S1": {
          diaSemana: "Lunes",
          franja: { inicio: "07:00", fin: "09:00" },
          docenteId: "docente-prof-garcia",
          aulaId: "aula-101",
          puntuacion: 100,
        },
      };

      // Semester 3 subject in aula 102 with teacher Rodriguez on Monday 07:00-09:00
      const candidate: ValorDominio = {
        diaSemana: "Lunes",
        franja: { inicio: "07:00", fin: "09:00" },
        docenteId: "docente-prof-rodriguez",
        aulaId: "aula-102",
        puntuacion: 90,
      };

      const consistent = esConsistente(candidate, var3_S1, asignacion, allVars);
      expect(consistent).toBe(true);
    });

    it("enforces multi-session distribution by rejecting same-day sessions for the same course group", () => {
      // S1 of Calculus 1 is on Monday 07:00-09:00
      const asignacion: Record<string, ValorDominio> = {
        "asig-1-G1-S1": {
          diaSemana: "Lunes",
          franja: { inicio: "07:00", fin: "09:00" },
          docenteId: "docente-prof-garcia",
          aulaId: "aula-101",
          puntuacion: 100,
        },
      };

      // S2 of Calculus 1 candidate on the same day (Monday 09:00-11:00)
      const candidateSameDay: ValorDominio = {
        diaSemana: "Lunes",
        franja: { inicio: "09:00", fin: "11:00" },
        docenteId: "docente-prof-garcia",
        aulaId: "aula-101",
        puntuacion: 95,
      };

      const consistentSameDay = esConsistente(candidateSameDay, var1_S2, asignacion, allVars);
      expect(consistentSameDay).toBe(false);

      // S2 candidate on a different day (Wednesday 07:00-09:00)
      const candidateDiffDay: ValorDominio = {
        diaSemana: "Miércoles",
        franja: { inicio: "07:00", fin: "09:00" },
        docenteId: "docente-prof-garcia",
        aulaId: "aula-101",
        puntuacion: 95,
      };

      const consistentDiffDay = esConsistente(candidateDiffDay, var1_S2, asignacion, allVars);
      expect(consistentDiffDay).toBe(true);
    });
  });

  describe("Concurrency Safety & Isolated Backtracking Solver", () => {
    it("runs backtracking with an isolated context without global variable mutation", () => {
      const vars: VariableCSP[] = [
        {
          id: "v1-G1-S1",
          asignatura: {
            id: "a1",
            codigo: "C1",
            nombre: "Asignatura 1",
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
            programaIds: "p1",
          },
          grupo: "G1",
          sesionNumero: 1,
          sesionesRequeridas: 1,
          duracionSesion: 1,
        },
      ];

      const dominios = new Map();
      dominios.set("v1-G1-S1", {
        variableId: "v1-G1-S1",
        valores: [
          {
            diaSemana: "Lunes",
            franja: { inicio: "07:00", fin: "09:00" },
            docenteId: "doc-1",
            aulaId: "aula-1",
            puntuacion: 50,
          },
        ],
      });

      const ctx1: SolverContext = { iteraciones: 0, maxIteraciones: 100 };
      const ctx2: SolverContext = { iteraciones: 0, maxIteraciones: 100 };

      const sol1 = backtracking({}, vars, dominios, [], [], [], "default", ctx1);
      expect(sol1).not.toBeNull();
      expect(ctx1.iteraciones).toBeGreaterThan(0);
      expect(ctx2.iteraciones).toBe(0); // Contexts are completely isolated

      const sol2 = backtracking({}, vars, dominios, [], [], [], "default", ctx2);
      expect(sol2).not.toBeNull();
      expect(ctx2.iteraciones).toBe(ctx1.iteraciones);
    });

    it("respects maxIteraciones cutoff and terminates cleanly", () => {
      const vars: VariableCSP[] = [
        {
          id: "v-impossible",
          asignatura: {
            id: "ai",
            codigo: "CI",
            nombre: "Imposible",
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
            programaIds: "p1",
          },
          grupo: "G1",
          sesionNumero: 1,
          sesionesRequeridas: 1,
          duracionSesion: 1,
        },
      ];

      const dominios = new Map();
      // Empty domain
      dominios.set("v-impossible", { variableId: "v-impossible", valores: [] });

      const ctx: SolverContext = { iteraciones: 0, maxIteraciones: 10 };
      const result = backtracking({}, vars, dominios, [], [], [], "default", ctx);

      expect(result).toBeNull();
    });
  });

  describe("Validation & Atomic Persistence", () => {
    it("validates complete schedule and detects teacher workload warnings", () => {
      const horarios: HorarioSlot[] = [
        { asignaturaId: "a1", grupo: "G1", diaSemana: "Lunes", horaInicio: "07:00", horaFin: "09:00", aulaId: "aula-1", docenteId: "doc-overload" },
        { asignaturaId: "a2", grupo: "G1", diaSemana: "Martes", horaInicio: "07:00", horaFin: "11:00", aulaId: "aula-1", docenteId: "doc-overload" },
        { asignaturaId: "a3", grupo: "G1", diaSemana: "Miércoles", horaInicio: "07:00", horaFin: "17:00", aulaId: "aula-1", docenteId: "doc-overload" }, // 10h
        { asignaturaId: "a4", grupo: "G1", diaSemana: "Jueves", horaInicio: "07:00", horaFin: "15:00", aulaId: "aula-1", docenteId: "doc-overload" }, // 8h -> Total 24h > 20h
      ];

      const docentes: DocenteDisponibilidad[] = [
        { docenteId: "doc-overload", nombre: "Dr. Sobrecargado", asignaturasCalificado: [], disponibilidad: [] },
      ];

      const validacion = validarHorarioCompleto(horarios, docentes, []);

      expect(validacion.conflictos).toHaveLength(0);
      expect(validacion.advertencias.some(a => a.includes("Dr. Sobrecargado") && a.includes("máx"))).toBe(true);
    });

    it("converts assignment map to structured timetable slots", () => {
      const asignacion: Record<string, ValorDominio> = {
        "asig-1-G1-S1": {
          diaSemana: "Lunes",
          franja: { inicio: "07:00", fin: "09:00" },
          docenteId: "doc-1",
          aulaId: "aula-1",
          puntuacion: 100,
        },
      };

      const variables: VariableCSP[] = [
        {
          id: "asig-1-G1-S1",
          asignatura: {
            id: "asig-1",
            codigo: "MAT101",
            nombre: "Cálculo",
            creditos: 3,
            semestreNivel: 1,
            intensidadHorariaTeoricaSemanal: 2,
            intensidadHorariaPracticaSemanal: 0,
            intensidadHorariaLaboratorioSemanal: 0,
            estimadoEstudiantesPorGrupo: 30,
            numeroGrupos: 1,
            requisitosAula: null,
            prerrequisitos: null,
            correquisitos: null,
            bloquesHorariosPreferidos: null,
            bloquesHorariosNoDisponibles: null,
            programaIds: "prog-sistemas",
          },
          grupo: "G1",
          sesionNumero: 1,
          sesionesRequeridas: 1,
          duracionSesion: 1,
        },
      ];

      const slots = convertirAsignacionAHorarios(asignacion, variables);

      expect(slots).toHaveLength(1);
      expect(slots[0]).toEqual({
        asignaturaId: "asig-1",
        grupo: "G1",
        diaSemana: "Lunes",
        horaInicio: "07:00",
        horaFin: "09:00",
        aulaId: "aula-1",
        docenteId: "doc-1",
        programaId: "prog-sistemas",
      });
    });

    it("saves generated schedule inside a Prisma transaction", async () => {
      const horarios: HorarioSlot[] = [
        {
          asignaturaId: "asig-101",
          grupo: "G1",
          diaSemana: "Lunes",
          horaInicio: "07:00",
          horaFin: "09:00",
          aulaId: "aula-202",
          docenteId: "doc-303",
          programaId: "prog-1",
        },
      ];

      const res = await guardarHorarioGenerado(horarios, 2026, "1");

      expect(res.success).toBe(true);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    });
  });
});
