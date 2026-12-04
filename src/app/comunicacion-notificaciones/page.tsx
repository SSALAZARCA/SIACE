import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { BandejaNotificaciones } from "./BandejaNotificaciones";

export default async function ComunicacionNotificacionesPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect("/dashboard");
  }

  // Fetch only the notifications for the current logged-in user
  const notificaciones = await prisma.notificacion.findMany({
    where: { userId: session.user.id },
    orderBy: { fecha: 'desc' }
  });

  return (
    <div className="container pt-10 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
          Comunicación y Notificaciones
        </h1>
        <p className="text-muted-foreground mt-2 font-medium">
          Mantente informado sobre tareas pendientes, procesos y actualizaciones.
        </p>
      </div>

      <BandejaNotificaciones notificacionesIniciales={notificaciones} />
    </div>
  );
}
