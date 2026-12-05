"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { encryptSecret } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/rbac";

const UpsertIntegracionSchema = z.object({
  proveedor: z.string().trim().min(1, "El proveedor es requerido").max(100),
  apiKey: z.string().trim().min(1, "La clave API es requerida").max(500),
  webhookUrl: z.string().trim().url("URL de webhook inválida").optional().or(z.literal("")),
  activa: z.boolean(),
});

export async function upsertIntegracion(data: {
  proveedor: string;
  apiKey: string;
  webhookUrl?: string;
  activa: boolean;
}) {
  try {
    const session = await requireSuperAdmin();
    const validated = UpsertIntegracionSchema.parse(data);
    const encryptedApiKey = encryptSecret(validated.apiKey);

    const existing = await prisma.configuracionIntegracion.findFirst({
      where: { proveedor: validated.proveedor },
    });

    const config = existing
      ? await prisma.configuracionIntegracion.update({
          where: { id: existing.id },
          data: {
            apiKey: encryptedApiKey,
            webhookUrl: validated.webhookUrl || null,
            activa: validated.activa,
          },
          select: {
            id: true,
            proveedor: true,
            webhookUrl: true,
            activa: true,
            updatedAt: true,
          },
        })
      : await prisma.configuracionIntegracion.create({
          data: {
            proveedor: validated.proveedor,
            apiKey: encryptedApiKey,
            webhookUrl: validated.webhookUrl || null,
            activa: validated.activa,
          },
          select: {
            id: true,
            proveedor: true,
            webhookUrl: true,
            activa: true,
            updatedAt: true,
          },
        });

    await logAudit(session.user.id, "UPSERT", "ConfiguracionIntegracion", `Updated integration: ${validated.proveedor}`);
    revalidatePath("/superadmin/integraciones");
    revalidatePath("/superadmin");
    return { success: true, data: config };
  } catch (error: unknown) {
    console.error("Error saving integracion:", error);
    const message = error instanceof z.ZodError
      ? error.errors[0].message
      : error instanceof Error
        ? error.message
        : "Error al guardar integración";
    return { success: false, error: message };
  }
}
