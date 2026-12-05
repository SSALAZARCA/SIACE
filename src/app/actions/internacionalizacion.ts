"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId } from "@/lib/tenant";

async function getInstitucionFilter() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");
  const institucionId = await getActiveInstitucionId();
  return institucionId ? { institucionId } : {};
}

export async function getConvenios() {
  try { 
    const filter = await getInstitucionFilter();
    return await prisma.convenioInternacional.findMany({ where: filter }); 
  } catch (e) { return []; }
}

export async function getMovilidad() {
  try { 
    const filter = await getInstitucionFilter();
    return await prisma.movilidad.findMany({ where: filter }); 
  } catch (e) { return []; }
}

export async function getInternacionalizacionKPIs() {
  try {
    const filter = await getInstitucionFilter();
    const convenios = await prisma.convenioInternacional.count({ where: filter });
    const movilidadSaliente = await prisma.movilidad.count({
      where: { ...filter, tipoMovilidad: { contains: "saliente", mode: "insensitive" } },
    });
    const movilidadEntrante = await prisma.movilidad.count({
      where: { ...filter, tipoMovilidad: { contains: "entrante", mode: "insensitive" } },
    });
    const movilidadTotal = await prisma.movilidad.count({ where: filter });
    const paises = await prisma.movilidad.groupBy({ by: ["paisDestino"], _count: true, where: filter });
    return {
      numConvenios: convenios,
      movilidadTotal,
      movilidadSaliente,
      movilidadEntrante,
      numPaises: paises.length,
    };
  } catch (error) {
    return { numConvenios: 0, movilidadTotal: 0, movilidadSaliente: 0, movilidadEntrante: 0, numPaises: 0 };
  }
}
