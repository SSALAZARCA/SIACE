"use server";

import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

export async function getProgramsForActiveInstitution() {
  const institucionId = await getActiveInstitucionId();
  if (!institucionId) return [];

  // Get programs within the active institution
  // Because ProgramaEducativo relates to UnidadOrganizacional, which relates to Institucion
  const programas = await prisma.programaEducativo.findMany({
    where: {
      unidad: {
        institucionId: institucionId
      }
    },
    select: {
      id: true,
      nombre: true,
      nivel: true
    },
    orderBy: {
      nombre: 'asc'
    }
  });

  return programas;
}
