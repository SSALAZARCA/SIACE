
import { ArrowRight, Users2, DollarSign, Handshake } from "lucide-react";
import Link from "next/link";

import { getExtensionKPIs } from "@/app/actions/proyectoExtension";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ExtensionPage = async () => {
  const kpis = await getExtensionKPIs();
  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Módulo de Extensión y Proyección Social
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Gestiona y visualiza las actividades de vinculación con la comunidad y el impacto social.
      </p>

      {/* Resumen de KPIs */}
       <div className="grid gap-6 md:grid-cols-3 mb-8">
           <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Proyectos de Extensión</CardTitle>
                   <Users2 className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numProyectos}</div>
                   <p className="text-xs text-muted-foreground">{kpis.proyectosVigentes} vigentes.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Valor Total Proyectos</CardTitle>
                   <DollarSign className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">${kpis.valorTotalProyectos.toLocaleString()}</div>
                   <p className="text-xs text-muted-foreground">Presupuesto total comprometido.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Áreas de Extensión</CardTitle>
                   <Handshake className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numAreas}</div>
                   <p className="text-xs text-muted-foreground">Áreas temáticas distintas.</p>
               </CardContent>
           </Card>
       </div>

      {/* Accesos a Subsecciones */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión de Proyectos de Extensión y Proyección Social</CardTitle>
            <CardDescription>Crea, edita y da seguimiento a los proyectos con impacto social.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/extension/gestion-proyectos" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión de Actividades Puntuales</CardTitle>
            <CardDescription>Registra talleres, charlas, eventos y otras actividades de extensión.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/extension/gestion-actividades" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión de Convenios de Extensión</CardTitle>
            <CardDescription>Administra los convenios específicos para proyección social.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/extension/gestion-convenios" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow border-dashed border-muted-foreground/50">
          <CardHeader>
            <CardTitle className="text-muted-foreground">Indicadores y Reportes</CardTitle>
            <CardDescription className="text-muted-foreground">Visualización de KPIs y generación de informes de impacto.</CardDescription>
          </CardHeader>
           <CardContent>
             {/* <Link href="/extension/indicadores" passHref> */}
                <Button variant="outline" disabled>
                 Próximamente <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             {/* </Link> */}
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Documentación de Extensión</CardTitle>
            <CardDescription>Accede a documentos relevantes filtrados para la función de Extensión.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion-documental?funcion=Extensión" passHref>
               <Button variant="outline">
                Acceder <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Planes de Mejora en Extensión</CardTitle>
            <CardDescription>Consulta los planes y tareas de mejora específicos para Extensión.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/planes-mejoramiento?funcion=Extensión" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default ExtensionPage;

