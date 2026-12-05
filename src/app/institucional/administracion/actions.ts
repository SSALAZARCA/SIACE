"use server";

import crypto from "crypto";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireRole, UNIT_ASSIGNABLE_ROLES } from "@/lib/rbac";

const UNIT_ADMIN_ROLES = ["SuperAdmin", "Administrador General", "Director de Programa", "Encargado de Unidad"] as const;

const CrearUsuarioUnidadSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre es requerido"),
  email: z.string().trim().email("Correo electrónico inválido"),
  rol: z.enum(UNIT_ASSIGNABLE_ROLES),
});

const CrearProcesoSchema = z.object({
  titulo: z.string().trim().min(2, "El título es requerido").max(200),
  descripcion: z.string().trim().max(2000).optional(),
  prioridad: z.enum(["Baja", "Media", "Alta", "Crítica"]).default("Media"),
  tipo: z.string().trim().min(1).max(100),
  fechaLimite: z.coerce.date().optional(),
  responsableId: z.string().optional(),
});

const EstadoProcesoSchema = z.enum(["Pendiente", "En Progreso", "En Revisión", "Completado", "Cancelado"]);

export async function crearUsuarioUnidad(data: {
  nombre: string;
  email: string;
  rol: string;
}) {
  const session = await requireRole(UNIT_ADMIN_ROLES);

  if (!session.user.unidadId || !session.user.institucionId) {
    throw new Error("No tienes permisos para realizar esta acción. Debes pertenecer a una unidad e institución.");
  }

  const validated = CrearUsuarioUnidadSchema.parse(data);
  const normalizedEmail = validated.email.toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new Error("El correo electrónico ya está registrado en el sistema.");
  }

  const tempPassword = crypto.randomBytes(12).toString("base64url");
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  const newUser = await prisma.user.create({
    data: {
      name: validated.nombre,
      email: normalizedEmail,
      password: hashedPassword,
      role: validated.rol,
      unidadId: session.user.unidadId,
      institucionId: session.user.institucionId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      unidadId: true,
      institucionId: true,
    },
  });

  await logAudit(session.user.id, "CREATE", "UserUnidad", `Created unit user ${newUser.id} (${newUser.role})`);
  revalidatePath("/institucional/administracion");
  return { ...newUser, temporaryPassword: tempPassword };
}

export async function crearProceso(data: {
  titulo: string;
  descripcion?: string;
  prioridad: string;
  tipo: string;
  fechaLimite?: Date;
  responsableId?: string;
}) {
  const session = await requireRole(UNIT_ADMIN_ROLES);

  if (!session.user.unidadId) {
    throw new Error("No tienes permisos para crear procesos.");
  }

  const validated = CrearProcesoSchema.parse(data);

  const proceso = await prisma.procesoAdministrativo.create({
    data: {
      titulo: validated.titulo,
      descripcion: validated.descripcion,
      prioridad: validated.prioridad,
      tipo: validated.tipo,
      fechaLimite: validated.fechaLimite,
      responsableId: validated.responsableId,
      unidadId: session.user.unidadId,
      institucionId: session.user.institucionId || null,
      estado: "Pendiente",
    },
  });

  await logAudit(session.user.id, "CREATE", "ProcesoAdministrativo", `Created proceso ${proceso.id}`);
  revalidatePath("/institucional/administracion");
  return proceso;
}

export async function actualizarEstadoProceso(procesoId: string, nuevoEstado: string) {
  const session = await requireRole(UNIT_ADMIN_ROLES);

  if (!session.user.unidadId) {
    throw new Error("No tienes permisos para modificar procesos.");
  }

  const estadoValidado = EstadoProcesoSchema.parse(nuevoEstado);

  // Verificar que el proceso pertenezca a la unidad/institución del usuario (previene IDOR)
  const existing = await prisma.procesoAdministrativo.findFirst({
    where: {
      id: procesoId,
      unidadId: session.user.unidadId,
      ...(session.user.institucionId ? { institucionId: session.user.institucionId } : {}),
    },
  });

  if (!existing) {
    throw new Error("Proceso no encontrado o sin permisos para modificarlo.");
  }

  const proceso = await prisma.procesoAdministrativo.update({
    where: { id: existing.id },
    data: { estado: estadoValidado },
  });

  await logAudit(session.user.id, "UPDATE", "ProcesoAdministrativo", `Updated proceso ${procesoId} -> ${estadoValidado}`);
  revalidatePath("/institucional/administracion");
  return proceso;
}
