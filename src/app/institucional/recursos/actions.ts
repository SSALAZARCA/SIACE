"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { getActiveInstitucionId } from "@/lib/tenant";

const RECURSO_ROLES = ["SuperAdmin", "Administrador General", "Encargado de Unidad"] as const;

const CrearRecursoSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es requerido").max(200),
  tipo: z.string().trim().min(1, "El tipo es requerido").max(100),
  descripcion: z.string().trim().max(1000).optional(),
  cantidad: z.number().int().min(0, "La cantidad no puede ser negativa"),
  estado: z.string().trim().min(1).max(50),
});

export async function crearRecurso(data: {
  nombre: string;
  tipo: string;
  descripcion?: string;
  cantidad: number;
  estado: string;
}) {
  const session = await requireRole(RECURSO_ROLES);

  if (!session.user.unidadId) {
    throw new Error("No tienes permisos para crear recursos. Debes pertenecer a una unidad.");
  }

  const validated = CrearRecursoSchema.parse(data);
  const institucionId = await getActiveInstitucionId();

  const recurso = await prisma.recursoUnidad.create({
    data: {
      nombre: validated.nombre,
      tipo: validated.tipo,
      descripcion: validated.descripcion,
      cantidad: validated.cantidad,
      estado: validated.estado,
      unidadId: session.user.unidadId,
      institucionId: institucionId || null,
    },
  });

  await logAudit(session.user.id, "CREATE", "RecursoUnidad", `Created recurso ${recurso.id}`);
  revalidatePath("/institucional/recursos");
  return recurso;
}

export async function actualizarEstadoRecurso(id: string, nuevoEstado: string) {
  const session = await requireRole(RECURSO_ROLES);
  const institucionId = await getActiveInstitucionId();

  if (!session.user.unidadId && session.user.role === "Encargado de Unidad") {
    throw new Error("No tienes permisos para actualizar recursos.");
  }

  const existing = await prisma.recursoUnidad.findFirst({
    where: {
      id,
      ...(session.user.role === "Encargado de Unidad" && session.user.unidadId
        ? { unidadId: session.user.unidadId }
        : {}),
      ...(institucionId ? { unidad: { institucionId } } : {}),
    },
  });

  if (!existing) {
    throw new Error("Recurso no encontrado o sin permisos.");
  }

  const recurso = await prisma.recursoUnidad.update({
    where: { id: existing.id },
    data: { estado: nuevoEstado.trim() },
  });

  await logAudit(session.user.id, "UPDATE", "RecursoUnidad", `Updated recurso ${id} -> ${nuevoEstado}`);
  revalidatePath("/institucional/recursos");
  return recurso;
}

export async function eliminarRecurso(id: string) {
  const session = await requireRole(RECURSO_ROLES);
  const institucionId = await getActiveInstitucionId();

  const existing = await prisma.recursoUnidad.findFirst({
    where: {
      id,
      ...(session.user.role === "Encargado de Unidad" && session.user.unidadId
        ? { unidadId: session.user.unidadId }
        : {}),
      ...(institucionId ? { unidad: { institucionId } } : {}),
    },
  });

  if (!existing) {
    throw new Error("Recurso no encontrado o sin permisos.");
  }

  await prisma.recursoUnidad.delete({
    where: { id: existing.id },
  });

  await logAudit(session.user.id, "DELETE", "RecursoUnidad", `Deleted recurso ${id}`);
  revalidatePath("/institucional/recursos");
}
