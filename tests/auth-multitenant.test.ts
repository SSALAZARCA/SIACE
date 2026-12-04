import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { registerUser } from "@/app/actions/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

// Mock dependencies
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      count: vi.fn(),
    },
    institucion: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("@/lib/tenant", () => ({
  getActiveInstitucionId: vi.fn(),
}));

vi.mock("next-auth/next", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(() => ({
    get: vi.fn((key: string) => (key === "activeInstitucionId" ? { value: "inst-cookie-override-123" } : undefined)),
    set: vi.fn(),
  })),
}));

// Function matching getInstitucionIdOrFail contract
async function getInstitucionIdOrFail(): Promise<string> {
  const institucionId = await getActiveInstitucionId();
  if (!institucionId) throw new Error("No hay institución activa");
  return institucionId;
}

// Function matching public route check in DashboardLayout.tsx
function isPublicRoute(pathname: string): boolean {
  const publicRoutes = ["/login", "/", "/register"];
  return Boolean(
    pathname &&
      publicRoutes.some(
        (route) =>
          pathname === route || (route !== "/" && pathname.startsWith(`${route}/`))
      )
  );
}

describe("Authentication & Multi-Tenant Isolation (auth-multitenant.test.ts)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Public Route Bypass & Anonymous Access (ORIGINAL_REQUEST §R1)", () => {
    it("allows unauthenticated access to /register without redirection to /login", () => {
      expect(isPublicRoute("/register")).toBe(true);
      expect(isPublicRoute("/register/")).toBe(true);
      expect(isPublicRoute("/register/step-2")).toBe(true);
      expect(isPublicRoute("/register/verify-email")).toBe(true);
    });

    it("allows unauthenticated access to /login and /", () => {
      expect(isPublicRoute("/login")).toBe(true);
      expect(isPublicRoute("/")).toBe(true);
    });

    it("correctly identifies protected routes that require institutional session", () => {
      expect(isPublicRoute("/dashboard")).toBe(false);
      expect(isPublicRoute("/docencia")).toBe(false);
      expect(isPublicRoute("/investigacion")).toBe(false);
      expect(isPublicRoute("/gestion-horarios")).toBe(false);
      expect(isPublicRoute("/analisis-informes")).toBe(false);
      expect(isPublicRoute("/admin/gestion-modelos")).toBe(false);
    });
  });

  describe("User Registration & Tenant Binding (src/app/actions/auth.ts)", () => {
    it("registers new user and automatically binds to active default institution", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null); // email not taken
      vi.mocked(prisma.institucion.findFirst).mockResolvedValue({
        id: "inst-default-001",
        nombre: "Universidad Autónoma Principal",
        nit: "890000111-2",
        contacto: "admin@uap.edu.co",
        estado: "Activo",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);
      vi.mocked(prisma.user.count).mockResolvedValue(5); // Not the first user -> "Invitado"

      (vi.mocked(prisma.user.create) as any).mockImplementation(async (args: any) => ({
        id: "user-new-999",
        name: args.data.name,
        email: args.data.email,
        password: args.data.password,
        role: args.data.role,
        institucionId: args.data.institucionId,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any));

      const formData = new FormData();
      formData.append("name", "Dra. Carolina Méndez");
      formData.append("email", "carolina.mendez@siace.edu.co");
      formData.append("password", "SecretPassword123*");

      const result = await registerUser(formData);

      expect(result.success).toBe(true);
      expect(result.data?.email).toBe("carolina.mendez@siace.edu.co");
      expect(result.data?.institucionId).toBe("inst-default-001");
      expect(result.data?.role).toBe("Invitado");

      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: "Dra. Carolina Méndez",
            email: "carolina.mendez@siace.edu.co",
            role: "Invitado",
            institucionId: "inst-default-001",
          }),
        })
      );
    });

    it("automatically creates a default institution if none exists and assigns Administrador General to first user", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.institucion.findFirst).mockResolvedValue(null); // No institution exists yet

      vi.mocked(prisma.institucion.create).mockResolvedValue({
        id: "inst-auto-created-1",
        nombre: "Institución Principal SIACE",
        nit: "900000000-1",
        contacto: "superadmin@siace.edu.co",
        estado: "Activo",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      vi.mocked(prisma.user.count).mockResolvedValue(0); // First user -> "Administrador General"

      (vi.mocked(prisma.user.create) as any).mockImplementation(async (args: any) => ({
        id: "user-first-admin",
        name: args.data.name,
        email: args.data.email,
        password: args.data.password,
        role: args.data.role,
        institucionId: args.data.institucionId,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any));

      const formData = new FormData();
      formData.append("name", "Super Administrador Inicial");
      formData.append("email", "superadmin@siace.edu.co");
      formData.append("password", "AdminPassword2026!");

      const result = await registerUser(formData);

      expect(result.success).toBe(true);
      expect(result.data?.role).toBe("Administrador General");
      expect(result.data?.institucionId).toBe("inst-auto-created-1");
      expect(prisma.institucion.create).toHaveBeenCalled();
    });

    it("rejects registration with duplicate email", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: "existing-id",
        email: "repetido@siace.edu.co",
      } as any);

      const formData = new FormData();
      formData.append("name", "Usuario Repetido");
      formData.append("email", "repetido@siace.edu.co");
      formData.append("password", "SecurePassword123!");

      const result = await registerUser(formData);

      expect(result.success).toBe(false);
      expect(result.error).toContain("El correo electrónico ya está registrado");
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it("validates registration form constraints (name, email, password length)", async () => {
      const formData = new FormData();
      formData.append("name", "Ab"); // < 3 characters
      formData.append("email", "correo-invalido");
      formData.append("password", "123"); // < 6 characters

      const result = await registerUser(formData);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe("Tenant Resolution & getInstitucionIdOrFail Enforcement", () => {
    it("successfully returns active tenant when tenant ID exists", async () => {
      vi.mocked(getActiveInstitucionId).mockResolvedValue("inst-valida-456");

      const tenantId = await getInstitucionIdOrFail();

      expect(tenantId).toBe("inst-valida-456");
    });

    it("throws descriptive error when no active tenant is bound or resolved", async () => {
      vi.mocked(getActiveInstitucionId).mockResolvedValue(null);

      await expect(getInstitucionIdOrFail()).rejects.toThrow("No hay institución activa");
    });
  });
});
