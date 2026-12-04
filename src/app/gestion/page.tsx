
import { ArrowRight, Building2, TrendingUp, FileCheck } from "lucide-react";
import Link from "next/link";

import { getGestionKPIs } from "@/app/actions/dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const GestionPage = async () => {
  const kpis = await getGestionKPIs();
  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Módulo de Gestión Institucional
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Visualiza la calidad de la planeación, los recursos y los procesos administrativos de soporte.
      </p>

       {/* Resumen de KPIs */}
       <div className="grid gap-6 md:grid-cols-3 mb-8">
           <Card>
               <CardHeader className="pb-2">
                   <CardTitle className="text-sm font-medium">Recursos Físicos Registrados</CardTitle>
                   <Building2 className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.recursosFisicosRegistrados}</div>
                   <p className="text-xs text-muted-foreground">Aulas, laboratorios y espacios.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="pb-2">
                   <CardTitle className="text-sm font-medium">Procesos Pendientes</CardTitle>
                   <TrendingUp className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.procesosPendientes}</div>
                   <p className="text-xs text-muted-foreground">{kpis.procesosEnRevision} en revisión.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="pb-2">
                   <CardTitle className="text-sm font-medium">Auditorías Registradas</CardTitle>
                   <FileCheck className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.auditoriasRegistradas}</div>
                   <p className="text-xs text-muted-foreground">Logs de auditoría en BD.</p>
               </CardContent>
           </Card>
       </div>


      {/* Accesos a Subsecciones */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Planeación Estratégica</CardTitle>
            <CardDescription>Consulta los documentos y objetivos estratégicos institucionales (filtrados por "Gestión Institucional").</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/gestion-documental?funcionSustantiva=Gestión%20Institucional&tipoDocumento=Plan" passHref>
               <Button variant="outline">
                 Acceder a Documentos de Planeación <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
             <p className="text-xs text-muted-foreground mt-2">Filtra por tipo "Plan", "Política" o busca por nombre.</p>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión y Adecuación de Recursos</CardTitle>
            <CardDescription>Gestiona y visualiza la evaluación de recursos físicos, tecnológicos y financieros.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion/recursos" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Procesos Administrativos de Soporte</CardTitle>
            <CardDescription>Define y consulta los procesos de soporte clave y su evaluación.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion/procesos-administrativos" passHref>
                <Button variant="outline">
                 Consultar Procesos <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
              <p className="text-xs text-muted-foreground mt-2">La definición de flujos se realiza en Administración.</p>
           </CardContent>
        </Card>

          <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Auditorías y Evaluaciones Internas (Gestión)</CardTitle>
            <CardDescription>Consulta hallazgos y recomendaciones de auditorías de gestión.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion/auditorias-evaluaciones" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Indicadores y Reportes de Gestión</CardTitle>
            <CardDescription>Visualización de KPIs y generación de informes de gestión.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion/indicadores-reportes" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Documentación de Gestión</CardTitle>
            <CardDescription>Accede a planes, manuales, políticas y otros documentos relevantes.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion-documental?funcionSustantiva=Gestión%20Institucional" passHref>
               <Button variant="outline">
                Acceder <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Planes de Mejora en Gestión</CardTitle>
            <CardDescription>Consulta los planes y tareas de mejora específicos para la Gestión.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/planes-mejoramiento?funcionSustantiva=Gestión%20Institucional" passHref>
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

export default GestionPage;

