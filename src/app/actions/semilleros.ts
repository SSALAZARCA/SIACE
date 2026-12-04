"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth/next";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getSessionContext() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.unidadId || !session.user.institucionId) {
    throw new Error("No autorizado o sin unidad/institución asignada");
  }
  return session.user;
}

// --- MIEMBROS ---

const CreateMemberSchema = z.object({
  name: z.string().trim().min(2, "Nombre muy corto"),
  email: z.string().trim().email("Correo inválido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  role: z.enum(["Investigador Principal", "Co-investigador", "Estudiante de Semillero", "Docente Asesor"]),
});

export async function createSemilleroMember(formData: FormData) {
  try {
    const user = await getSessionContext();
    const data = Object.fromEntries(formData.entries());
    const validatedData = CreateMemberSchema.parse(data);
    const normalizedEmail = validatedData.email.toLowerCase();

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    await prisma.user.create({
      data: {
        name: validatedData.name,
        email: normalizedEmail,
        password: hashedPassword,
        role: validatedData.role,
        institucionId: user.institucionId,
        unidadId: user.unidadId,
      },
    });

    revalidatePath("/institucional/investigacion");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear miembro";
    return { success: false, error: message };
  }
}

export async function deleteSemilleroMember(id: string) {
  try {
    const user = await getSessionContext();
    const target = await prisma.user.findFirst({
      where: {
        id,
        unidadId: user.unidadId,
        institucionId: user.institucionId,
        role: { notIn: ["SuperAdmin", "Administrador General"] },
      },
    });
    if (!target) {
      return { success: false, error: "Miembro no encontrado o no autorizado" };
    }
    await prisma.user.delete({ where: { id: target.id } });
    revalidatePath("/institucional/investigacion");
    return { success: true };
  } catch {
    return { success: false, error: "Error al eliminar miembro" };
  }
}

// --- PROYECTOS ---

const ProyectoSchema = z.object({
  nombre: z.string().trim().min(1, "Requerido"),
  investigadorPrincipal: z.string().trim().min(1, "Requerido"),
  presupuesto: z.string().optional().transform((val) => (val ? parseFloat(val) : null)),
  estado: z.string().default("En Propuesta"),
});

export async function createSemilleroProyecto(formData: FormData) {
  try {
    const user = await getSessionContext();
    const data = Object.fromEntries(formData.entries());
    const validatedData = ProyectoSchema.parse(data);

    await prisma.proyectoInvestigacion.create({
      data: {
        ...validatedData,
        unidadId: user.unidadId,
        institucionId: user.institucionId,
      },
    });

    revalidatePath("/institucional/investigacion");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error al crear proyecto";
    return { success: false, error: message };
  }
}

export async function deleteSemilleroProyecto(id: string) {
  try {
    const user = await getSessionContext();
    const existing = await prisma.proyectoInvestigacion.findFirst({
      where: { id, unidadId: user.unidadId, institucionId: user.institucionId },
    });
    if (!existing) return { success: false, error: "Proyecto no encontrado" };
    await prisma.proyectoInvestigacion.delete({ where: { id: existing.id } });
    revalidatePath("/institucional/investigacion");
    return { success: true };
  } catch {
    return { success: false, error: "Error al eliminar proyecto" };
  }
}

// --- RECURSOS ---

const RecursoSchema = z.object({
  nombre: z.string().trim().min(1, "Requerido"),
  tipo: z.string().trim().min(1, "Requerido"),
  descripcion: z.string().optional(),
  cantidad: z.string().transform((val) => parseInt(val, 10)),
});

export async function createSemilleroRecurso(formData: FormData) {
  try {
    const user = await getSessionContext();
    const data = Object.fromEntries(formData.entries());
    const validatedData = RecursoSchema.parse(data);

    await prisma.recursoUnidad.create({
      data: {
        ...validatedData,
        unidadId: user.unidadId!,
        institucionId: user.institucionId,
      },
    });

    revalidatePath("/institucional/investigacion");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error al registrar recurso";
    return { success: false, error: message };
  }
}

export async function deleteSemilleroRecurso(id: string) {
  try {
    const user = await getSessionContext();
    const existing = await prisma.recursoUnidad.findFirst({
      where: { id, unidadId: user.unidadId!, institucionId: user.institucionId },
    });
    if (!existing) return { success: false, error: "Recurso no encontrado" };
    await prisma.recursoUnidad.delete({ where: { id: existing.id } });
    revalidatePath("/institucional/investigacion");
    return { success: true };
  } catch {
    return { success: false, error: "Error al eliminar recurso" };
  }
}
