import { Sigma } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { SemilleroDashboardClient } from "./SemilleroDashboardClient";

export default async function InvestigacionInstitucionalPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.unidadId) {
    redirect("/login");
  }

  const unidadId = session.user.unidadId;

  const unidad = await prisma.unidadOrganizacional.findUnique({
    where: { id: unidadId },
    include: {
      users: true,
      proyectos: true,
      recursos: true,
    }
  });

  if (!unidad) {
    return <div>Unidad no encontrada</div>;
  }

  const unidadNombre = unidad.nombre;
  const descripcion = unidad.descripcion || "Gestión integral del semillero/unidad de investigación.";

  return (
    <div className="container pt-20 pb-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary/10 rounded-lg">
          <Sigma className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{unidadNombre}</h1>
          <p className="text-muted-foreground mt-1">
            {descripcion}
          </p>
        </div>
      </div>

      <SemilleroDashboardClient unidad={unidad} />
    </div>
  );
}
