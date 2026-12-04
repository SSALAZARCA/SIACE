
import { BarChart3, BookOpen, HeartHandshake, Sigma, Users2, Users, ArrowRight, TrendingUp , AlertCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveProgramaId } from "@/lib/tenant";

const DashboardHomePage = async () => {
  const session = await getServerSession(authOptions);

  if (session?.user?.role === "SuperAdmin") {
    redirect("/superadmin");
  }

  let isUnidadDashboard = false;
  let unidadNombre = null;
  let unidadTipo = null;

  if (session?.user?.unidadId) {
    const unidad = await prisma.unidadOrganizacional.findUnique({
      where: { id: session.user.unidadId }
    });
    
    if (unidad) {
      isUnidadDashboard = true;
      unidadNombre = unidad.nombre;
      unidadTipo = unidad.tipo;
    }
  }

  const activeProgramaId = await getActiveProgramaId();
  let programaNombre = null;

  if (activeProgramaId && !isUnidadDashboard) {
    const prog = await prisma.programaEducativo.findUnique({ where: { id: activeProgramaId } });
    if (prog) programaNombre = prog.nombre;
  }

  const academicCards = [
    {
      title: "Docencia",
      value: activeProgramaId ? "4.2/5" : "-",
      description: "Promedio Evaluación Docente",
      icon: BookOpen,
      href: "/docencia",
    },
    {
      title: "Investigación",
      value: activeProgramaId ? "12" : "-",
      description: "Proyectos Activos",
      icon: Sigma,
      href: "/investigacion",
    },
    {
      title: "Extensión",
      value: activeProgramaId ? "5" : "-",
      description: "Convenios Vigentes",
      icon: Users2,
      href: "/extension",
    },
    {
      title: "Bienestar",
      value: activeProgramaId ? "8" : "-",
      description: "Servicios Ofrecidos",
      icon: HeartHandshake,
      href: "/bienestar",
    },
    {
      title: "Planes de Mejora",
      value: activeProgramaId ? "1" : "-",
      description: "Planes en Progreso",
      icon: TrendingUp,
      href: "/planes-mejoramiento",
    },
    {
      title: "Análisis General",
      value: "KPIs",
      description: "Ver Indicadores Clave",
      icon: BarChart3,
      href: "/analisis-informes",
    },
  ];

  const unitCards = [
    {
      title: "Gestión de Unidad",
      value: "Proyectos",
      description: "Ver proyectos activos",
      icon: Sigma,
      href: "/institucional/investigacion",
    },
    {
      title: "Administración",
      value: "Procesos",
      description: "Gestión interna",
      icon: Users,
      href: "/institucional/administracion",
    },
    {
      title: "Recursos",
      value: "Inventario",
      description: "Asignación de recursos",
      icon: BarChart3,
      href: "/institucional/recursos",
    }
  ];

  const cardsToRender = isUnidadDashboard ? unitCards : academicCards;

  return (
    <div className="space-y-8 relative">
      {/* Background decoration */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-primary/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-secondary/40 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-accent/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative z-10">
        <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
          Bienvenido al {isUnidadDashboard ? "Panel de Gestión" : "Sistema Integral de Aseguramiento de la Calidad"}
        </h1>
        {isUnidadDashboard ? (
           <p className="text-primary font-medium mt-2 text-lg flex items-center">
             <Sigma className="mr-2 h-5 w-5" />
             Unidad: {unidadNombre} ({unidadTipo})
           </p>
        ) : programaNombre ? (
           <p className="text-primary font-medium mt-2 text-lg flex items-center">
             <BookOpen className="mr-2 h-5 w-5" />
             Viendo datos de: {programaNombre}
           </p>
        ) : (
           <p className="text-muted-foreground mt-2 text-lg">Este es el resumen general del sistema.</p>
        )}
      </div>

      {!activeProgramaId && !isUnidadDashboard && session?.user?.role === "Administrador General" && (
        <Alert variant="destructive" className="relative z-10 bg-red-50 border-red-200 text-red-800">
          <AlertCircle className="h-4 w-4" color="currentColor" />
          <AlertTitle>Atención</AlertTitle>
          <AlertDescription>
            No has seleccionado ningún Programa Académico. Utiliza el selector en el menú lateral izquierdo para elegir un programa y ver sus datos específicos.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 relative z-10">
        {cardsToRender.map((card) => (
          <Card key={card.title} className="hover:shadow-xl hover:-translate-y-1 transition-transform duration-200 ease-in-out">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
             <CardFooter>
                 <Link href={card.href} passHref>
                   <Button variant="ghost" size="sm" className="text-primary hover:text-primary/90">
                     Ir al Módulo <ArrowRight className="ml-2 h-4 w-4" />
                   </Button>
                 </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
      
       <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
          <CardDescription>Accede directamente a las tareas más comunes.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isUnidadDashboard ? (
            <>
              <Link href="/institucional/investigacion" passHref><Button variant="secondary" className="w-full">Gestionar Proyectos</Button></Link>
              <Link href="/institucional/administracion" passHref><Button variant="secondary" className="w-full">Administración Interna</Button></Link>
              <Link href="/institucional/recursos" passHref><Button variant="secondary" className="w-full">Gestionar Recursos</Button></Link>
              <Link href="/ayuda" passHref><Button variant="secondary" className="w-full">Ayuda y FAQ</Button></Link>
            </>
          ) : (
            <>
              <Link href="/recoleccion-datos/carga-evidencias" passHref><Button variant="secondary" className="w-full">Cargar Evidencia</Button></Link>
              <Link href="/planes-mejoramiento" passHref><Button variant="secondary" className="w-full">Ver Planes de Mejora</Button></Link>
              <Link href="/admin/gestion-usuarios" passHref><Button variant="secondary" className="w-full">Gestionar Usuarios</Button></Link>
              <Link href="/ayuda" passHref><Button variant="secondary" className="w-full">Ayuda y FAQ</Button></Link>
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
