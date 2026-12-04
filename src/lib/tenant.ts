import { cookies } from "next/headers";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";

export async function getActiveInstitucionId() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  // Si es SuperAdmin, leemos la cookie de suplantación (impersonation)
  if (session.user.role === "SuperAdmin") {
    const cookieStore = cookies();
    const activeInstitucionId = cookieStore.get("activeInstitucionId")?.value;
    return activeInstitucionId || null;
  }

  // Para usuarios normales o administradores de universidad, devolvemos su ID asignado
  return session.user.institucionId || null;
}

export async function getActiveProgramaId() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  // Si el usuario tiene un programa fijo asignado en la BD (ej. Docente de un programa específico)
  if (session.user.programaId) {
    return session.user.programaId;
  }

  // Si es Administrador General o SuperAdmin, puede que no tengan programa fijo,
  // así que leemos la cookie que indica qué programa están "visualizando" actualmente.
  const cookieStore = cookies();
  const activeProgramaId = cookieStore.get("activeProgramaId")?.value;
  return activeProgramaId || null;
}

export async function setActiveProgramaCookie(programaId: string) {
  const cookieStore = cookies();
  cookieStore.set("activeProgramaId", programaId, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function setActiveInstitucionCookie(institucionId: string) {
  const cookieStore = cookies();
  cookieStore.set("activeInstitucionId", institucionId, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
}
