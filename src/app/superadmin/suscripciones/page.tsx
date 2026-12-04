import { prisma } from "@/lib/prisma";

import SuscripcionesClient from "./SuscripcionesClient";

export const dynamic = "force-dynamic";

export default async function SuscripcionesPage() {
  const suscripciones = await prisma.suscripcion.findMany({
    include: {
      institucion: true,
      plan: true,
    },
    orderBy: { createdAt: 'desc' }
  });

  const instituciones = await prisma.institucion.findMany({
    where: { estado: 'Activo' },
    orderBy: { nombre: 'asc' }
  });

  const planes = await prisma.plan.findMany({
    orderBy: { precio: 'asc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Control de Cobros y Suscripciones</h1>
        <p className="text-muted-foreground mt-2">
          Gestiona los pagos y asigna planes a tus clientes (universidades).
        </p>
      </div>

      <SuscripcionesClient initialData={suscripciones} instituciones={instituciones} planes={planes} />
    </div>
  );
}
