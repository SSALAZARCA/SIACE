"use server";

import { revalidatePath } from "next/cache";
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

export async function createProyectoExtension(data: any) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("No autorizado");
    const institucionId = await getActiveInstitucionId();

    const newProyecto = await prisma.proyectoExtension.create({
      data: {
        ano: data.ano ? Number(data.ano) : null,
        semestre: data.semestre ? Number(data.semestre) : null,
        codigoUnidadOrganizacional: data.codigoUnidadOrganizacional,
        codigoProyecto: data.codigoProyecto,
        nombreProyecto: data.nombreProyecto,
        descripcionProyecto: data.descripcionProyecto,
        valorProyecto: data.valorProyecto ? Number(data.valorProyecto) : null,
        idAreaExtension: data.idAreaExtension,
        fechaInicio: data.fechaInicio ? new Date(data.fechaInicio) : null,
        fechaFinal: data.fechaFinal ? new Date(data.fechaFinal) : null,
        nombreContacto: data.nombreContacto,
        apellidoContacto: data.apellidoContacto,
        telefonoContacto: data.telefonoContacto,
        emailContacto: data.emailContacto,
        institucionId: institucionId || undefined,
      },
    });
    
    revalidatePath("/soporte-externo/snies/extension/proyecto-extension");
    return { success: true, data: newProyecto };
  } catch (error) {
    console.error("Error creating Proyecto de Extensión:", error);
    return { success: false, error: "Failed to create record in database" };
  }
}

export async function getExtensionKPIs() {
  try {
    const filter = await getInstitucionFilter();

    const proyectos = await prisma.proyectoExtension.count({ where: filter });
    const valorTotal = (await prisma.proyectoExtension.aggregate({ _sum: { valorProyecto: true }, where: filter }))._sum.valorProyecto ?? 0;
    const vigentes = await prisma.proyectoExtension.count({
      where: { ...filter, fechaFinal: { gte: new Date() } },
    });
    const areas = await prisma.proyectoExtension.groupBy({ by: ["idAreaExtension"], _count: true, where: filter });

    return {
      numProyectos: proyectos,
      proyectosVigentes: vigentes,
      valorTotalProyectos: Number(valorTotal),
      numAreas: areas.length,
    };
  } catch (error) {
    return { numProyectos: 0, proyectosVigentes: 0, valorTotalProyectos: 0, numAreas: 0 };
  }
}
