"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/rbac";

const CreateSuscripcionSchema = z.object({
  institucionId: z.string().min(1, "Institución requerida"),
  planId: z.string().min(1, "Plan requerido"),
  fechaInicio: z.coerce.date(),
  fechaFin: z.coerce.date().optional(),
});

const EstadoSuscripcionSchema = z.enum(["Activo", "Inactivo", "Cancelado", "Vencido", "Suspendido"]);

export async function createSuscripcion(data: {
  institucionId: string;
  planId: string;
  fechaInicio: Date;
  fechaFin?: Date;
}) {
  try {
    const session = await requireSuperAdmin();
    const validated = CreateSuscripcionSchema.parse(data);

    const suscripcion = await prisma.suscripcion.create({
      data: {
        institucionId: validated.institucionId,
        planId: validated.planId,
        fechaInicio: validated.fechaInicio,
        fechaFin: validated.fechaFin || null,
        estado: "Activo",
      },
    });

    await logAudit(session.user.id, "CREATE", "Suscripcion", `Created suscripcion: ${suscripcion.id}`);
    revalidatePath("/superadmin/suscripciones");
    revalidatePath("/superadmin");
    return { success: true, data: suscripcion };
  } catch (error: unknown) {
    console.error("Error creating suscripcion:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear suscripción";
    return { success: false, error: message };
  }
}

export async function updateSuscripcionStatus(id: string, estado: string) {
  try {
    const session = await requireSuperAdmin();
    if (!id) throw new Error("ID inválido");
    const validatedEstado = EstadoSuscripcionSchema.parse(estado);

    const suscripcion = await prisma.suscripcion.update({
      where: { id },
      data: { estado: validatedEstado },
    });

    await logAudit(session.user.id, "UPDATE", "Suscripcion", `Updated suscripcion ${id} -> ${validatedEstado}`);
    revalidatePath("/superadmin/suscripciones");
    revalidatePath("/superadmin");
    return { success: true, data: suscripcion };
  } catch (error: unknown) {
    console.error("Error updating suscripcion:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al actualizar suscripción";
    return { success: false, error: message };
  }
}
