import { prisma } from "@/lib/prisma";

export async function logAudit(
  userId: string | undefined | null,
  action: string,
  resource: string,
  details?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action,
        resource,
        details,
      },
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}
