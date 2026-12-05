import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const cookieStore = cookies();
  const isSuperAdmin = session.user.role === "SuperAdmin";
  const impersonatedId = isSuperAdmin
    ? cookieStore.get("impersonateInstitucionId")?.value || null
    : null;

  const institucionId = await getActiveInstitucionId();
  const activeProgramaId =
    session.user.programaId || cookieStore.get("activeProgramaId")?.value || null;

  const [institucion, programs, unreadNotifications, recentRaw] = await Promise.all([
    institucionId
      ? prisma.institucion.findUnique({
          where: { id: institucionId },
          select: { id: true, nombre: true, tipologia: true },
        })
      : Promise.resolve(null),
    institucionId
      ? prisma.programaEducativo.findMany({
          where: { unidad: { institucionId } },
          select: { id: true, nombre: true, nivel: true },
          orderBy: { nombre: "asc" },
        })
      : Promise.resolve([]),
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

  const activePrograma = activeProgramaId
    ? programs.find((p) => p.id === activeProgramaId) || null
    : null;

  return NextResponse.json({
    impersonation: {
      impersonating: Boolean(impersonatedId && institucion),
      institucion: impersonatedId && institucion ? institucion : undefined,
    },
    institucion,
    activeProgramaId: activePrograma?.id || null,
    activeProgramaNombre: activePrograma?.nombre || null,
    programs,
    unreadNotifications,
    recentNotifications: recentRaw.map((n) => ({
      ...n,
      fecha: n.fecha.toISOString(),
    })),
  });
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  let body: { notificationId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido" }, { status: 400 });
  }

  const notificationId = typeof body.notificationId === "string" ? body.notificationId.trim() : "";
  if (!notificationId) {
    return NextResponse.json({ error: "notificationId requerido" }, { status: 400 });
  }

  const existing = await prisma.notificacion.findUnique({
    where: { id: notificationId },
    select: { id: true, userId: true },
  });

  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  await prisma.notificacion.update({
    where: { id: notificationId },
    data: { leida: true },
  });

  return NextResponse.json({ success: true });
}
