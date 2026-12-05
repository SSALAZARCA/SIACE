import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { getActiveInstitucionId } from "@/lib/tenant";

/**
 * Roles institucionales asignables por un Administrador General.
 * Nunca incluye "SuperAdmin" para prevenir escalación horizontal/vertical.
 */
export const ASSIGNABLE_INSTITUTIONAL_ROLES = [
  "Administrador General",
  "Director Unidad Educativa",
  "Director de Programa",
  "Coordinador de Programa",
  "Jefe Área (Investigación, Extensión, Bienestar, Internacionalización, Planeación/Gestión)",
  "Personal Administrativo",
  "Encargado de Unidad",
  "Docente",
  "Investigador",
  "Estudiante",
  "Egresado",
  "Par Evaluador Interno",
  "Par Evaluador Externo",
  "Evaluador Interno/Externo",
  "Coordinador de Calidad",
  "Comité de Currículo",
  "Comité de Investigación",
  "Extension",
  "Bienestar",
  "Internacionalizacion",
  "Invitado",
] as const;

export const UNIT_ASSIGNABLE_ROLES = [
  "Docente",
  "Investigador",
  "Personal Administrativo",
  "Estudiante",
  "Invitado",
] as const;

export const SUBSTANTIVE_ROLES = [
  "SuperAdmin",
  "Administrador General",
  "Director de Programa",
  "Personal Administrativo",
  "Encargado de Unidad",
  "Docente",
  "Investigador",
  "Par Evaluador Interno",
  "Par Evaluador Externo",
  "Coordinador de Calidad",
  "Comité de Currículo",
  "Comité de Investigación",
  "Extension",
  "Bienestar",
  "Internacionalizacion",
] as const;

export const MANAGEMENT_ROLES = [
  "SuperAdmin",
  "Administrador General",
  "Director de Programa",
  "Personal Administrativo",
  "Encargado de Unidad",
  "Coordinador de Calidad",
] as const;

export const QUALITY_WRITE_ROLES = [
  "SuperAdmin",
  "Administrador General",
  "Director de Programa",
  "Personal Administrativo",
  "Encargado de Unidad",
  "Coordinador de Calidad",
  "Par Evaluador Interno",
  "Par Evaluador Externo",
  "Comité de Currículo",
  "Comité de Investigación",
] as const;

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new Error("No autorizado");
  }
  return session;
}

export async function requireSuperAdmin() {
  const session = await requireSession();
  if (session.user.role !== "SuperAdmin") {
    throw new Error("No autorizado: se requiere rol SuperAdmin");
  }
  return session;
}

export async function requireRole(allowedRoles: readonly string[]) {
  const session = await requireSession();
  const role = session.user.role || "";
  if (role !== "SuperAdmin" && !allowedRoles.includes(role)) {
    throw new Error("No autorizado: permisos insuficientes");
  }
  return session;
}

export async function requireTenantContext(allowedRoles?: readonly string[]) {
  const session = allowedRoles ? await requireRole(allowedRoles) : await requireSession();
  const institucionId = await getActiveInstitucionId();
  if (!institucionId) {
    throw new Error("No hay institución activa");
  }
  return {
    session,
    user: session.user,
    institucionId,
  };
}
