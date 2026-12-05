import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CalendarCheck,
  FileUp,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sigma,
  Target,
  TrendingUp,
  Users,
  Users2,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { OnboardingChecklist, type ChecklistStep } from "@/components/onboarding-checklist";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveInstitucionId, getActiveProgramaId } from "@/lib/tenant";

const DashboardHomePage = async () => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const institucionId = await getActiveInstitucionId();

  // SuperAdmin fuera de modo suplantación va a su panel global
  if (session.user.role === "SuperAdmin" && !institucionId) {
    redirect("/superadmin");
  }

  let isUnidadDashboard = false;
  let unidadNombre: string | null = null;
  let unidadTipo: string | null = null;

  if (session.user.unidadId) {
    const unidad = await prisma.unidadOrganizacional.findUnique({
      where: { id: session.user.unidadId },
      select: { nombre: true, tipo: true },
    });

    if (unidad) {
      isUnidadDashboard = true;
      unidadNombre = unidad.nombre;
      unidadTipo = unidad.tipo;
    }
  }

  const activeProgramaId = await getActiveProgramaId();

  const instFilter = institucionId ? { institucionId } : {};

  const [
    institucion,
    programa,
    docentesCount,
    estudiantesCount,
    proyectosInvCount,
    proyectosExtCount,
    serviciosBienestarCount,
    planesActivosCount,
    planesCompletadosCount,
    evidenciasCount,
    rapsCount,
    ciclosCount,
    unidadesCount,
    programasCount,
    usuariosCount,
  ] = await Promise.all([
    institucionId
      ? prisma.institucion.findUnique({
          where: { id: institucionId },
          select: { nombre: true, tipologia: true, codigoInvitacion: true },
        })
      : Promise.resolve(null),
    activeProgramaId && !isUnidadDashboard
      ? prisma.programaEducativo.findUnique({
          where: { id: activeProgramaId },
          select: { nombre: true, nivel: true },
        })
      : Promise.resolve(null),
    prisma.docente.count({ where: instFilter }),
    prisma.estudiante.count({
      where: {
        ...instFilter,
        ...(activeProgramaId ? { programaId: activeProgramaId } : {}),
      },
    }),
    prisma.proyectoInvestigacion.count({ where: instFilter }),
    prisma.proyectoExtension.count({ where: instFilter }),
    prisma.servicioBienestar.count({ where: instFilter }),
    prisma.planMejoramiento.count({
      where: { ...instFilter, estado: { not: "Completado" } },
    }),
    prisma.planMejoramiento.count({
      where: { ...instFilter, estado: "Completado" },
    }),
    prisma.evidencia.count({
      where: {
        ...instFilter,
        ...(activeProgramaId ? { programaId: activeProgramaId } : {}),
      },
    }),
    prisma.resultadoAprendizaje.count({
      where: {
        ...instFilter,
        ...(activeProgramaId ? { programaId: activeProgramaId } : {}),
      },
    }),
    prisma.cicloEvaluacion.count({ where: instFilter }),
    prisma.unidadOrganizacional.count({ where: instFilter }),
    institucionId
      ? prisma.programaEducativo.count({ where: { unidad: { institucionId } } })
      : Promise.resolve(0),
    prisma.user.count({ where: { ...instFilter, activo: true } }),
  ]);

  const totalPlanes = planesActivosCount + planesCompletadosCount;
  const planesPct = totalPlanes > 0 ? Math.round((planesCompletadosCount / totalPlanes) * 100) : 0;

  const isAdmin =
    session.user.role === "Administrador General" || session.user.role === "SuperAdmin";

  const checklistSteps: ChecklistStep[] = isAdmin
    ? [
        {
          id: "unidades",
          title: "Configurar Facultades / Unidades",
          description: "Define las unidades organizacionales de tu IES o IU.",
          href: "/admin/gestion-unidades",
          completed: unidadesCount > 0,
          ctaLabel: "Unidades",
        },
        {
          id: "programas",
          title: "Crear Programas Académicos",
          description: "Registra tus programas de pregrado o posgrado con código SNIES.",
          href: "/admin/gestion-programas",
          completed: programasCount > 0,
          ctaLabel: "Programas",
        },
        {
          id: "equipo",
          title: "Vincular equipo y docentes",
          description: "Agrega usuarios internos o comparte el código de invitación institucional.",
          href: "/admin/gestion-usuarios",
          completed: usuariosCount > 1,
          ctaLabel: "Usuarios",
        },
        {
          id: "ciclo",
          title: "Abrir Ciclo de Autoevaluación",
          description: "Inicia el proceso de evaluación interna y carga de evidencias.",
          href: "/recoleccion-datos/ciclos-evaluacion",
          completed: ciclosCount > 0,
          ctaLabel: "Ciclos",
        },
      ]
    : [
        {
          id: "programa",
          title: "Seleccionar Programa Activo",
          description: "Usa el selector en el menú lateral para enfocar tus indicadores.",
          href: "/docencia",
          completed: Boolean(activeProgramaId),
          ctaLabel: "Docencia",
        },
        {
          id: "raps",
          title: "Definir Matriz RAPs (Decreto 1330)",
          description: "Vincula Resultados de Aprendizaje con las asignaturas del currículo.",
          href: "/docencia/raps",
          completed: rapsCount > 0,
          ctaLabel: "Matriz RAPs",
        },
        {
          id: "evidencias",
          title: "Cargar Evidencias de Calidad",
          description: "Adjunta actas, informes y soportes documentales en el repositorio.",
          href: "/recoleccion-datos/carga-evidencias",
          completed: evidenciasCount > 0,
          ctaLabel: "Evidencias",
        },
        {
          id: "planes",
          title: "Gestionar Planes de Mejora",
          description: "Da seguimiento a los hallazgos y acciones de mejora continua.",
          href: "/planes-mejoramiento",
          completed: totalPlanes > 0,
          ctaLabel: "Planes",
        },
      ];

  const academicCards = [
    {
      title: "Docencia y Estudiantes",
      value: `${docentesCount}`,
      subvalue: `${estudiantesCount} estudiantes · ${rapsCount} RAPs (Dec. 1330)`,
      icon: BookOpen,
      accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
      href: "/docencia",
    },
    {
      title: "Investigación",
      value: `${proyectosInvCount}`,
      subvalue: "Proyectos de investigación registrados",
      icon: Sigma,
      accent: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
      href: "/investigacion",
    },
    {
      title: "Extensión",
      value: `${proyectosExtCount}`,
      subvalue: "Proyectos de proyección social",
      icon: Users2,
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
      href: "/extension",
    },
    {
      title: "Bienestar",
      value: `${serviciosBienestarCount}`,
      subvalue: "Servicios de bienestar ofrecidos",
      icon: HeartHandshake,
      accent: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
      href: "/bienestar",
    },
    {
      title: "Planes de Mejora",
      value: `${planesActivosCount}`,
      subvalue: `${planesCompletadosCount} completados (${planesPct}%)`,
      icon: TrendingUp,
      accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
      href: "/planes-mejoramiento",
    },
    {
      title: "Evidencias y KPIs",
      value: `${evidenciasCount}`,
      subvalue: `${ciclosCount} ciclos de evaluación creados`,
      icon: BarChart3,
      accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
      href: "/analisis-informes",
    },
  ];

  const unitCards = [
    {
      title: "Investigación de Unidad",
      value: `${proyectosInvCount}`,
      subvalue: "Proyectos vinculados a la institución",
      icon: Sigma,
      accent: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
      href: "/institucional/investigacion",
    },
    {
      title: "Administración Interna",
      value: `${unidadesCount}`,
      subvalue: "Unidades y procesos administrativos",
      icon: Users,
      accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
      href: "/institucional/administracion",
    },
    {
      title: "Recursos e Inventario",
      value: `${evidenciasCount}`,
      subvalue: "Soportes y recursos asignados",
      icon: BarChart3,
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
      href: "/institucional/recursos",
    },
  ];

  const cardsToRender = isUnidadDashboard ? unitCards : academicCards;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Encabezado Ejecutivo Limpio */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {institucion && (
              <Badge variant="outline" className="gap-1.5 font-medium">
                <Building2 className="h-3 w-3 text-primary" />
                {institucion.nombre}
              </Badge>
            )}
            {institucion?.tipologia && (
              <Badge variant="secondary" className="text-[11px]">
                {institucion.tipologia}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
            {isUnidadDashboard
              ? `Panel de Unidad: ${unidadNombre}`
              : "Resumen de Aseguramiento de la Calidad"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            {isUnidadDashboard ? (
              <>
                <Sigma className="h-4 w-4 text-primary" />
                Tipo de unidad: {unidadTipo}
              </>
            ) : programa ? (
              <>
                <GraduationCap className="h-4 w-4 text-primary" />
                Programa activo: <strong className="text-foreground">{programa.nombre}</strong> ({programa.nivel})
              </>
            ) : (
              "Indicadores consolidados en tiempo real de tu institución."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href="/soporte-externo">
              <Award className="h-4 w-4 text-primary" />
              SNIES / CNA
            </Link>
          </Button>
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/docencia/raps">
              <Target className="h-4 w-4" />
              Matriz RAPs
            </Link>
          </Button>
        </div>
      </div>

      {/* Alerta contextual si no hay programa seleccionado */}
      {!activeProgramaId && !isUnidadDashboard && isAdmin && (
        <Alert className="border-amber-500/40 bg-amber-500/10 text-foreground">
          <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <AlertTitle className="text-sm font-semibold">Selecciona un programa académico</AlertTitle>
          <AlertDescription className="text-xs text-muted-foreground">
            Estás viendo datos consolidados de toda la institución. Usa el selector de programa en el menú lateral para filtrar por un programa específico.
          </AlertDescription>
        </Alert>
      )}

      {/* Checklist interactivo de primeros pasos */}
      <OnboardingChecklist
        title="Primeros pasos en SIAC-ES"
        subtitle="Progreso detectado automáticamente en tu base de datos institucional."
        steps={checklistSteps}
      />

      {/* Tarjetas de KPIs Reales */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cardsToRender.map((card) => (
          <Card
            key={card.title}
            className="group border-border/80 bg-card transition-all duration-150 hover:border-primary/40 hover:shadow-md"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.accent}`}>
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold tracking-tight text-foreground">
                {card.value}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{card.subvalue}</p>
            </CardContent>
            <CardFooter className="pt-0">
              <Link
                href={card.href}
                className="inline-flex items-center text-xs font-semibold text-primary hover:underline"
              >
                Abrir módulo
                <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Acciones Rápidas y Accesos Normativos */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Accesos Rápidos</CardTitle>
          <CardDescription className="text-xs">
            Operaciones frecuentes y módulos de cumplimiento MEN / CNA. Usa{" "}
            <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd>{" "}
            para buscar cualquier pantalla.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {isUnidadDashboard ? (
            <>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href="/institucional/investigacion">
                  <Sigma className="h-4 w-4 text-primary" />
                  Gestionar Proyectos
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href="/institucional/administracion">
                  <Users className="h-4 w-4 text-primary" />
                  Administración Interna
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href="/institucional/recursos">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  Gestionar Recursos
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href="/ayuda">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Ayuda y Guías
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href="/recoleccion-datos/carga-evidencias">
                  <FileUp className="h-4 w-4 text-primary" />
                  Cargar Evidencia
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href="/gestion-horarios/generar">
                  <CalendarCheck className="h-4 w-4 text-primary" />
                  Generar Horarios (CSP)
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href="/soporte-externo">
                  <Award className="h-4 w-4 text-primary" />
                  Reportes SNIES / CNA
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-start h-11 gap-2.5">
                <Link href={isAdmin ? "/admin/gestion-usuarios" : "/ayuda"}>
                  <Users className="h-4 w-4 text-primary" />
                  {isAdmin ? "Gestionar Usuarios" : "Ayuda y Guías"}
                </Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default async function HomePage() {
  return await DashboardHomePage();
}
