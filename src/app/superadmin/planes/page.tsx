import { prisma } from "@/lib/prisma";

import PlanesClient from "./PlanesClient";

export const dynamic = "force-dynamic";
export default async function PlanesPage() {
  const planes = await prisma.plan.findMany({
    orderBy: { precio: 'asc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Planes de Suscripción</h1>
        <p className="text-muted-foreground mt-2">
          Configura los niveles de servicio y precios para tus clientes.
        </p>
      </div>

      <PlanesClient initialData={planes} />
    </div>
  );
}
