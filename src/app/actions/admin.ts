"use server";

import crypto from "crypto";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ASSIGNABLE_INSTITUTIONAL_ROLES } from "@/lib/rbac";
import { getCachedData, invalidateCache } from "@/lib/redis";
import { getActiveInstitucionId } from "@/lib/tenant";

function generateRandomPassword(): string {
  return crypto.randomBytes(12).toString("base64url");
}

async function checkAdmin(allowDirector: boolean = false) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");

  const role = session.user.role;
  const isGlobalAdmin = role === "Administrador General" || role === "SuperAdmin";
  const isDirector = role === "Director de Programa";

  if (!isGlobalAdmin && (!allowDirector || !isDirector)) {
    throw new Error("No autorizado");
  }

  const institucionId = await getActiveInstitucionId();
  if (!institucionId) {
    throw new Error("Institución no definida o seleccionada");
  }
  return {
    user: session.user,
    institucionId,
    isDirector,
    programaId: session.user.programaId,
    unidadId: session.user.unidadId,
  };
}

// --- UNIDADES ORGANIZACIONALES ---
const UnidadSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es requerido"),
  tipo: z.string().trim().min(1, "El tipo es requerido"),
  descripcion: z.string().optional(),
  mision: z.string().optional(),
  vision: z.string().optional(),
  naturalezaJuridica: z.string().optional(),
  tipologia: z.string().optional(),
  encargadoEmail: z.string().trim().email("Correo inválido").optional().or(z.literal("")),
  encargadoPassword: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").optional().or(z.literal("")),
});

export async function createUnidad(formData: FormData) {
  try {
    const { user, institucionId } = await checkAdmin();
    const data = Object.fromEntries(formData.entries());
    const validatedData = UnidadSchema.parse(data);

    const { encargadoEmail, encargadoPassword, ...unidadData } = validatedData;

    const unidad = await prisma.$transaction(async (tx) => {
      const created = await tx.unidadOrganizacional.create({
        data: {
          ...unidadData,
          institucionId,
        },
      });

      if (encargadoEmail && encargadoPassword) {
        const normalizedEmail = encargadoEmail.toLowerCase();
        const existingUser = await tx.user.findUnique({ where: { email: normalizedEmail } });
        if (existingUser) {
          throw new Error("El correo del encargado ya está registrado.");
        }
        const hashedPassword = await bcrypt.hash(encargadoPassword, 10);
        await tx.user.create({
          data: {
            name: "Encargado de " + unidadData.nombre,
            email: normalizedEmail,
            password: hashedPassword,
            role: "Encargado de Unidad",
            institucionId,
            unidadId: created.id,
          },
        });
      }

      return created;
    });

    await logAudit(user.id, "CREATE", "UnidadOrganizacional", `Created unidad: ${unidad.id}`);
    await invalidateCache(`unidades_list_${institucionId}_all`);

    revalidatePath("/admin/gestion-unidades");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error creating unidad:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear la unidad organizacional.";
    return { success: false, error: message };
  }
}

export async function getUnidades() {
  try {
    const { institucionId, isDirector, unidadId } = await checkAdmin(true);
    const scopeKey = isDirector && unidadId ? `unit_${unidadId}` : "all";
    const fetchFn = async () => {
      const whereClause: Record<string, unknown> = { institucionId };
      if (isDirector && unidadId) {
        whereClause.id = unidadId;
      }
      return await prisma.unidadOrganizacional.findMany({
        where: whereClause,
        orderBy: { nombre: "asc" },
      });
    };

    if (isDirector) {
      return await fetchFn();
    }
    return await getCachedData(`unidades_list_${institucionId}_${scopeKey}`, fetchFn);
  } catch (error) {
    console.error("Error fetching unidades:", error);
    return [];
  }
}

export async function deleteUnidad(id: string) {
  try {
    const { user, institucionId } = await checkAdmin();
    const target = await prisma.unidadOrganizacional.findUnique({ where: { id } });
    if (!target || target.institucionId !== institucionId) throw new Error("No encontrado");

    await prisma.unidadOrganizacional.delete({ where: { id } });
    await logAudit(user.id, "DELETE", "UnidadOrganizacional", `Deleted unidad: ${id}`);
    await invalidateCache(`unidades_list_${institucionId}_all`);
    revalidatePath("/admin/gestion-unidades");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting unidad:", error);
    const message = error instanceof Error ? error.message : "Error al eliminar la unidad.";
    return { success: false, error: message };
  }
}

// --- PROGRAMAS EDUCATIVOS ---
const ProgramaSchema = z.object({
  codigoSnies: z.string().optional(),
  nombre: z.string().trim().min(1, "El nombre es requerido"),
  nivel: z.string().trim().min(1, "El nivel es requerido"),
  unidadId: z.string().min(1, "La unidad organizacional es requerida"),
  descripcion: z.string().optional(),
  perfilEgreso: z.string().optional(),
  justificacion: z.string().optional(),
  normatividad: z.string().optional(),
  estatus: z.string().optional(),
});

export async function createPrograma(formData: FormData) {
  try {
    const { user, institucionId } = await checkAdmin();
    const data = Object.fromEntries(formData.entries());
    const validatedData = ProgramaSchema.parse(data);

    const unidad = await prisma.unidadOrganizacional.findUnique({ where: { id: validatedData.unidadId } });
    if (!unidad || unidad.institucionId !== institucionId) {
      throw new Error("Unidad organizacional inválida");
    }

    const programa = await prisma.programaEducativo.create({
      data: {
        ...validatedData,
        institucionId,
      },
    });

    await logAudit(user.id, "CREATE", "ProgramaEducativo", `Created programa: ${programa.id}`);
    await invalidateCache(`programas_list_${institucionId}_all`);

    revalidatePath("/admin/gestion-programas");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error creating programa:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear el programa educativo.";
    return { success: false, error: message };
  }
}

export async function getProgramas() {
  try {
    const { institucionId, isDirector, programaId } = await checkAdmin(true);
    const fetchFn = async () => {
      const whereClause: Record<string, unknown> = {
        unidad: {
          institucionId,
        },
      };
      if (isDirector && programaId) {
        whereClause.id = programaId;
      }
      return await prisma.programaEducativo.findMany({
        where: whereClause,
        include: { unidad: true },
        orderBy: { nombre: "asc" },
      });
    };

    if (isDirector) {
      return await fetchFn();
    }
    return await getCachedData(`programas_list_${institucionId}_all`, fetchFn);
  } catch (error) {
    console.error("Error fetching programas:", error);
    return [];
  }
}

export async function deletePrograma(id: string) {
  try {
    const { user, institucionId } = await checkAdmin();

    const target = await prisma.programaEducativo.findUnique({ where: { id }, include: { unidad: true } });
    if (!target || target.unidad?.institucionId !== institucionId) throw new Error("No encontrado");

    await prisma.programaEducativo.delete({ where: { id } });
    await logAudit(user.id, "DELETE", "ProgramaEducativo", `Deleted programa: ${id}`);
    await invalidateCache(`programas_list_${institucionId}_all`);
    revalidatePath("/admin/gestion-programas");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting programa:", error);
    const message = error instanceof Error ? error.message : "Error al eliminar el programa.";
    return { success: false, error: message };
  }
}

// --- USUARIOS ---
const AssignableRoleSchema = z.enum(ASSIGNABLE_INSTITUTIONAL_ROLES);

const UserCreateSchema = z.object({
  name: z.string().trim().min(1, "El nombre es requerido"),
  email: z.string().trim().email("Email inválido"),
  role: AssignableRoleSchema,
  unidadId: z.string().optional(),
  programaId: z.string().optional(),
  tipoDedicacion: z.string().optional(),
});

export async function createUser(formData: FormData) {
  try {
    const {
      user: currentUser,
      institucionId,
      isDirector,
      programaId: directorProgramaId,
      unidadId: directorUnidadId,
    } = await checkAdmin(true);
    const data = Object.fromEntries(formData.entries());
    const validatedData = UserCreateSchema.parse(data);
    const normalizedEmail = validatedData.email.toLowerCase();

    if (isDirector) {
      if (validatedData.role !== "Docente" && validatedData.role !== "Personal Administrativo") {
        throw new Error("Un Director solo puede crear usuarios con rol Docente o Personal Administrativo.");
      }
      validatedData.programaId = directorProgramaId || undefined;
      validatedData.unidadId = directorUnidadId || undefined;
    }

    // Validar que unidadId y programaId pertenezcan a la institución activa
    if (validatedData.unidadId) {
      const unidad = await prisma.unidadOrganizacional.findFirst({
        where: { id: validatedData.unidadId, institucionId },
        select: { id: true },
      });
      if (!unidad) throw new Error("Unidad organizacional fuera de la institución.");
    }
    if (validatedData.programaId) {
      const prog = await prisma.programaEducativo.findFirst({
        where: { id: validatedData.programaId, unidad: { institucionId } },
        select: { id: true },
      });
      if (!prog) throw new Error("Programa educativo fuera de la institución.");
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) throw new Error("El correo ya está registrado.");

    const tempPassword = generateRandomPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const newUser = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name: validatedData.name,
          email: normalizedEmail,
          password: hashedPassword,
          role: validatedData.role,
          debeCambiarPassword: true,
          institucionId,
          unidadId: validatedData.unidadId || null,
          programaId: validatedData.programaId || null,
        },
        select: { id: true, name: true, email: true, role: true },
      });

      if (validatedData.role === "Docente") {
        await tx.docente.create({
          data: {
            nombre: validatedData.name,
            identificacion: normalizedEmail,
            tipoContrato: validatedData.tipoDedicacion || "Tiempo Completo",
            unidadId: validatedData.unidadId || null,
            institucionId,
          },
        });
      }

      return createdUser;
    });

    await logAudit(currentUser.id, "CREATE", "User", `Created user ${newUser.id} with role ${validatedData.role}`);
    revalidatePath("/admin/gestion-usuarios");
    return { success: true, temporaryPassword: tempPassword };
  } catch (error: unknown) {
    console.error("Error creating user:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear el usuario.";
    return { success: false, error: message };
  }
}

export async function getUsers() {
  try {
    const { institucionId, isDirector, programaId } = await checkAdmin(true);

    const whereClause: Record<string, unknown> = {
      institucionId,
      role: { not: "SuperAdmin" },
    };

    if (isDirector) {
      whereClause.programaId = programaId;
    }

    // Nunca exponer el hash `password` hacia el cliente
    return await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        activo: true,
        debeCambiarPassword: true,
        nombre: true,
        apellido: true,
        institucionId: true,
        unidadId: true,
        programaId: true,
        unidad: true,
        programa: true,
      },
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
}

export async function toggleUserActive(userId: string, activo: boolean) {
  try {
    const { user: currentUser, institucionId } = await checkAdmin(false);
    if (userId === currentUser.id) {
      throw new Error("No puedes suspender tu propia cuenta.");
    }

    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target || target.institucionId !== institucionId || target.role === "SuperAdmin") {
      throw new Error("Acción denegada");
    }

    await prisma.user.update({
      where: { id: target.id },
      data: { activo },
    });

    await logAudit(currentUser.id, "UPDATE", "UserStatus", `Set user ${userId} activo=${activo}`);
    revalidatePath("/admin/gestion-usuarios");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error toggling user status:", error);
    const message = error instanceof Error ? error.message : "Error al actualizar estado del usuario.";
    return { success: false, error: message };
  }
}

export async function updateUserRole(userId: string, role: string, unidadId?: string, programaId?: string) {
  try {
    const { user: currentUser, institucionId, isDirector, programaId: directorProgramaId } = await checkAdmin(true);

    // Prohibir asignar roles no permitidos (incluido SuperAdmin)
    const validatedRole = AssignableRoleSchema.parse(role);

    if (isDirector) {
      if (validatedRole !== "Docente") throw new Error("Un Director solo puede asignar el rol de Docente.");
      if (programaId && programaId !== directorProgramaId) throw new Error("No puedes asignar a otro programa.");
    }

    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target || target.institucionId !== institucionId || target.role === "SuperAdmin") {
      throw new Error("Acción denegada");
    }

    if (isDirector && target.programaId && target.programaId !== directorProgramaId) {
      throw new Error("Acción denegada");
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        role: validatedRole,
        unidadId: isDirector ? currentUser.unidadId : unidadId || null,
        programaId: isDirector ? currentUser.programaId : programaId || null,
      },
    });
    await logAudit(currentUser.id, "UPDATE", "UserRole", `Updated user ${userId} to role ${validatedRole}`);
    revalidatePath("/admin/gestion-usuarios");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error updating user role:", error);
    const message = error instanceof z.ZodError
      ? "Rol no permitido"
      : error instanceof Error
        ? error.message
        : "Error al actualizar el usuario.";
    return { success: false, error: message };
  }
}

export async function deleteUser(id: string) {
  try {
    const { user: currentUser, institucionId, isDirector, programaId: directorProgramaId } = await checkAdmin(true);

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target || target.institucionId !== institucionId || target.role === "SuperAdmin") {
      throw new Error("Acción denegada");
    }

    if (isDirector && target.programaId !== directorProgramaId) throw new Error("Acción denegada");

    await prisma.user.delete({ where: { id } });
    await logAudit(currentUser.id, "DELETE", "User", `Deleted user: ${id}`);
    revalidatePath("/admin/gestion-usuarios");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting user:", error);
    const message = error instanceof Error ? error.message : "Error al eliminar el usuario.";
    return { success: false, error: message };
  }
}

// --- GESTIÓN ACADÉMICA (PERSONAL ADMINISTRATIVO) ---

export async function checkPersonalAdmin() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");

  const role = session.user.role;
  const isPersonalAdmin = role === "Personal Administrativo";
  const isDirector = role === "Director de Programa";
  const isGlobalAdmin = role === "Administrador General" || role === "SuperAdmin";

  if (!isGlobalAdmin && !isDirector && !isPersonalAdmin) {
    throw new Error("No autorizado");
  }

  const institucionId = await getActiveInstitucionId();
  if (!institucionId) {
    throw new Error("Institución no definida o seleccionada");
  }
  return {
    user: session.user,
    institucionId,
    isPersonalAdmin,
    isDirector,
    programaId: session.user.programaId,
    unidadId: session.user.unidadId,
  };
}

export async function createEstudianteUser(formData: FormData) {
  try {
    const { user: currentUser, institucionId, programaId, unidadId } = await checkPersonalAdmin();
    const data = Object.fromEntries(formData.entries());

    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim().toLowerCase();
    const cohorteId = String(data.cohorteId || "").trim();
    const identificacion = String(data.identificacion || "").trim();

    if (!name || !email || !identificacion) throw new Error("Faltan datos requeridos.");

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("El correo ya está registrado.");

    const tempPassword = generateRandomPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const newUser = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: "Estudiante",
          institucionId,
          unidadId: unidadId || null,
          programaId: programaId || null,
        },
        select: { id: true },
      });

      await tx.estudiante.create({
        data: {
          nombre: name,
          email,
          identificacion,
          cohorteId: cohorteId || null,
          programaId: programaId || null,
          institucionId,
        },
      });

      return createdUser;
    });

    await logAudit(currentUser.id, "CREATE", "Estudiante", `Created estudiante user ${newUser.id}`);
    revalidatePath("/gestion-academica");
    return { success: true, temporaryPassword: tempPassword };
  } catch (error: unknown) {
    console.error("Error creating estudiante:", error);
    const message = error instanceof Error ? error.message : "Error al crear el estudiante.";
    return { success: false, error: message };
  }
}

export async function getEstudiantes() {
  try {
    const { institucionId, programaId } = await checkPersonalAdmin();

    return await prisma.estudiante.findMany({
      where: programaId ? { programaId, institucionId } : { institucionId },
      include: { cohorte: true },
      orderBy: { nombre: "asc" },
    });
  } catch (error) {
    console.error("Error fetching estudiantes:", error);
    return [];
  }
}

export async function getCohortes() {
  try {
    const { institucionId, programaId } = await checkPersonalAdmin();

    return await prisma.cohorte.findMany({
      where: programaId ? { programaId } : { programa: { unidad: { institucionId } } },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error fetching cohortes:", error);
    return [];
  }
}

export async function createCohorte(nombre: string) {
  try {
    const { user: currentUser, institucionId, programaId } = await checkPersonalAdmin();
    if (!programaId) throw new Error("Debe estar asociado a un programa educativo para crear cohortes.");

    const cohorte = await prisma.cohorte.create({
      data: {
        nombre: nombre.trim(),
        programaId,
        institucionId,
      },
    });

    await logAudit(currentUser.id, "CREATE", "Cohorte", `Created cohorte ${cohorte.id}`);
    revalidatePath("/gestion-academica");
    return { success: true, data: cohorte };
  } catch (error: unknown) {
    console.error("Error creating cohorte:", error);
    const message = error instanceof Error ? error.message : "Error al crear cohorte.";
    return { success: false, error: message };
  }
}

export async function getAulasByPrograma() {
  try {
    const { institucionId, programaId } = await checkPersonalAdmin();

    return await prisma.aula.findMany({
      where: programaId ? { programaId, institucionId } : { institucionId },
      include: { cohorte: true },
      orderBy: { nombre: "asc" },
    });
  } catch (error) {
    console.error("Error fetching aulas:", error);
    return [];
  }
}

export async function createAulaForCohorte(nombre: string, capacidad: number, tipo: string, cohorteId: string) {
  try {
    const { user: currentUser, institucionId, programaId } = await checkPersonalAdmin();
    if (!programaId) throw new Error("Debe estar asociado a un programa educativo.");

    const aula = await prisma.aula.create({
      data: {
        nombre: nombre.trim(),
        capacidad,
        tipo,
        programaId,
        cohorteId,
        institucionId,
      },
    });

    await logAudit(currentUser.id, "CREATE", "Aula", `Created aula ${aula.id}`);
    revalidatePath("/gestion-academica");
    return { success: true, data: aula };
  } catch (error: unknown) {
    console.error("Error creating aula:", error);
    const message = error instanceof Error ? error.message : "Error al crear aula.";
    return { success: false, error: message };
  }
}
