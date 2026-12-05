import { beforeEach, describe, expect, it, vi } from "vitest";
import { getServerSession } from "next-auth/next";

import { createUser, getUsers, updateUserRole } from "@/app/actions/admin";
import { deleteCicloEvaluacion, deleteDocumentoGestion, deleteEvidencia } from "@/app/actions/calidad";
import { getDocenciaKPIsMEN } from "@/app/actions/men-kpis";
import { updatePerfil } from "@/app/actions/perfil";
import { createInstitucion } from "@/app/superadmin/instituciones/actions";
import { upsertIntegracion } from "@/app/superadmin/integraciones/actions";
import { createPlan } from "@/app/superadmin/planes/actions";
import { createSuscripcion } from "@/app/superadmin/suscripciones/actions";
import { createGlobalUser, deleteGlobalUser } from "@/app/superadmin/usuarios/actions";
import {
  cargarDocentesConDisponibilidad,
  construirDominios,
  construirVariables,
  EspacioDisponibilidad,
} from "@/lib/horarios-engine";
import { prisma } from "@/lib/prisma";
import { sanitizeTagName } from "@/lib/snies/xml-serializer";
import { getActiveInstitucionId } from "@/lib/tenant";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("next-auth/next", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@/lib/tenant", () => ({
  getActiveInstitucionId: vi.fn(),
}));

vi.mock("@/lib/redis", () => ({
  getRedisClient: vi.fn().mockResolvedValue(null),
  getCachedData: vi.fn((_k: string, fn: () => Promise<unknown>) => fn()),
  invalidateCache: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/audit", () => ({
  logAudit: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    docente: {
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
    disponibilidadDocente: {
      findMany: vi.fn(),
    },
    estudiante: {
      count: vi.fn(),
    },
    aula: {
      aggregate: vi.fn(),
    },
    institucion: {
      create: vi.fn(),
    },
    configuracionIntegracion: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    plan: {
      create: vi.fn(),
    },
    suscripcion: {
      create: vi.fn(),
    },
    cicloEvaluacion: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
    evidencia: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
    documentoGestion: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
    $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb({})),
  },
}));

describe("Security & Multi-Tenant Hardening Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("SuperAdmin Server Actions Authorization (P0)", () => {
    it("blocks unauthenticated calls to all superadmin actions", async () => {
      vi.mocked(getServerSession).mockResolvedValue(null);

      const r1 = await createGlobalUser({ name: "Hacker", email: "h@evil.com", role: "SuperAdmin" });
      const r2 = await deleteGlobalUser("victim-id");
      const r3 = await createInstitucion({ nombre: "Fake", estado: "Activo" });
      const r4 = await upsertIntegracion({ proveedor: "Stripe", apiKey: "sk_evil", activa: true });
      const r5 = await createPlan({ nombre: "Free", precio: 0, caracteristicas: [] });
      const r6 = await createSuscripcion({ institucionId: "i1", planId: "p1", fechaInicio: new Date() });

      for (const r of [r1, r2, r3, r4, r5, r6]) {
        expect(r.success).toBe(false);
        expect(r.error).toContain("No autorizado");
      }
      expect(prisma.user.create).not.toHaveBeenCalled();
      expect(prisma.user.delete).not.toHaveBeenCalled();
    });

    it("blocks non-SuperAdmin roles (e.g. Administrador General) from superadmin actions", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "u1", role: "Administrador General", institucionId: "inst-1" },
      } as any);

      const res = await createGlobalUser({ name: "Escalated", email: "esc@uni.edu", role: "SuperAdmin" });
      expect(res.success).toBe(false);
      expect(res.error).toContain("SuperAdmin");
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe("Mass Assignment & Role Escalation Prevention (P0)", () => {
    it("strips forbidden fields (role, institucionId, password) in updatePerfil", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "user-invitado", role: "Invitado", institucionId: "inst-1" },
      } as any);
      vi.mocked(prisma.user.update).mockResolvedValue({ id: "user-invitado" } as any);

      const maliciousPayload = {
        nombre: "Carlos",
        role: "SuperAdmin",
        institucionId: null,
        password: "hacked",
      } as any;

      const res = await updatePerfil(maliciousPayload);
      expect(res.success).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: "user-invitado" },
        data: { nombre: "Carlos" },
      });
    });

    it("prevents Administrador General from promoting a user to SuperAdmin", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "admin-1", role: "Administrador General", institucionId: "inst-1" },
      } as any);
      vi.mocked(getActiveInstitucionId).mockResolvedValue("inst-1");

      const res = await updateUserRole("u-target", "SuperAdmin");
      expect(res.success).toBe(false);
      expect(prisma.user.update).not.toHaveBeenCalled();

      const fd = new FormData();
      fd.append("name", "Evil Super");
      fd.append("email", "evil@inst.edu");
      fd.append("role", "SuperAdmin");
      const res2 = await createUser(fd);
      expect(res2.success).toBe(false);
    });

    it("omits password hash from getUsers query via explicit select", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "admin-1", role: "Administrador General", institucionId: "inst-1" },
      } as any);
      vi.mocked(getActiveInstitucionId).mockResolvedValue("inst-1");
      vi.mocked(prisma.user.findMany).mockResolvedValue([]);

      await getUsers();

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.not.objectContaining({ password: true }),
        })
      );
    });
  });

  describe("MEN KPIs & Calidad Multi-Tenant Enforcement (P0)", () => {
    it("blocks unauthenticated calls to getDocenciaKPIsMEN even when institucionId param is passed", async () => {
      vi.mocked(getServerSession).mockResolvedValue(null);

      const kpis = await getDocenciaKPIsMEN("inst-victim-999");
      expect(kpis.totalEstudiantes).toBe(0);
      expect(prisma.estudiante.count).not.toHaveBeenCalled();
    });

    it("blocks cross-tenant institucionId override for non-SuperAdmin users in getDocenciaKPIsMEN", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "user-a", role: "Administrador General", institucionId: "inst-A" },
      } as any);
      vi.mocked(getActiveInstitucionId).mockResolvedValue("inst-A");

      const kpis = await getDocenciaKPIsMEN("inst-B-victim");
      expect(kpis.totalEstudiantes).toBe(0);
      expect(prisma.estudiante.count).not.toHaveBeenCalled();
    });

    it("rejects unauthenticated and Invitado calls to calidad destructive mutations", async () => {
      vi.mocked(getServerSession).mockResolvedValue(null);
      await expect(deleteCicloEvaluacion("ciclo-1")).rejects.toThrow("No autorizado");
      await expect(deleteEvidencia("ev-1")).rejects.toThrow("No autorizado");
      await expect(deleteDocumentoGestion("doc-1")).rejects.toThrow("No autorizado");

      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "inv-1", role: "Invitado", institucionId: "inst-1" },
      } as any);
      vi.mocked(getActiveInstitucionId).mockResolvedValue("inst-1");
      await expect(deleteCicloEvaluacion("ciclo-1")).rejects.toThrow("permisos insuficientes");
    });
  });

  describe("SNIES XML Injection & Horarios Engine Hardening (P1)", () => {
    it("sanitizes malicious namespace prefixes in sanitizeTagName", () => {
      const safe = sanitizeTagName("evil<script>alert(1)</script>:Campo");
      expect(safe).not.toContain("<");
      expect(safe).not.toContain(">");
      expect(safe).toBe("evilscriptalert1script:Campo");

      const validNs = sanitizeTagName("snies:Registro");
      expect(validNs).toBe("snies:Registro");
    });

    it("deduplicates teachers present in both Docente and User tables", async () => {
      vi.mocked(prisma.docente.findMany).mockResolvedValue([
        { id: "doc-1", nombre: "Ana Gómez", identificacion: "ana@uni.edu.co" },
      ] as any);
      vi.mocked(prisma.user.findMany).mockResolvedValue([
        { id: "usr-1", name: "Ana Gómez", email: "ana@uni.edu.co", asignaturasCalificadoCsv: "MAT101, FIS102" },
      ] as any);
      vi.mocked(prisma.disponibilidadDocente.findMany).mockResolvedValue([
        { docenteId: "doc-1", diaSemana: "Lunes", horaInicio: "07:00", horaFin: "09:00", tipoDisponibilidad: "Disponible" },
      ] as any);

      const docentes = await cargarDocentesConDisponibilidad("inst-1");
      expect(docentes).toHaveLength(1);
      expect(docentes[0].docenteId).toBe("doc-1");
      expect(docentes[0].asignaturasCalificado).toEqual(["MAT101", "FIS102"]);
    });

    it("enforces classroom capacity and existing conflicts in docenteId:null fallback", () => {
      const vars = construirVariables([
        {
          id: "a1",
          codigo: "SIS101",
          nombre: "Algoritmos",
          creditos: 2,
          semestreNivel: 1,
          intensidadHorariaTeoricaSemanal: 2,
          intensidadHorariaPracticaSemanal: 0,
          intensidadHorariaLaboratorioSemanal: 0,
          estimadoEstudiantesPorGrupo: 40,
          numeroGrupos: 1,
          requisitosAula: null,
          prerrequisitos: null,
          correquisitos: null,
          bloquesHorariosPreferidos: null,
          bloquesHorariosNoDisponibles: null,
          programaIds: "p1",
        },
      ]);

      const espacios: EspacioDisponibilidad[] = [
        {
          espacioId: "small-room",
          nombre: "Aula Pequeña",
          tipo: "Aula",
          capacidad: 20, // too small for 40 students
          disponibilidad: [{ diaSemana: "Lunes", horaInicio: "07:00", horaFin: "09:00", tipo: "Disponible" }],
        },
        {
          espacioId: "busy-room",
          nombre: "Aula Ocupada",
          tipo: "Aula",
          capacidad: 50,
          disponibilidad: [{ diaSemana: "Lunes", horaInicio: "07:00", horaFin: "09:00", tipo: "Disponible" }],
        },
      ];

      const dominios = construirDominios(vars, [], espacios, [
        {
          asignaturaId: "other",
          grupo: "G1",
          diaSemana: "Lunes",
          horaInicio: "07:00",
          horaFin: "09:00",
          aulaId: "busy-room",
          docenteId: null,
        },
      ]);

      expect(dominios.get(vars[0].id)?.valores).toHaveLength(0);
    });
  });
});
