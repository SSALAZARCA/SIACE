
import { ArrowRight, Users, HeartHandshake, Activity } from "lucide-react";
import Link from "next/link";

import { getBienestarKPIs } from "@/app/actions/bienestar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const BienestarPage = async () => {
  const kpis = await getBienestarKPIs();
  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Módulo de Bienestar Universitario
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Gestiona servicios, programas y actividades de bienestar, y monitorea su impacto.
      </p>

       {/* Resumen de KPIs */}
       <div className="grid gap-6 md:grid-cols-3 mb-8">
           <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Servicios Ofrecidos</CardTitle>
                   <HeartHandshake className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numServicios}</div>
                   <p className="text-xs text-muted-foreground">Programas y servicios activos.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Actividades Registradas</CardTitle>
                   <Activity className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numActividades}</div>
                   <p className="text-xs text-muted-foreground">Eventos y actividades programadas.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium">Evidencias de Impacto</CardTitle>
                   <Users className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numEvidencias}</div>
                   <p className="text-xs text-muted-foreground">Documentos vinculados a bienestar.</p>
               </CardContent>
           </Card>
       </div>


      {/* Accesos a Subsecciones */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión de Servicios y Programas</CardTitle>
            <CardDescription>Define y administra la oferta de servicios de bienestar.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/bienestar/gestion-servicios" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Seguimiento Participación/Uso</CardTitle>
            <CardDescription>Registra y visualiza el uso de servicios y la asistencia a actividades.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/bienestar/seguimiento-participacion" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión de Actividades</CardTitle>
            <CardDescription>Registra eventos, talleres, campañas y otras actividades de bienestar.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/bienestar/gestion-actividades" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow border-dashed border-muted-foreground/50">
          <CardHeader>
            <CardTitle className="text-muted-foreground">Indicadores y Reportes</CardTitle>
            <CardDescription className="text-muted-foreground">Visualización de KPIs y generación de informes de satisfacción/impacto.</CardDescription>
          </CardHeader>
           <CardContent>
             {/* <Link href="/bienestar/indicadores" passHref> */}
                <Button variant="outline" disabled>
                 Próximamente <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             {/* </Link> */}
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Documentación de Bienestar</CardTitle>
            <CardDescription>Accede a políticas, reglamentos y otros documentos relevantes.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion-documental?funcion=Bienestar Universitario" passHref>
               <Button variant="outline">
                Acceder <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Planes de Mejora en Bienestar</CardTitle>
            <CardDescription>Consulta los planes y tareas de mejora específicos para Bienestar.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/planes-mejoramiento?funcion=Bienestar Universitario" passHref>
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

export default BienestarPage;

