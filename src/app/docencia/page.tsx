
export const dynamic = 'force-dynamic';

import { ArrowRight, BookOpen, UserCheck, Users } from "lucide-react";
import Link from "next/link";

import { getDocenciaKPIs } from "@/app/actions/docencia";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const DocenciaPage = async () => {
  const kpis = await getDocenciaKPIs();
  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Módulo de Docencia
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Visualiza y gestiona los aspectos clave relacionados con la calidad de la enseñanza y el aprendizaje.
      </p>

       {/* Resumen de KPIs */}
       <div className="grid gap-6 md:grid-cols-3 mb-8">
           <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Evaluación Docente (Promedio)</CardTitle>
                   <UserCheck className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.promedioEvaluacionDocente.toFixed(1)}/5</div>
                   <p className="text-xs text-muted-foreground">{kpis.numEvaluacionesDocente} evaluaciones registradas.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Docentes Activos</CardTitle>
                   <Users className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numDocentesActivos}</div>
                   <p className="text-xs text-muted-foreground">Total en la institución.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Recursos Físicos / Tecnológicos</CardTitle>
                   <BookOpen className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.recursosFisicos} / {kpis.recursosTecnologicos}</div>
                   <p className="text-xs text-muted-foreground">Aulas y laboratorios registrados.</p>
               </CardContent>
           </Card>
       </div>

      {/* Accesos a Subsecciones */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Currículo y Resultados de Aprendizaje</CardTitle>
            <CardDescription>Visualiza la estructura curricular y los resultados esperados por programa.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/docencia/curriculo" passHref>
               <Button variant="outline">
                Acceder <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Desempeño Docente</CardTitle>
            <CardDescription>Consulta los resultados de evaluación y el historial de los docentes.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/docencia/desempeno" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Progreso Académico Estudiantil</CardTitle>
            <CardDescription>Analiza métricas clave del rendimiento y avance de los estudiantes.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/docencia/progreso-estudiantil" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Recursos para la Docencia</CardTitle>
            <CardDescription>Consulta la disponibilidad y evaluación de los recursos para la docencia.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/docencia/recursos" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Documentación de Docencia</CardTitle>
            <CardDescription>Accede a documentos relevantes filtrados para la función de Docencia.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/gestion-documental?funcion=Docencia" passHref> {/* Link to filtered view */}
               <Button variant="outline">
                Acceder <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Planes de Mejora en Docencia</CardTitle>
            <CardDescription>Consulta los planes y tareas de mejora específicos para Docencia.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/planes-mejoramiento?funcion=Docencia" passHref> {/* Link to filtered view */}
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

export default DocenciaPage;
