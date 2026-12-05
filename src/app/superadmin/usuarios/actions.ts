"use server";

import crypto from "crypto";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/rbac";

const CreateGlobalUserSchema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().trim().email("Correo electrónico inválido"),
  role: z.enum(["SuperAdmin", "SoporteTecnico", "Administrador General"]),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").optional().or(z.literal("")),
});

export async function createGlobalUser(data: { name: string; email: string; role: string; password?: string }) {
  try {
    const session = await requireSuperAdmin();
    const validated = CreateGlobalUserSchema.parse(data);
    const normalizedEmail = validated.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return { success: false, error: "El correo ya está registrado." };
    }

    const generatedPassword = !validated.password
      ? crypto.randomBytes(12).toString("base64url")
      : undefined;
    const rawPassword = validated.password || generatedPassword!;
    const hashedPassword = await bcrypt.hash(rawPassword, 12);

    const user = await prisma.user.create({
      data: {
        name: validated.name,
        email: normalizedEmail,
        password: hashedPassword,
        role: validated.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        institucionId: true,
      },
    });

    await logAudit(session.user.id, "CREATE", "GlobalUser", `Created global user ${user.id} (${user.role})`);
    revalidatePath("/superadmin/usuarios");
    revalidatePath("/superadmin");
    return { success: true, data: user, temporaryPassword: generatedPassword };
  } catch (error: unknown) {
    console.error("Error creating global user:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear usuario global";
    return { success: false, error: message };
  }
}

export async function deleteGlobalUser(id: string) {
  try {
    const session = await requireSuperAdmin();
    if (!id) throw new Error("ID inválido");
    if (id === session.user.id) {
      return { success: false, error: "No puedes eliminar tu propia cuenta activa." };
    }

    await prisma.user.delete({
      where: { id },
    });

    await logAudit(session.user.id, "DELETE", "GlobalUser", `Deleted global user ${id}`);
    revalidatePath("/superadmin/usuarios");
    revalidatePath("/superadmin");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting global user:", error);
    const message = error instanceof Error ? error.message : "Error al eliminar usuario global";
    return { success: false, error: message };
  }
}
