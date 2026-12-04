"use server";

import { getServerSession } from "next-auth/next";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const UpdatePerfilSchema = z.object({
  nombre: z.string().trim().max(120).optional(),
  apellido: z.string().trim().max(120).optional(),
  descripcion: z.string().trim().max(2000).optional(),
  asignaturasCalificadoCsv: z.string().trim().max(2000).optional(),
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
