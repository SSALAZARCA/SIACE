import { prisma } from "@/lib/prisma";

import UsuariosClient from "./UsuariosClient";

export const dynamic = "force-dynamic";
export default async function UsuariosGlobalesPage() {
  const usuarios = await prisma.user.findMany({
    where: { 
        // Usuarios globales son los que NO tienen institucionId o son SuperAdmin
        OR: [
            { institucionId: null },
            { role: "SuperAdmin" }
        ]
    },
    orderBy: { email: 'asc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Usuarios de Plataforma</h1>
        <p className="text-muted-foreground mt-2">
          Gestiona los accesos globales (Dueños, Soporte, Administradores Generales).
        </p>
      </div>

      <UsuariosClient initialData={usuarios} />
    </div>
  );
}
