import { Settings, Clock, CheckCircle2, FileText } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";


import { GestionUsuarios } from "./GestionUsuarios";
import { NuevoProcesoForm } from "./NuevoProcesoForm";
import { TableroKanban } from "./TableroKanban";

export default async function ProcesosAdministrativosPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.unidadId) {
    redirect("/dashboard");
  }

  // Obtener la unidad actual
  const unidad = await prisma.unidadOrganizacional.findUnique({
    where: { id: session.user.unidadId }
  });

  // Obtener usuarios de la unidad
  const usuariosUnidad = await prisma.user.findMany({
    where: { unidadId: session.user.unidadId },
    select: { id: true, name: true, email: true, role: true }
  });

  // Obtener procesos de la unidad
  const procesos = await prisma.procesoAdministrativo.findMany({
    where: { unidadId: session.user.unidadId },
    include: { responsable: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' }
  });

  // Métricas
  const procesosActivos = procesos.filter(p => p.estado !== "Aprobado").length;
  const revisionesPendientes = procesos.filter(p => p.estado === "En Revisión").length;
  const completados = procesos.filter(p => p.estado === "Aprobado").length;

  return (
    <div className="container pt-10 pb-20 space-y-8">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-xl shadow-sm border border-primary/20">
            <Settings className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
              Procesos: {unidad?.nombre}
            </h1>
            <p className="text-muted-foreground mt-1 font-medium">
              Gestión y seguimiento de flujos internos de la unidad
            </p>
          </div>
        </div>
        <NuevoProcesoForm usuariosUnidad={usuariosUnidad} />
      </div>

      {/* Tarjetas de Métricas */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-slate-600">Procesos Activos</CardTitle>
            <Clock className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{procesosActivos}</div>
            <p className="text-xs text-muted-foreground font-medium mt-1">En curso o pendientes</p>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-amber-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-slate-600">Revisiones Pendientes</CardTitle>
            <FileText className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{revisionesPendientes}</div>
            <p className="text-xs text-muted-foreground font-medium mt-1">A la espera de tu aval</p>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-slate-600">Completados Totales</CardTitle>
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{completados}</div>
            <p className="text-xs text-muted-foreground font-medium mt-1">Procesos finalizados exitosamente</p>
          </CardContent>
        </Card>
      </div>

      {/* Tablero Kanban */}
      <TableroKanban procesosIniciales={procesos} />

      {/* Gestión de Usuarios */}
      <GestionUsuarios 
        usuariosActuales={usuariosUnidad} 
        isEncargado={session.user.role === "Encargado de Unidad" || session.user.role === "Administrador General"}
      />
    </div>
  );
}

