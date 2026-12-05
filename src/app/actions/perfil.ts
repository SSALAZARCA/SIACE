"use server";

import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth/next";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const UpdatePerfilSchema = z.object({
  nombre: z.string().trim().max(120).optional(),
  apellido: z.string().trim().max(120).optional(),
  descripcion: z.string().trim().max(2000).optional(),
  asignaturasCalificadoCsv: z.string().trim().max(2000).optional(),
});

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es requerida"),
  newPassword: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres").max(128),
});

export async function getPerfil() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new Error("No autorizado");

    const user = await prisma.user.findUnique({
      where: { id: session.user.id as string },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        nombre: true,
        apellido: true,
        descripcion: true,
        asignaturasCalificadoCsv: true,
        debeCambiarPassword: true,
        unidadId: true,
        programaId: true,
        institucionId: true,
        unidad: { select: { id: true, nombre: true } },
        programa: { select: { id: true, nombre: true } },
      },
    });

    return user;
  } catch (error) {
    console.error("Error loading profile:", error);
    return null;
  }
}

export async function updatePerfil(data: {
  nombre?: string;
  apellido?: string;
  descripcion?: string;
  asignaturasCalificadoCsv?: string;
}) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new Error("No autorizado");

    // Validar y extraer únicamente los campos permitidos (previene mass assignment de role/institucionId)
    const validated = UpdatePerfilSchema.parse(data);

    await prisma.user.update({
      where: { id: session.user.id as string },
      data: {
        ...(validated.nombre !== undefined && { nombre: validated.nombre }),
        ...(validated.apellido !== undefined && { apellido: validated.apellido }),
        ...(validated.descripcion !== undefined && { descripcion: validated.descripcion }),
        ...(validated.asignaturasCalificadoCsv !== undefined && {
          asignaturasCalificadoCsv: validated.asignaturasCalificadoCsv,
        }),
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error updating profile:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "Error al actualizar perfil" };
  }
}

export async function changePassword(data: { currentPassword: string; newPassword: string }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, error: "No autorizado" };
    }

    const validated = ChangePasswordSchema.parse(data);
    if (validated.currentPassword === validated.newPassword) {
      return { success: false, error: "La nueva contraseña debe ser diferente a la actual." };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, password: true },
    });

    if (!user?.password) {
      return { success: false, error: "Usuario no encontrado" };
    }

    const valid = await bcrypt.compare(validated.currentPassword, user.password);
    if (!valid) {
      return { success: false, error: "La contraseña actual es incorrecta." };
    }

    const hashedPassword = await bcrypt.hash(validated.newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        debeCambiarPassword: false,
      },
    });

    await logAudit(user.id, "CHANGE_PASSWORD", "User", `User ${user.id} changed password`);
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    console.error("Error changing password:", error);
    return { success: false, error: "Error al cambiar la contraseña" };
  }
}
