import crypto from "crypto";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const IMPERSONATION_TTL_SECONDS = 15 * 60; // 15 minutes

function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

function validateCsrfToken(token: string, storedToken: string): boolean {
  try {
    const a = Buffer.from(token);
    const b = Buffer.from(storedToken);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "SuperAdmin") {
      return NextResponse.json({ impersonating: false });
    }

    const activeId = req.cookies.get("activeInstitucionId")?.value;
    if (!activeId) {
      return NextResponse.json({ impersonating: false });
    }

    const institucion = await prisma.institucion.findUnique({
      where: { id: activeId },
      select: { id: true, nombre: true, tipologia: true },
    });

    if (!institucion) {
      return NextResponse.json({ impersonating: false });
    }

    return NextResponse.json({ impersonating: true, institucion });
  } catch {
    return NextResponse.json({ impersonating: false });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "SuperAdmin") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { institucionId } = body;

    if (!institucionId || typeof institucionId !== "string") {
      return NextResponse.json({ error: "Falta institucionId" }, { status: 400 });
    }

    // Verificar que la institución objetivo exista en BD
    const institucion = await prisma.institucion.findUnique({
      where: { id: institucionId },
      select: { id: true, nombre: true },
    });

    if (!institucion) {
      return NextResponse.json({ error: "Institución no encontrada" }, { status: 404 });
    }

    const csrfToken = generateCsrfToken();

    await logAudit(
      session.user.id,
      "IMPERSONATE_START",
      "Institucion",
      `SuperAdmin impersonated institucion ${institucion.id} (${institucion.nombre})`
    );

    const response = NextResponse.json({ success: true, csrfToken });
    response.cookies.set("activeInstitucionId", institucion.id, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: IMPERSONATION_TTL_SECONDS,
    });
    response.cookies.set("activeInstitucionCsrf", csrfToken, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: IMPERSONATION_TTL_SECONDS,
    });

    return response;
  } catch (error) {
    console.error("Error setting impersonation cookie", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "SuperAdmin") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const csrfCookie = req.cookies.get("activeInstitucionCsrf");
    const headerCsrf = req.headers.get("x-csrf-token");

    if (!csrfCookie || !headerCsrf || !validateCsrfToken(headerCsrf, csrfCookie.value)) {
      return NextResponse.json({ error: "CSRF token inválido" }, { status: 403 });
    }

    const currentInst = req.cookies.get("activeInstitucionId")?.value;
    await logAudit(
      session.user.id,
      "IMPERSONATE_END",
      "Institucion",
      `SuperAdmin ended impersonation of ${currentInst || "unknown"}`
    );

    const response = NextResponse.json({ success: true });
    response.cookies.delete("activeInstitucionId");
    response.cookies.delete("activeInstitucionCsrf");

    return response;
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
