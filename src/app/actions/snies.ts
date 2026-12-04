"use server";

import { prisma } from "@/lib/prisma";
import { requireRole, SUBSTANTIVE_ROLES } from "@/lib/rbac";
import { buildSniesBatchXml, buildSniesFormularioXml } from "@/lib/snies/xml-serializer";
import { getActiveInstitucionId } from "@/lib/tenant";

async function resolveSniesContext() {
  const session = await requireRole(SUBSTANTIVE_ROLES);
  const institucionId = await getActiveInstitucionId();
  if (!institucionId && session.user.role !== "SuperAdmin") {
    throw new Error("Sin institución activa");
  }
  return { session, institucionId };
}

export async function getFormulariosSnies(tipo?: string) {
  try {
    const { institucionId } = await resolveSniesContext();
    const where: Record<string, unknown> = institucionId ? { institucionId } : {};
    if (tipo) where.tipo = tipo;
    return await prisma.formularioSnies.findMany({ where });
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function saveFormularioSnies(tipo: string, subtipo: string, datos: unknown, periodo?: string) {
  try {
    const { session, institucionId } = await resolveSniesContext();
    if (!institucionId) throw new Error("Debe seleccionar una institución activa para guardar formularios SNIES");

    return await prisma.formularioSnies.create({
      data: {
        tipo,
        subtipo,
        datos: datos as object,
        periodo,
        estado: "Guardado",
        creadoPor: session.user.id,
        institucionId,
      },
    });
  } catch (error) {
    console.error(error);
    return null;
  }
}

// ── Exportación SNIES a XML con Serializador Estructurado ─────────

export async function exportarFormularioSnies(id: string): Promise<{ xml: string; nombre: string } | null> {
  try {
    const { institucionId } = await resolveSniesContext();

    const formulario = await prisma.formularioSnies.findFirst({
      where: { id, ...(institucionId ? { institucionId } : {}) },
    });

    if (!formulario) return null;

    const tipo = formulario.tipo || "Desconocido";
    const subtipo = formulario.subtipo || "";
    const periodo = formulario.periodo || "";

    const xml = buildSniesFormularioXml(
      {
        id: formulario.id,
        tipo,
        subtipo,
        periodo,
        estado: formulario.estado || undefined,
        fechaCreacion: formulario.createdAt,
        institucionId: formulario.institucionId || undefined,
      },
      (formulario.datos as Record<string, unknown>) || {}
    );

    return { xml, nombre: `SNIES_${tipo}_${subtipo || "general"}_${periodo || "sin_periodo"}.xml` };
  } catch (error) {
    console.error("Error exportando formulario SNIES:", error);
    return null;
  }
}

export async function exportarFormulariosSniesPorTipo(tipo: string): Promise<{ xml: string; nombre: string } | null> {
  try {
    const { institucionId } = await resolveSniesContext();

    const formularios = await prisma.formularioSnies.findMany({
      where: { tipo, ...(institucionId ? { institucionId } : {}) },
    });

    if (!formularios.length) return null;

    const xml = buildSniesBatchXml(
      tipo,
      formularios.map((f) => ({
        id: f.id,
        subtipo: f.subtipo,
        periodo: f.periodo,
        estado: f.estado,
        createdAt: f.createdAt,
        datos: (f.datos as Record<string, unknown>) || {},
      }))
    );

    return { xml, nombre: `SNIES_${tipo}_lote.xml` };
  } catch (error) {
    console.error("Error exportando formularios SNIES por tipo:", error);
    return null;
  }
}
