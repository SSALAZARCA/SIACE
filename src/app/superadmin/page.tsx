import {
  ArrowRight,
  Building2,
  CreditCard,
  Crown,
  GraduationCap,
  Plug,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { OnboardingChecklist, type ChecklistStep } from "@/components/onboarding-checklist";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function SuperAdminDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "SuperAdmin") {
    redirect("/dashboard");
  }

  const [
    totalInstituciones,
    institucionesActivas,
    totalProgramas,
    totalPlanes,
    suscripcionesActivas,
    totalUsuarios,
    integracionesActivas,
  ] = await Promise.all([
    prisma.institucion.count(),
    prisma.institucion.count({ where: { estado: "Activo" } }),
    prisma.programaEducativo.count(),
    prisma.plan.count(),
    prisma.suscripcion.count({ where: { estado: "Activo" } }),
    prisma.user.count(),
    prisma.configuracionIntegracion.count({ where: { activa: true } }),
  ]);

  const checklistSteps: ChecklistStep[] = [
    {
      id: "sa-inst",
      title: "Crear primera IES o Institución Universitaria",
      description: "Registra tipología, dominio de correo oficial y código de invitación único.",
      href: "/superadmin/instituciones",
      completed: totalInstituciones > 0,
      ctaLabel: "Instituciones",
    },
    {
      id: "sa-planes",
      title: "Configurar planes comerciales SaaS",
      description: "Define los planes de suscripción y límites de usuarios mostrados en la landing.",
      href: "/superadmin/planes",
      completed: totalPlanes > 0,
      ctaLabel: "Planes",
    },
    {
      id: "sa-subs",
      title: "Activar suscripciones institucionales",
      description: "Vincula cada universidad cliente a su plan y vigencia de servicio.",
      href: "/superadmin/suscripciones",
      completed: suscripcionesActivas > 0,
      ctaLabel: "Suscripciones",
    },
    {
      id: "sa-users",
      title: "Crear administradores por universidad",
      description: "Asigna el Administrador General de cada IES/IU para que opere su entorno aislado.",
      href: "/superadmin/usuarios",
      completed: totalUsuarios > 1,
      ctaLabel: "Usuarios",
    },
  ];

  const stats = [
    {
      label: "Instituciones (IES / IU)",
      value: totalInstituciones,
      sub: `${institucionesActivas} activas · ${totalProgramas} programas`,
      icon: Building2,
      accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
    },
    {
      label: "Planes y Suscripciones",
      value: totalPlanes,
      sub: `${suscripcionesActivas} suscripciones vigentes`,
      icon: CreditCard,
      accent: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
    },
    {
      label: "Usuarios Globales",
      value: totalUsuarios,
      sub: `${integracionesActivas} integraciones API activas`,
      icon: Users,
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
  ];

  const modules = [
    {
      title: "Gestión de Universidades (IES / IU)",
      description:
        "Crea, edita o suspende instituciones inquilinas, genera códigos de invitación y entra en modo suplantación segura.",
      href: "/superadmin/instituciones",
      icon: Building2,
      accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
    },
    {
      title: "Usuarios de Plataforma",
      description:
        "Administra cuentas globales y administradores por universidad, suspende accesos o genera contraseñas temporales.",
      href: "/superadmin/usuarios",
      icon: Users,
      accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    },
    {
      title: "Planes y Precios",
      description:
        "Configura los planes de suscripción y límites que se publican automáticamente en la página principal.",
      href: "/superadmin/planes",
      icon: CreditCard,
      accent: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
    },
    {
      title: "Suscripciones y Cobros",
      description:
        "Supervisa la vigencia, renovaciones y estado de licenciamiento de las universidades clientes.",
      href: "/superadmin/suscripciones",
      icon: Crown,
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
    {
      title: "Integraciones y APIs",
      description:
        "Gestiona llaves cifradas con AES-256-GCM para pasarelas de pago, correo y servicios externos.",
      href: "/superadmin/integraciones",
      icon: Plug,
      accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    },
    {
      title: "Guías y Centro de Ayuda",
      description:
        "Consulta la arquitectura multi-tenant, guías de administración y relanza la visita guiada.",
      href: "/ayuda",
      icon: GraduationCap,
      accent: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b pb-5">
        <div>
          <Badge variant="secondary" className="mb-2 gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Consola Global Multi-Tenant
          </Badge>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
            Panel de Control SuperAdmin
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Administra Universidades, Instituciones Universitarias, licenciamiento y operación global de SIAC-ES.
          </p>
        </div>

        <Button asChild size="sm" className="gap-1.5 w-fit">
          <Link href="/superadmin/instituciones">
            <Building2 className="h-4 w-4" />
            Nueva Institución IES/IU
          </Link>
        </Button>
      </div>

      <OnboardingChecklist
        title="Puesta en marcha de la plataforma SaaS"
        subtitle="Completa estos 4 pasos para dejar operando tu ecosistema Multi-IES/IU."
        steps={checklistSteps}
      />

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-border/80 bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.accent}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold text-foreground">{stat.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-bold text-foreground mb-3">Módulos de Gestión Central</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => (
            <Link key={mod.href} href={mod.href} className="group block">
              <Card className="h-full border-border/80 bg-card transition-all duration-150 hover:border-primary/50 hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${mod.accent}`}>
                      <mod.icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <CardTitle className="text-base group-hover:text-primary transition-colors">
                    {mod.title}
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed">
                    {mod.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
