"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MANAGEMENT_ROLES, requireRole } from "@/lib/rbac";
import { getActiveInstitucionId } from "@/lib/tenant";

const CreateNotificacionSchema = z.object({
  userId: z.string().min(1, "Destinatario requerido"),
  asunto: z.string().trim().min(1, "Asunto requerido").max(200),
  mensaje: z.string().trim().min(1, "Mensaje requerido").max(2000),
  urlDestino: z
    .string()
    .trim()
    .refine((val) => val === "" || (val.startsWith("/") && !val.startsWith("//")), {
      message: "La URL de destino debe ser una ruta interna relativa",
    })
    .optional(),
});

export async function obtenerNotificaciones() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return [];
  }

  const notificaciones = await prisma.notificacion.findMany({
    where: { userId: session.user.id },
    orderBy: { fecha: "desc" },
  });

  return notificaciones;
}

export async function marcarNotificacionLeida(id: string) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    throw new Error("No autenticado");
  }

  const notificacion = await prisma.notificacion.findUnique({
    where: { id },
  });

  if (!notificacion || notificacion.userId !== session.user.id) {
    throw new Error("No tienes permiso");
  }

  await prisma.notificacion.update({
    where: { id },
    data: { leida: true },
  });

  revalidatePath("/comunicacion-notificaciones");
}

export async function crearNotificacion(data: {
  userId: string;
  asunto: string;
  mensaje: string;
  urlDestino?: string;
}) {
  const session = await requireRole(MANAGEMENT_ROLES);
  const validated = CreateNotificacionSchema.parse(data);

  // Verificar que el usuario destinatario pertenezca a la misma institución (salvo SuperAdmin)
  const targetUser = await prisma.user.findUnique({
    where: { id: validated.userId },
    select: { id: true, institucionId: true },
  });

  if (!targetUser) {
    throw new Error("Usuario destinatario no encontrado");
  }

  if (session.user.role !== "SuperAdmin") {
    const institucionId = await getActiveInstitucionId();
    if (!institucionId || targetUser.institucionId !== institucionId) {
      throw new Error("No tienes permiso para notificar usuarios de otra institución");
    }
  }

  await prisma.notificacion.create({
    data: {
      userId: validated.userId,
      asunto: validated.asunto,
      mensaje: validated.mensaje,
      urlDestino: validated.urlDestino || null,
      institucionId: targetUser.institucionId,
    },
  });

  revalidatePath("/comunicacion-notificaciones");
}
