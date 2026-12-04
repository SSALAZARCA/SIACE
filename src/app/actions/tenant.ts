"use server";

import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";
import { getActiveInstitucionId } from "@/lib/tenant";

export async function setActivePrograma(programaId: string | null) {
  const session = await requireSession();
  const cookieStore = cookies();

  if (programaId) {
    const institucionId = await getActiveInstitucionId();
    if (!institucionId && session.user.role !== "SuperAdmin") {
      return { success: false, error: "Sin institución activa" };
    }

    // Validar que el programa exista y pertenezca a la institución activa
    const programa = await prisma.programaEducativo.findFirst({
      where: {
        id: programaId,
        ...(institucionId ? { unidad: { institucionId } } : {}),
      },
      select: { id: true },
    });

    if (!programa) {
      return { success: false, error: "Programa no encontrado o fuera de la institución activa" };
    }

    cookieStore.set("activeProgramaId", programa.id, {
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
  } else {
    cookieStore.delete("activeProgramaId");
  }
  return { success: true };
}

export async function getActiveProgramaIdAction() {
  await requireSession();
  const cookieStore = cookies();
  return cookieStore.get("activeProgramaId")?.value || null;
}
