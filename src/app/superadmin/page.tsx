import { Building2, CreditCard, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function SuperAdminDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "SuperAdmin") {
    redirect("/dashboard");
  }

  // Fetch some summary stats
  const totalInstituciones = await prisma.institucion.count();
  const totalPlanes = await prisma.plan.count();
  const totalUsuarios = await prisma.user.count();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Panel de Control: Dueño del SaaS</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Vista general del sistema, instituciones, planes y cobros.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-blue-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 bg-blue-50/50 rounded-t-xl">
            <CardTitle className="text-sm font-bold text-blue-900">Universidades Activas</CardTitle>
            <Building2 className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-4xl font-black text-slate-800">{totalInstituciones}</div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 bg-purple-50/50 rounded-t-xl">
            <CardTitle className="text-sm font-bold text-purple-900">Planes Configurados</CardTitle>
            <CreditCard className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-4xl font-black text-slate-800">{totalPlanes}</div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 bg-emerald-50/50 rounded-t-xl">
            <CardTitle className="text-sm font-bold text-emerald-900">Usuarios Totales (Global)</CardTitle>
            <Users className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-4xl font-black text-slate-800">{totalUsuarios}</div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-2xl font-bold mt-10 mb-4 border-b pb-2">Módulos de Gestión Central</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/superadmin/instituciones" className="group">
          <Card className="h-full transition-all border-slate-200 hover:border-blue-500 hover:shadow-lg">
            <CardHeader>
              <CardTitle className="group-hover:text-blue-600 transition-colors">Gestión de Universidades</CardTitle>
              <CardDescription>Crear, editar o suspender instituciones inquilinas. Entrar a cada universidad.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/superadmin/planes" className="group">
          <Card className="h-full transition-all border-slate-200 hover:border-purple-500 hover:shadow-lg">
            <CardHeader>
              <CardTitle className="group-hover:text-purple-600 transition-colors">Planes y Precios</CardTitle>
              <CardDescription>Configurar los planes de suscripción (ej. Básico, Premium) que se muestran en la Landing Page.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/superadmin/suscripciones" className="group">
          <Card className="h-full transition-all border-slate-200 hover:border-emerald-500 hover:shadow-lg">
            <CardHeader>
              <CardTitle className="group-hover:text-emerald-600 transition-colors">Control de Cobros</CardTitle>
              <CardDescription>Ver facturación y estado de pagos de las universidades clientes.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/superadmin/usuarios" className="group">
          <Card className="h-full transition-all border-slate-200 hover:border-blue-500 hover:shadow-lg">
            <CardHeader>
              <CardTitle className="group-hover:text-blue-600 transition-colors">Usuarios de Plataforma</CardTitle>
              <CardDescription>Administrar cuentas con roles globales (otros dueños o soporte técnico).</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/superadmin/integraciones" className="group">
          <Card className="h-full transition-all border-slate-200 hover:border-orange-500 hover:shadow-lg">
            <CardHeader>
              <CardTitle className="group-hover:text-orange-600 transition-colors">APIs y Automatización</CardTitle>
              <CardDescription>Configurar pasarelas de pago (Stripe) y servicios externos del SaaS.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  );
}
