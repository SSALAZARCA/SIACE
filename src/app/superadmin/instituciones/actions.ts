"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/rbac";

const CreateInstitucionSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre es requerido"),
  nit: z.string().trim().optional(),
  contacto: z.string().trim().optional(),
  estado: z.enum(["Activo", "Inactivo", "Suspendido"]).default("Activo"),
  adminEmail: z.string().trim().email("Correo inválido").optional().or(z.literal("")),
  adminPassword: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").optional().or(z.literal("")),
});

const UpdateInstitucionSchema = z.object({
  nombre: z.string().trim().min(2).optional(),
  nit: z.string().trim().optional(),
  contacto: z.string().trim().optional(),
  estado: z.enum(["Activo", "Inactivo", "Suspendido"]).optional(),
  adminEmail: z.string().trim().email("Correo inválido").optional().or(z.literal("")),
  adminPassword: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").optional().or(z.literal("")),
});

export async function createInstitucion(data: {
  nombre: string;
  nit?: string;
  contacto?: string;
  estado: string;
  adminEmail?: string;
  adminPassword?: string;
}) {
  try {
    const session = await requireSuperAdmin();
    const validated = CreateInstitucionSchema.parse(data);

    const institucion = await prisma.$transaction(async (tx) => {
      const created = await tx.institucion.create({
        data: {
          nombre: validated.nombre,
          nit: validated.nit || null,
          contacto: validated.contacto || null,
          estado: validated.estado,
        },
      });

      if (validated.adminEmail && validated.adminPassword) {
        const normalizedEmail = validated.adminEmail.toLowerCase();
        const hashedPassword = await bcrypt.hash(validated.adminPassword, 12);
        await tx.user.create({
          data: {
            name: "Admin " + validated.nombre,
            email: normalizedEmail,
            password: hashedPassword,
            role: "Administrador General",
            institucionId: created.id,
          },
        });
      }

      return created;
    });

    await logAudit(session.user.id, "CREATE", "Institucion", `Created institucion: ${institucion.id}`);
    revalidatePath("/superadmin/instituciones");
    revalidatePath("/superadmin");
    return { success: true, data: institucion };
  } catch (error: unknown) {
    console.error("Error creating institucion:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al crear la institución";
    return { success: false, error: message };
  }
}

export async function updateInstitucion(
  id: string,
  data: {
    nombre?: string;
    nit?: string;
    contacto?: string;
    estado?: string;
    adminEmail?: string;
    adminPassword?: string;
  }
) {
  try {
    const session = await requireSuperAdmin();
    if (!id) throw new Error("ID de institución inválido");
    const validated = UpdateInstitucionSchema.parse(data);

    const institucion = await prisma.$transaction(async (tx) => {
      const updateData: Record<string, unknown> = {};
      if (validated.nombre !== undefined) updateData.nombre = validated.nombre;
      if (validated.nit !== undefined) updateData.nit = validated.nit;
      if (validated.contacto !== undefined) updateData.contacto = validated.contacto;
      if (validated.estado !== undefined) updateData.estado = validated.estado;

      const updated = await tx.institucion.update({
        where: { id },
        data: updateData,
      });

      if (validated.adminEmail || validated.adminPassword) {
        const adminUser = await tx.user.findFirst({
          where: { institucionId: id, role: "Administrador General" },
        });

        if (adminUser) {
          const userUpdateData: Record<string, unknown> = {};
          if (validated.adminEmail) userUpdateData.email = validated.adminEmail.toLowerCase();
          if (validated.adminPassword) {
            userUpdateData.password = await bcrypt.hash(validated.adminPassword, 12);
          }
          await tx.user.update({
            where: { id: adminUser.id },
            data: userUpdateData,
          });
        } else if (validated.adminEmail && validated.adminPassword) {
          await tx.user.create({
            data: {
              name: "Admin " + (validated.nombre || updated.nombre),
              email: validated.adminEmail.toLowerCase(),
              password: await bcrypt.hash(validated.adminPassword, 12),
              role: "Administrador General",
              institucionId: id,
            },
          });
        }
      }

      return updated;
    });

    await logAudit(session.user.id, "UPDATE", "Institucion", `Updated institucion: ${id}`);
    revalidatePath("/superadmin/instituciones");
    revalidatePath("/superadmin");
    return { success: true, data: { ...institucion, adminEmail: validated.adminEmail || "" } };
  } catch (error: unknown) {
    console.error("Error updating institucion:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al actualizar la institución";
    return { success: false, error: message };
  }
}

export async function deleteInstitucion(id: string) {
  try {
    const session = await requireSuperAdmin();
    if (!id) throw new Error("ID de institución inválido");

    await prisma.institucion.delete({
      where: { id },
    });

    await logAudit(session.user.id, "DELETE", "Institucion", `Deleted institucion: ${id}`);
    revalidatePath("/superadmin/instituciones");
    revalidatePath("/superadmin");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting institucion:", error);
    const message = error instanceof Error ? error.message : "Error al eliminar la institución";
    return { success: false, error: message };
  }
}
