
export const dynamic = 'force-dynamic';

import { ArrowRight, FileText, BookOpen, Sigma } from "lucide-react";
import Link from "next/link";

import { getInvestigacionKPIs } from "@/app/actions/investigacion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const InvestigacionPage = async () => {
  const kpis = await getInvestigacionKPIs();
  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Módulo de Investigación
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Gestiona proyectos de investigación formales y formativos, y visualiza indicadores clave.
      </p>

      {/* Resumen de KPIs */}
       <div className="grid gap-6 md:grid-cols-3 mb-8">
           <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Grupos de Investigación</CardTitle>
                   <Sigma className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numGrupos}</div>
                   <p className="text-xs text-muted-foreground">Registrados en la institución.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Proyectos Activos</CardTitle>
                   <BookOpen className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.proyectosActivos}</div>
                   <p className="text-xs text-muted-foreground">De {kpis.numProyectos} totales.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Publicaciones (Evidencias)</CardTitle>
                   <FileText className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.publicaciones}</div>
                   <p className="text-xs text-muted-foreground">Documentos vinculados a investigación.</p>
               </CardContent>
           </Card>
       </div>

      {/* Accesos a Subsecciones */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión de Proyectos Formales</CardTitle>
            <CardDescription>Crea, edita y da seguimiento a los proyectos de investigación formales y sus soportes.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/investigacion/gestion-proyectos" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión Investigación Formativa</CardTitle>
            <CardDescription>Registra y consulta los sustentos de actividades formativas (semilleros, asesorías, etc.).</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/investigacion/gestion-formativa" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Documentación de Investigación</CardTitle>
            <CardDescription>Accede a políticas, lineamientos y otros documentos relevantes para Investigación.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/gestion-documental?funcion=Investigación" passHref> {/* Link to filtered view */}
               <Button variant="outline">
                Acceder <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Planes de Mejora en Investigación</CardTitle>
            <CardDescription>Consulta los planes y tareas de mejora específicos para Investigación.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/planes-mejoramiento?funcion=Investigación" passHref> {/* Link to filtered view */}
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

         {/* Placeholder para Indicadores o Reportes específicos */}
         <Card className="hover:shadow-lg transition-shadow border-dashed border-muted-foreground/50">
          <CardHeader>
            <CardTitle className="text-muted-foreground">Indicadores Detallados</CardTitle>
            <CardDescription className="text-muted-foreground">Visualización de KPIs específicos de investigación.</CardDescription>
          </CardHeader>
          <CardContent>
             <Button variant="outline" disabled>
               Próximamente <ArrowRight className="ml-2 h-4 w-4" />
             </Button>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default InvestigacionPage;

