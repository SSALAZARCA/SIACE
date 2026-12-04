import { prisma } from "@/lib/prisma";

import InstitucionesClient from "./InstitucionesClient";

export const dynamic = "force-dynamic";
export default async function InstitucionesPage() {
  const institucionesData = await prisma.institucion.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      usuarios: {
        where: { role: 'Administrador General' },
        take: 1
      }
    }
  });

  const instituciones = institucionesData.map(inst => ({
    ...inst,
    adminEmail: inst.usuarios[0]?.email || ''
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gestión de Universidades</h1>
        <p className="text-muted-foreground mt-2">
          Administra las instituciones inquilinas que utilizan la plataforma.
        </p>
      </div>

      <InstitucionesClient initialData={instituciones} />
    </div>
  );
}
