
import { ArrowRight, Globe, Users, Plane, Handshake } from "lucide-react";
import Link from "next/link";

import { getInternacionalizacionKPIs } from "@/app/actions/internacionalizacion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const InternacionalizacionPage = async () => {
  const kpis = await getInternacionalizacionKPIs();
  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Módulo de Internacionalización
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Gestiona convenios, movilidad académica, actividades en casa y participación en redes globales.
      </p>

      {/* Resumen de KPIs */}
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
           <Card>
               <CardHeader className="pb-2">
                   <CardTitle className="text-sm font-medium">Convenios Activos</CardTitle>
                   <Handshake className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numConvenios}</div>
                   <p className="text-xs text-muted-foreground">Convenios vigentes.</p>
               </CardContent>
           </Card>
           <Card>
               <CardHeader className="pb-2">
                   <CardTitle className="text-sm font-medium">Movilidad Saliente</CardTitle>
                   <Plane className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.movilidadSaliente}</div>
                   <p className="text-xs text-muted-foreground">Estudiantes/docentes salientes.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="pb-2">
                   <CardTitle className="text-sm font-medium">Movilidad Entrante</CardTitle>
                   <Users className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.movilidadEntrante}</div>
                   <p className="text-xs text-muted-foreground">Participantes entrantes.</p>
               </CardContent>
           </Card>
            <Card>
               <CardHeader className="pb-2">
                   <CardTitle className="text-sm font-medium">Países Asociados</CardTitle>
                   <Globe className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                   <div className="text-2xl font-bold">{kpis.numPaises}</div>
                   <p className="text-xs text-muted-foreground">Destinos de movilidad únicos.</p>
               </CardContent>
           </Card>
       </div>


      {/* Accesos a Subsecciones */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Gestión de Convenios</CardTitle>
            <CardDescription>Administra los convenios internacionales vigentes.</CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/internacionalizacion/gestion-convenios" passHref>
               <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Seguimiento Movilidad Académica</CardTitle>
            <CardDescription>Registra y consulta la movilidad entrante y saliente.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/internacionalizacion/seguimiento-movilidad" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Actividades Int. en Casa</CardTitle>
            <CardDescription>Registra eventos y actividades con componente internacional en el campus.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/internacionalizacion/gestion-actividades" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

          <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Redes Internacionales</CardTitle>
            <CardDescription>Consulta la participación institucional en redes globales.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/internacionalizacion/redes-internacionales" passHref>
                <Button variant="outline">
                 Acceder <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </Link>
           </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow border-dashed border-muted-foreground/50">
          <CardHeader>
            <CardTitle className="text-muted-foreground">Indicadores y Reportes</CardTitle>
            <CardDescription className="text-muted-foreground">Visualización de KPIs y generación de informes.</CardDescription>
          </CardHeader>
           <CardContent>
             {/* <Link href="/internacionalizacion/indicadores" passHref> */}
                <Button variant="outline" disabled>
                 Próximamente <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             {/* </Link> */}
           </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Documentación de Int.</CardTitle>
            <CardDescription>Accede a convenios firmados, formatos y otros documentos.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/gestion-documental?funcion=Internacionalización" passHref>
               <Button variant="outline">
                Acceder <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

         <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Planes de Mejora en Int.</CardTitle>
            <CardDescription>Consulta los planes y tareas de mejora específicos para Internacionalización.</CardDescription>
          </CardHeader>
           <CardContent>
             <Link href="/planes-mejoramiento?funcion=Internacionalización" passHref>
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

export default InternacionalizacionPage;

