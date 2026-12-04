"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/rbac";

const PlanSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es requerido"),
  descripcion: z.string().trim().optional(),
  precio: z.number().min(0, "El precio no puede ser negativo"),
  maxUsuarios: z.number().int().positive().optional(),
  caracteristicas: z.array(z.string().trim()).default([]),
});

const UpdatePlanSchema = PlanSchema.partial();

export async function createPlan(data: {
  nombre: string;
  descripcion?: string;
  precio: number;
  maxUsuarios?: number;
  caracteristicas: string[];
}) {
  try {
    const session = await requireSuperAdmin();
    const validated = PlanSchema.parse(data);

    const plan = await prisma.plan.create({
      data: {
        nombre: validated.nombre,
        descripcion: validated.descripcion || null,
        precio: validated.precio,
        maxUsuarios: validated.maxUsuarios ?? null,
        caracteristicas: validated.caracteristicas,
      },
    });

    await logAudit(session.user.id, "CREATE", "Plan", `Created plan: ${plan.id}`);
    revalidatePath("/superadmin/planes");
    revalidatePath("/superadmin");
    return { success: true, data: plan };
  } catch (error: unknown) {
    console.error("Error creating plan:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear plan";
    return { success: false, error: message };
  }
}

export async function updatePlan(
  id: string,
  data: {
    nombre?: string;
    descripcion?: string;
    precio?: number;
    maxUsuarios?: number;
    caracteristicas?: string[];
  }
) {
  try {
    const session = await requireSuperAdmin();
    if (!id) throw new Error("ID inválido");
    const validated = UpdatePlanSchema.parse(data);

    const plan = await prisma.plan.update({
      where: { id },
      data: validated,
    });

    await logAudit(session.user.id, "UPDATE", "Plan", `Updated plan: ${id}`);
    revalidatePath("/superadmin/planes");
    revalidatePath("/superadmin");
    return { success: true, data: plan };
  } catch (error: unknown) {
    console.error("Error updating plan:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al actualizar plan";
    return { success: false, error: message };
  }
}

export async function deletePlan(id: string) {
  try {
    const session = await requireSuperAdmin();
    if (!id) throw new Error("ID inválido");

    await prisma.plan.delete({
      where: { id },
    });

    await logAudit(session.user.id, "DELETE", "Plan", `Deleted plan: ${id}`);
    revalidatePath("/superadmin/planes");
    revalidatePath("/superadmin");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting plan:", error);
    const message = error instanceof Error ? error.message : "Error al eliminar plan";
    return { success: false, error: message };
  }
}
