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

export interface ShellContextData {
  institucion: {
    id: string;
    nombre: string;
    tipologia: string | null;
  } | null;
  activeProgramaId: string | null;
  activeProgramaNombre: string | null;
  unreadNotifications: number;
  recentNotifications: {
    id: string;
    asunto: string;
    mensaje: string;
    leida: boolean;
    fecha: string;
    urlDestino: string | null;
  }[];
}

export async function getActiveShellContextAction(): Promise<ShellContextData> {
  const session = await requireSession();
  const cookieStore = cookies();
  const institucionId = await getActiveInstitucionId();
  const activeProgramaId =
    session.user.programaId || cookieStore.get("activeProgramaId")?.value || null;

  const [institucion, programa, unreadNotifications, recentRaw] = await Promise.all([
    institucionId
      ? prisma.institucion.findUnique({
          where: { id: institucionId },
          select: { id: true, nombre: true, tipologia: true },
        })
      : Promise.resolve(null),
    activeProgramaId
      ? prisma.programaEducativo.findFirst({
          where: {
            id: activeProgramaId,
            ...(institucionId ? { unidad: { institucionId } } : {}),
          },
          select: { id: true, nombre: true },
        })
      : Promise.resolve(null),
    prisma.notificacion.count({
      where: { userId: session.user.id, leida: false },
    }),
    prisma.notificacion.findMany({
      where: { userId: session.user.id },
      orderBy: { fecha: "desc" },
      take: 5,
      select: {
        id: true,
        asunto: true,
        mensaje: true,
        leida: true,
        fecha: true,
        urlDestino: true,
      },
    }),
  ]);

  return {
    institucion,
    activeProgramaId: programa?.id || activeProgramaId,
    activeProgramaNombre: programa?.nombre || null,
    unreadNotifications,
    recentNotifications: recentRaw.map((n) => ({
      ...n,
      fecha: n.fecha.toISOString(),
    })),
  };
}
