"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCachedData } from "@/lib/redis";
import { getActiveInstitucionId } from "@/lib/tenant";

async function getInstitucionContext() {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error("No autorizado");
  const institucionId = await getActiveInstitucionId();
  if (!institucionId && session.user.role !== "SuperAdmin") {
    throw new Error("Sin institución activa");
  }
  return {
    institucionId,
    filter: institucionId ? { institucionId } : {},
  };
}

export async function getDashboardStats() {
  try {
    const { institucionId, filter } = await getInstitucionContext();
    const cacheKey = `dashboard_stats_${institucionId || "global"}`;

    return await getCachedData(
      cacheKey,
      async () => {
        const [totalProgramas, totalUnidades, programasPorNivelRaw, usuariosCount] = await Promise.all([
          prisma.programaEducativo.count({ where: filter }),
          prisma.unidadOrganizacional.count({ where: filter }),
          prisma.programaEducativo.groupBy({
            by: ["nivel"],
            _count: { id: true },
            where: filter,
          }),
          prisma.user.count({ where: filter }),
        ]);

        const programasPorNivel = programasPorNivelRaw.map((p) => ({
          name: p.nivel,
          value: p._count.id,
        }));

        return { totalProgramas, totalUnidades, programasPorNivel, usuariosCount };
      },
      1800
    );
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return null;
  }
}

export async function getGestionKPIs() {
  try {
    const { filter } = await getInstitucionContext();

    const [recursosFisicos, procesosPendientes, procesosEnRevision, auditorias] = await Promise.all([
      prisma.recursoFisico.count({ where: filter }),
      prisma.procesoAdministrativo.count({
        where: { ...filter, estado: { contains: "Pendiente", mode: "insensitive" } },
      }),
      prisma.procesoAdministrativo.count({
        where: { ...filter, estado: { contains: "Revis", mode: "insensitive" } },
      }),
      prisma.auditLog.count({ where: filter }),
    ]);

    return {
      recursosFisicosRegistrados: recursosFisicos,
      procesosPendientes,
      procesosEnRevision,
      auditoriasRegistradas: auditorias,
    };
  } catch (error) {
    return {
      recursosFisicosRegistrados: 0,
      procesosPendientes: 0,
      procesosEnRevision: 0,
      auditoriasRegistradas: 0,
    };
  }
}
