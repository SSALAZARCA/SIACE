import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getServerSession } from "next-auth/next";

import { toggleUserActive } from "@/app/actions/admin";
import { registerUser } from "@/app/actions/auth";
import { changePassword } from "@/app/actions/perfil";
import { createRap, getRapsMatrixData, upsertTributacionRap } from "@/app/actions/raps";
import { decryptSecret, encryptSecret, isEncryptedSecret } from "@/lib/crypto";
import {
  construirDominios,
  construirVariables,
  DocenteDisponibilidad,
  EspacioDisponibilidad,
} from "@/lib/horarios-engine";
import { prisma } from "@/lib/prisma";
import { buildTenantS3Key, validateUploadFile } from "@/lib/s3";
import { validateSniesXmlPayload } from "@/lib/snies/xml-serializer";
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

vi.mock("@/lib/audit", () => ({
  logAudit: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    institucion: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    programaEducativo: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    resultadoAprendizaje: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    asignatura: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    matrizTributacionRAP: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      upsert: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe("Platform Enhancements Suite (IES/IU, Crypto, S3, RAPs, CSP, SNIES)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("AES-256-GCM Secret Encryption (src/lib/crypto.ts)", () => {
    it("encrypts and decrypts integration API keys cleanly and detects tampering", () => {
      const secret = "sk_live_siace_9876543210";
      const enc = encryptSecret(secret);

      expect(enc).not.toBe(secret);
      expect(isEncryptedSecret(enc)).toBe(true);
      expect(decryptSecret(enc)).toBe(secret);

      // Tampering ciphertext must throw authentication error
      const tampered = enc.slice(0, -2) + "XX";
      expect(() => decryptSecret(tampered)).toThrow();
    });

    it("passes through legacy unencrypted values on decrypt without breaking", () => {
      expect(isEncryptedSecret("legacy-plain-key")).toBe(false);
      expect(decryptSecret("legacy-plain-key")).toBe("legacy-plain-key");
    });
  });

  describe("Multi-IES / Multi-IU Registration Binding (Invite Code & Email Domain)", () => {
    it("binds registrant strictly to the institution matching codigoInvitacion", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.institucion.findFirst).mockResolvedValueOnce({
        id: "inst-iu-sur",
        nombre: "Institución Universitaria del Sur",
        tipologia: "Institución Universitaria",
        codigoInvitacion: "IU-SUR99",
        estado: "Activo",
      } as any);
      vi.mocked(prisma.user.count).mockResolvedValue(10);
      (vi.mocked(prisma.user.create) as any).mockImplementation(async (args: any) => ({
        id: "u-iu-1",
        ...args.data,
      }));

      const fd = new FormData();
      fd.append("name", "Laura Torres");
      fd.append("email", "laura@gmail.com");
      fd.append("password", "ClaveSegura2026!");
      fd.append("codigoInvitacion", "IU-SUR99");

      const res = await registerUser(fd);
      expect(res.success).toBe(true);
      expect(res.data?.institucionId).toBe("inst-iu-sur");
    });

    it("rejects registration if an invalid codigoInvitacion is supplied", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.institucion.findFirst).mockResolvedValueOnce(null);

      const fd = new FormData();
      fd.append("name", "Laura Torres");
      fd.append("email", "laura@gmail.com");
      fd.append("password", "ClaveSegura2026!");
      fd.append("codigoInvitacion", "INVALID-CODE");

      const res = await registerUser(fd);
      expect(res.success).toBe(false);
      expect(res.error).toContain("invitación");
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it("binds registrant automatically by institutional email domain (dominioCorreo)", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.institucion.findFirst).mockResolvedValueOnce({
        id: "inst-ies-norte",
        nombre: "Universidad del Norte",
        dominioCorreo: "unorte.edu.co",
        estado: "Activo",
      } as any);
      vi.mocked(prisma.user.count).mockResolvedValue(3);
      (vi.mocked(prisma.user.create) as any).mockImplementation(async (args: any) => ({
        id: "u-ies-1",
        ...args.data,
      }));

      const fd = new FormData();
      fd.append("name", "Andrés Ruiz");
      fd.append("email", "ANDRES.RUIZ@UNORTE.EDU.CO");
      fd.append("password", "ClaveSegura2026!");

      const res = await registerUser(fd);
      expect(res.success).toBe(true);
      expect(res.data?.email).toBe("andres.ruiz@unorte.edu.co");
      expect(res.data?.institucionId).toBe("inst-ies-norte");
    });
  });

  describe("User Lifecycle: Password Change & Account Suspension", () => {
    it("verifies current password and clears debeCambiarPassword on changePassword", async () => {
      const oldHash = await bcrypt.hash("TempPass123!", 10);
      vi.mocked(getServerSession).mockResolvedValue({ user: { id: "u-1", role: "Docente" } } as any);
      vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "u-1", password: oldHash } as any);
      vi.mocked(prisma.user.update).mockResolvedValue({ id: "u-1" } as any);

      const badRes = await changePassword({ currentPassword: "WrongPassword!", newPassword: "NewPassword456!" });
      expect(badRes.success).toBe(false);

      const okRes = await changePassword({ currentPassword: "TempPass123!", newPassword: "NewPassword456!" });
      expect(okRes.success).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "u-1" },
          data: expect.objectContaining({ debeCambiarPassword: false }),
        })
      );
    });

    it("prevents admin from suspending themselves or cross-tenant users", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "admin-a", role: "Administrador General", institucionId: "ies-a" },
      } as any);
      vi.mocked(getActiveInstitucionId).mockResolvedValue("ies-a");

      const selfRes = await toggleUserActive("admin-a", false);
      expect(selfRes.success).toBe(false);

      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: "user-b",
        institucionId: "iu-b",
        role: "Docente",
      } as any);
      const crossRes = await toggleUserActive("user-b", false);
      expect(crossRes.success).toBe(false);
    });
  });

  describe("S3/MinIO Tenant Isolation & Upload Validation (src/lib/s3.ts)", () => {
    it("enforces tenant key prefixing and neutralizes path traversal", () => {
      const key = buildTenantS3Key("inst_ies_a", "evidencias", "../../etc/passwd.pdf");
      expect(key.startsWith("tenants/inst_ies_a/evidencias/")).toBe(true);
      expect(key).not.toContain("..");
      expect(key.endsWith("passwd.pdf")).toBe(true);
    });

    it("rejects executable MIME types and oversized buffers", () => {
      expect(validateUploadFile("hello", "application/x-msdownload").valid).toBe(false);
      expect(validateUploadFile("hello", "text/html").valid).toBe(false);
      expect(validateUploadFile("ok pdf", "application/pdf").valid).toBe(true);
      expect(validateUploadFile("", "application/pdf").valid).toBe(false);
    });
  });

  describe("Decreto 1330 RAPs & Curriculum Taxation Matrix (src/app/actions/raps.ts)", () => {
    it("generates automatic Decreto 1330 coverage alerts for uncovered or non-advanced RAPs", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "dir-1", role: "Director de Programa", institucionId: "ies-a" },
      } as any);
      vi.mocked(getActiveInstitucionId).mockResolvedValue("ies-a");

      vi.mocked(prisma.programaEducativo.findMany).mockResolvedValue([
        { id: "p-1", nombre: "Ing. Software", nivel: "Pregrado", codigoSnies: "10234" },
      ] as any);
      vi.mocked(prisma.resultadoAprendizaje.findMany).mockResolvedValue([
        { id: "rap-1", codigo: "RAP-01", descripcion: "Sin asignaturas", categoria: "Específico", nivelEsperado: "Avanzado" },
        { id: "rap-2", codigo: "RAP-02", descripcion: "Solo introductorio", categoria: "Específico", nivelEsperado: "Avanzado" },
      ] as any);
      vi.mocked(prisma.asignatura.findMany).mockResolvedValue([
        { id: "asig-1", codigo: "IS101", nombre: "Intro", semestreNivel: 1, programaIds: "p-1" },
      ] as any);
      vi.mocked(prisma.matrizTributacionRAP.findMany).mockResolvedValue([
        { id: "t-1", rapId: "rap-2", asignaturaId: "asig-1", nivelAporte: "Introductorio" },
      ] as any);

      const data = await getRapsMatrixData("p-1");
      expect(data.alertas).toHaveLength(2);
      expect(data.alertas[0].tipo).toBe("error");
      expect(data.alertas[1].tipo).toBe("warning");
    });

    it("rejects creating RAPs or tributaciones on cross-tenant programs/subjects", async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: { id: "admin-a", role: "Administrador General", institucionId: "ies-a" },
      } as any);
      vi.mocked(getActiveInstitucionId).mockResolvedValue("ies-a");
      vi.mocked(prisma.programaEducativo.findFirst).mockResolvedValue(null);

      const res = await createRap({
        programaId: "prog-from-iu-b",
        codigo: "RAP-99",
        descripcion: "Intento cross-tenant",
      });
      expect(res.success).toBe(false);

      vi.mocked(prisma.resultadoAprendizaje.findFirst).mockResolvedValue(null);
      vi.mocked(prisma.asignatura.findFirst).mockResolvedValue({ id: "a1" } as any);
      const res2 = await upsertTributacionRap({ rapId: "rap-b", asignaturaId: "a1", nivelAporte: "Medio" });
      expect(res2.success).toBe(false);
    });
  });

  describe("Horarios CSP requisitosAula & prioridad + SNIES Pre-export Validation", () => {
    it("matches Laboratory spaces when requisitosAula requires Laboratorio and applies prioridad='aulas'", () => {
      const vars = construirVariables([
        {
          id: "a-lab",
          codigo: "QUI201",
          nombre: "Química Orgánica",
          creditos: 2,
          semestreNivel: 2,
          intensidadHorariaTeoricaSemanal: 0,
          intensidadHorariaPracticaSemanal: 0,
          intensidadHorariaLaboratorioSemanal: 2,
          estimadoEstudiantesPorGrupo: 25,
          numeroGrupos: 1,
          requisitosAula: "Laboratorio de Química",
          prerrequisitos: null,
          correquisitos: null,
          bloquesHorariosPreferidos: null,
          bloquesHorariosNoDisponibles: null,
          programaIds: "p1",
        },
      ]);

      const docentes: DocenteDisponibilidad[] = [
        {
          docenteId: "doc-1",
          nombre: "Prof. Química",
          asignaturasCalificado: ["QUI201"],
          disponibilidad: [{ diaSemana: "Lunes", horaInicio: "07:00", horaFin: "11:00", tipo: "Disponible" }],
        },
      ];

      const espacios: EspacioDisponibilidad[] = [
        {
          espacioId: "salon-normal",
          nombre: "Salón 101",
          tipo: "Aula",
          capacidad: 30,
          disponibilidad: [{ diaSemana: "Lunes", horaInicio: "07:00", horaFin: "11:00", tipo: "Disponible" }],
        },
        {
          espacioId: "lab-grande",
          nombre: "Lab Grande",
          tipo: "Laboratorio",
          capacidad: 60,
          disponibilidad: [{ diaSemana: "Lunes", horaInicio: "07:00", horaFin: "11:00", tipo: "Disponible" }],
        },
        {
          espacioId: "lab-exacto",
          nombre: "Lab Exacto",
          tipo: "Laboratorio",
          capacidad: 28,
          disponibilidad: [{ diaSemana: "Lunes", horaInicio: "07:00", horaFin: "11:00", tipo: "Disponible" }],
        },
      ];

      const dominios = construirDominios(vars, docentes, espacios, [], "aulas");
      const vals = dominios.get(vars[0].id)!.valores;

      expect(vals.every((v) => v.aulaId !== "salon-normal")).toBe(true);
      // Con prioridad="aulas", lab-exacto (cap 28 para 25 est) debe puntuar más alto que lab-grande (cap 60)
      expect(vals[0].aulaId).toBe("lab-exacto");
    });

    it("validates SNIES XML payloads before export", () => {
      const ok = validateSniesXmlPayload(
        { tipo: "Docentes", periodo: "2026-1", codigoIes: "1101", fechaCreacion: new Date("2026-08-01") },
        [{ nombre: "Ana" }]
      );
      expect(ok.valid).toBe(true);
      expect(ok.errors).toHaveLength(0);
      expect(ok.warnings).toHaveLength(0);

      const bad = validateSniesXmlPayload({ tipo: "", periodo: "2026Q1", fechaCreacion: "not-a-date" }, []);
      expect(bad.valid).toBe(false);
      expect(bad.errors.length).toBeGreaterThanOrEqual(2);
      expect(bad.warnings.length).toBeGreaterThanOrEqual(2);
    });
  });
});
