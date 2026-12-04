import { beforeEach, describe, expect, it, vi } from "vitest";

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
    estudiante: {
      count: vi.fn(),
    },
    docente: {
      count: vi.fn(),
    },
    aula: {
      aggregate: vi.fn(),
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
  getServerSession: vi.fn(() => Promise.resolve({ user: { id: "user-1", email: "admin@siace.edu.co" } })),
}));

describe("MEN KPIs & Regulatory Formulas (SPADIES / SNIES / CNA)", () => {
  const mockTenantId = "inst-universidad-nacional-101";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getActiveInstitucionId).mockResolvedValue(mockTenantId);
  });

  describe("SPADIES Student Dropout & Academic Retention (Docencia KPIs)", () => {
    it("calculates 0% dropout and 0% graduation when institution has zero students", async () => {
      vi.mocked(prisma.estudiante.count).mockResolvedValue(0);
      vi.mocked(prisma.docente.count).mockResolvedValue(0);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 0 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.totalEstudiantes).toBe(0);
      expect(kpis.tasaDesercion).toBe(0);
      expect(kpis.tasaGraduacion).toBe(0);
      expect(kpis.razonDocenteEstudiante).toBe(0);
      expect(kpis.tasaOcupacionAulas).toBe(0);
      expect(kpis.coberturaNeta).toBe(0);
    });

    it("calculates accurate 0% dropout rate when 100% of students are active", async () => {
      // 500 total, 500 active, 0 desertores, 0 graduados
      (vi.mocked(prisma.estudiante.count) as any).mockImplementation(async (args: any) => {
        if (!args?.where?.estado) return 500;
        const estados = args.where.estado.in;
        if (estados.includes("Activo")) return 500;
        return 0;
      });
      vi.mocked(prisma.docente.count).mockResolvedValue(25);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 600 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.totalEstudiantes).toBe(500);
      expect(kpis.matriculadosActivos).toBe(500);
      expect(kpis.desertores).toBe(0);
      expect(kpis.graduados).toBe(0);
      expect(kpis.tasaDesercion).toBe(0);
      expect(kpis.tasaGraduacion).toBe(0);
      expect(kpis.razonDocenteEstudiante).toBe(0.05); // 25 / 500
    });

    it("calculates genuine SPADIES dropout rate without subtracting graduates from total in denominator", async () => {
      // Cohort scenario: 800 active, 150 desertores, 50 graduados -> Base = 1000
      // Previous bug: 150 / (1000 - 50) = 15.78% or with high graduations 150 / (160 - 150) = 1500%
      // SPADIES genuine formula: 150 / 1000 = 15.00%
      (vi.mocked(prisma.estudiante.count) as any).mockImplementation(async (args: any) => {
        if (!args?.where?.estado) return 1000;
        const estados = args.where.estado.in;
        if (estados.includes("Activo")) return 800;
        if (estados.includes("Desertor")) return 150;
        if (estados.includes("Graduado")) return 50;
        return 0;
      });
      vi.mocked(prisma.docente.count).mockResolvedValue(50);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 1200 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.totalEstudiantes).toBe(1000);
      expect(kpis.desertores).toBe(150);
      expect(kpis.graduados).toBe(50);
      expect(kpis.matriculadosActivos).toBe(800);

      // Dropout rate: (150 / 1000) * 100 = 15%
      expect(kpis.tasaDesercion).toBe(15);
      // Graduation rate: (50 / 1000) * 100 = 5%
      expect(kpis.tasaGraduacion).toBe(5);
      // Internal efficiency: 50 / (50 + 150) = 25%
      expect(kpis.eficienciaInterna).toBe(25);
    });

    it("handles mature graduating cohort without spurious 90%+ dropout inflation", async () => {
      // Historical cohort: 50 active, 100 desertores, 850 graduados -> Base = 1000
      // Erroneous old calculation subtracting graduados: 100 / (1000 - 850) = 66.6% to 100% false spike
      // Correct SPADIES rate: 100 / 1000 = 10.00%
      (vi.mocked(prisma.estudiante.count) as any).mockImplementation(async (args: any) => {
        if (!args?.where?.estado) return 1000;
        const estados = args.where.estado.in;
        if (estados.includes("Activo")) return 50;
        if (estados.includes("Desertor")) return 100;
        if (estados.includes("Graduado")) return 850;
        return 0;
      });
      vi.mocked(prisma.docente.count).mockResolvedValue(40);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 1000 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.tasaDesercion).toBe(10);
      expect(kpis.tasaGraduacion).toBe(85);
      // Internal efficiency: 850 / (850 + 100) = 89.47%
      expect(kpis.eficienciaInterna).toBe(89.47);
    });
  });

  describe("Classroom Physical Space Occupancy Rate", () => {
    it("computes physical space occupancy ratio correctly and maintains backwards compatibility alias", async () => {
      // 1200 students, 1500 total classroom capacity -> 80% occupancy
      vi.mocked(prisma.estudiante.count).mockResolvedValue(1200);
      vi.mocked(prisma.docente.count).mockResolvedValue(60);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 1500 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.capacidadAulasTotal).toBe(1500);
      expect(kpis.tasaOcupacionAulas).toBe(80);
      expect(kpis.coberturaNeta).toBe(80); // Backwards compatibility alias
    });

    it("handles zero classroom capacity gracefully without throwing divide-by-zero", async () => {
      vi.mocked(prisma.estudiante.count).mockResolvedValue(300);
      vi.mocked(prisma.docente.count).mockResolvedValue(15);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 0 } } as any);

      const kpis = await getDocenciaKPIsMEN(mockTenantId);

      expect(kpis.capacidadAulasTotal).toBe(0);
      expect(kpis.tasaOcupacionAulas).toBe(0);
    });
  });

  describe("Effective Academic Community / Social Extension Hours", () => {
    it("computes effective hours using explicit horasDedicacion when provided", async () => {
      vi.mocked(prisma.proyectoExtension.count).mockResolvedValue(2);
      vi.mocked(prisma.proyectoExtension.findMany).mockResolvedValue([
        {
          id: "p1",
          nombre: "Alfabetización Digital Comunitaria",
          horasDedicacion: 120,
          beneficiarios: 45,
        },
        {
          id: "p2",
          nombre: "Asesoría Contable a Microempresas",
          horasDedicacion: 80,
          beneficiarios: 30,
        },
      ] as any);

      const kpis = await getExtensionKPIsMEN(mockTenantId);

      expect(kpis.totalProyectosExtension).toBe(2);
      expect(kpis.horasServicioComunitario).toBe(200); // 120 + 80
      expect(kpis.beneficiariosExternos).toBe(75);
    });

    it("computes academic weeks x weekly intensity for projects with date ranges", async () => {
      // 10 weeks project (70 days) with default 4 hours/week = 40 hours
      const d1 = new Date("2026-02-01T00:00:00Z");
      const d2 = new Date("2026-04-12T00:00:00Z"); // 70 days = 10 weeks

      vi.mocked(prisma.proyectoExtension.count).mockResolvedValue(1);
      vi.mocked(prisma.proyectoExtension.findMany).mockResolvedValue([
        {
          id: "p-fechas",
          nombre: "Consultorio Jurídico Gratuito",
          fechaInicio: d1,
          fechaFinal: d2,
          horasSemanales: 6, // 10 weeks * 6h/week = 60 hours
          beneficiarios: 120,
        },
      ] as any);

      const kpis = await getExtensionKPIsMEN(mockTenantId);

      expect(kpis.horasServicioComunitario).toBe(60);
      expect(kpis.beneficiariosExternos).toBe(120);
    });

    it("assigns 4 hours for single-day community workshops (diffMs === 0)", async () => {
      const sameDay = new Date("2026-03-15T08:00:00Z");

      vi.mocked(prisma.proyectoExtension.count).mockResolvedValue(1);
      vi.mocked(prisma.proyectoExtension.findMany).mockResolvedValue([
        {
          id: "p-jornada",
          nombre: "Brigada de Salud Rural",
          fechaInicio: sameDay,
          fechaFinal: sameDay,
          beneficiarios: 250,
        },
      ] as any);

      const kpis = await getExtensionKPIsMEN(mockTenantId);

      expect(kpis.horasServicioComunitario).toBe(4);
      expect(kpis.beneficiariosExternos).toBe(250);
    });

    it("falls back to standard 40 academic hours for projects without date ranges or explicit hours", async () => {
      vi.mocked(prisma.proyectoExtension.count).mockResolvedValue(1);
      vi.mocked(prisma.proyectoExtension.findMany).mockResolvedValue([
        {
          id: "p-sin-fechas",
          nombre: "Semillero de Emprendimiento Social",
          fechaInicio: null,
          fechaFinal: null,
          beneficiarios: 15,
        },
      ] as any);

      const kpis = await getExtensionKPIsMEN(mockTenantId);

      expect(kpis.horasServicioComunitario).toBe(40);
    });
  });

  describe("Investigación, Bienestar, Internacionalización & Gestión KPIs", () => {
    it("calculates research productivity and MinCiencias project ratios", async () => {
      (vi.mocked(prisma.proyectoInvestigacion.count) as any).mockImplementation(async (args: any) => {
        if (args?.where?.estado?.contains === "Complet") return 8;
        if (args?.where?.estado?.contains === "Activo") return 12;
        return 20; // Total
      });
      vi.mocked(prisma.docente.count).mockResolvedValue(24);
      vi.mocked(prisma.proyectoInvestigacion.aggregate).mockResolvedValue({ _sum: { presupuesto: 150000000 } } as any);
      vi.mocked(prisma.evidencia.count).mockResolvedValue(45);

      const kpis = await getInvestigacionKPIsMEN(mockTenantId);

      expect(kpis.totalProyectos).toBe(20);
      expect(kpis.proyectosActivos).toBe(12);
      expect(kpis.proyectosCompletados).toBe(8);
      // Productividad: (8 / 20) * 100 = 40%
      expect(kpis.productividadInvestigacion).toBe(40);
      // Ratio: 12 / 24 = 0.5
      expect(kpis.ratioProyectosActivos).toBe(0.5);
      expect(kpis.presupuestoInversionInvestigacion).toBe(150000000);
      expect(kpis.publicaciones).toBe(45);
    });

    it("calculates student welfare coverage and activity completion", async () => {
      vi.mocked(prisma.estudiante.count).mockResolvedValue(1000);
      vi.mocked(prisma.servicioBienestar.count).mockResolvedValue(5);
      vi.mocked(prisma.actividadBienestar.count).mockResolvedValue(350);

      const kpis = await getBienestarKPIsMEN(mockTenantId);

      expect(kpis.totalEstudiantes).toBe(1000);
      expect(kpis.programasActivos).toBe(5);
      expect(kpis.totalActividades).toBe(350);
      // Cobertura: (350 / 1000) * 100 = 35%
      expect(kpis.coberturaBeneficiarios).toBe(35);
      expect(kpis.eficienciaProgramas).toBe(100);
    });

    it("calculates international mobility and active bilateral agreements", async () => {
      vi.mocked(prisma.movilidad.findMany).mockResolvedValue([
        { id: "m1", tipoMovilidad: "Estudiantil Entrante" },
        { id: "m2", tipoMovilidad: "Estudiantil Entrante" },
        { id: "m3", tipoMovilidad: "Estudiantil Saliente" },
      ] as any);

      vi.mocked(prisma.convenioInternacional.findMany).mockResolvedValue([
        { id: "c1", estado: "Activo", pais: "España" },
        { id: "c2", estado: "Vigente", pais: "Francia" },
        { id: "c3", estado: "Activo", pais: "España" },
      ] as any);

      const kpis = await getInternacionalizacionKPIsMEN(mockTenantId);

      expect(kpis.movilidadEstudiantilEntrante).toBe(2);
      expect(kpis.movilidadEstudiantilSaliente).toBe(1);
      expect(kpis.totalMovilidades).toBe(3);
      expect(kpis.conveniosActivos).toBe(3);
      expect(kpis.paisesConvenio).toBe(2); // España, Francia
    });

    it("consolidates all substantive functions in getMENKPIsAll", async () => {
      vi.mocked(prisma.estudiante.count).mockResolvedValue(100);
      vi.mocked(prisma.docente.count).mockResolvedValue(10);
      vi.mocked(prisma.aula.aggregate).mockResolvedValue({ _sum: { capacidad: 150 } } as any);
      vi.mocked(prisma.proyectoInvestigacion.count).mockResolvedValue(5);
      vi.mocked(prisma.proyectoInvestigacion.aggregate).mockResolvedValue({ _sum: { presupuesto: 0 } } as any);
      vi.mocked(prisma.evidencia.count).mockResolvedValue(2);
      vi.mocked(prisma.proyectoExtension.count).mockResolvedValue(3);
      vi.mocked(prisma.proyectoExtension.findMany).mockResolvedValue([]);
      vi.mocked(prisma.servicioBienestar.count).mockResolvedValue(2);
      vi.mocked(prisma.actividadBienestar.count).mockResolvedValue(20);
      vi.mocked(prisma.movilidad.findMany).mockResolvedValue([]);
      vi.mocked(prisma.convenioInternacional.findMany).mockResolvedValue([]);
      vi.mocked(prisma.documentoGestion.count).mockResolvedValue(12);
      vi.mocked(prisma.programaEducativo.count).mockResolvedValue(4);

      const all = await getMENKPIsAll(mockTenantId);

      expect(all).toHaveProperty("docencia");
      expect(all).toHaveProperty("investigacion");
      expect(all).toHaveProperty("extension");
      expect(all).toHaveProperty("bienestar");
      expect(all).toHaveProperty("internacionalizacion");
      expect(all).toHaveProperty("gestion");
      expect(all.docencia.totalEstudiantes).toBe(100);
      expect(all.gestion.totalProgramas).toBe(4);
      expect(all.gestion.densidadBibliografica).toBe(3); // 12 / 4
    });
  });
});
