import { Settings, Package, CheckCircle, Wrench, AlertTriangle } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";


import { NuevoRecursoForm } from "./NuevoRecursoForm";
import { TablaRecursos } from "./TablaRecursos";

export default async function GestionRecursosPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.unidadId) {
    redirect("/dashboard");
  }

  const isEncargado = session.user.role === "Encargado de Unidad" || session.user.role === "Administrador General";

  const unidad = await prisma.unidadOrganizacional.findUnique({
    where: { id: session.user.unidadId }
  });

  const recursos = await prisma.recursoUnidad.findMany({
    where: { unidadId: session.user.unidadId },
    orderBy: { createdAt: 'desc' }
  });

  const total = recursos.reduce((acc, r) => acc + r.cantidad, 0);
  const disponibles = recursos.filter(r => r.estado === "Disponible").reduce((acc, r) => acc + r.cantidad, 0);
  const enMantenimiento = recursos.filter(r => r.estado === "Mantenimiento").reduce((acc, r) => acc + r.cantidad, 0);
  const enUso = recursos.filter(r => r.estado === "En Uso").reduce((acc, r) => acc + r.cantidad, 0);

  return (
    <div className="container pt-10 pb-20 space-y-8">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-100 rounded-xl shadow-sm border border-indigo-200">
            <Package className="h-7 w-7 text-indigo-700" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
              Gestión de Recursos
            </h1>
            <p className="text-muted-foreground mt-1 font-medium">
              Inventario de {unidad?.nombre}
            </p>
          </div>
        </div>
        <NuevoRecursoForm isEncargado={isEncargado} />
      </div>

      {/* Tarjetas de Métricas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-slate-800 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-slate-600">Total Inventario</CardTitle>
            <Package className="h-5 w-5 text-slate-800" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{total}</div>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-slate-600">Disponibles</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{disponibles}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-slate-600">En Uso</CardTitle>
            <Settings className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{enUso}</div>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-slate-600">En Mantenimiento</CardTitle>
            <Wrench className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{enMantenimiento}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Recursos */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <AlertTriangle className="mr-2 h-5 w-5 text-slate-400" /> Listado de Equipos y Presupuestos
        </h2>
        
        <TablaRecursos recursosIniciales={recursos} isEncargado={isEncargado} />
      </div>
    </div>
  );
}
