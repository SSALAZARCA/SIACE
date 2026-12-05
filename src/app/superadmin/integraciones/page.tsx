import { prisma } from "@/lib/prisma";

import IntegracionesClient from "./IntegracionesClient";

export const dynamic = "force-dynamic";
export default async function IntegracionesPage() {
  const integraciones = await prisma.configuracionIntegracion.findMany({
    orderBy: { proveedor: 'asc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Integraciones y APIs Externas</h1>
        <p className="text-muted-foreground mt-2">
          Configura las pasarelas de pago, servicios de correo y otras integraciones maestras del SaaS.
        </p>
      </div>

      <IntegracionesClient initialData={integraciones} />
    </div>
  );
}
