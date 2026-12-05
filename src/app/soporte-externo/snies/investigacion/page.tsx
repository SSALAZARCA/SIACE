
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Landmark, Users2, Activity, FileText, GitFork, NetworkIcon } from "lucide-react";

const plantillasInvestigacionSnies = [
  { id: "centros-investigacion", label: "Centros de Investigación", hrefBase: "/soporte-externo/snies/investigacion/centros-investigacion", icon: Landmark, description: "Información sobre los centros de investigación de la institución." },
  { id: "grupos-investigacion", label: "Grupos de Investigación", hrefBase: "/soporte-externo/snies/investigacion/grupos-investigacion", icon: Users2, description: "Detalles de los grupos de investigación reconocidos." },
  { id: "otras-actividades-investigacion", label: "Otras Actividades de Investigación", hrefBase: "/soporte-externo/snies/investigacion/otras-actividades", icon: Activity, description: "Registro de otras actividades investigativas no categorizadas." },
  { id: "productos-investigacion", label: "Productos de Investigación", hrefBase: "/soporte-externo/snies/investigacion/productos-investigacion", icon: FileText, description: "Listado y detalle de los productos de investigación." },
  { id: "proyectos-investigacion", label: "Proyectos de Investigación", hrefBase: "/soporte-externo/snies/investigacion/proyectos-investigacion", icon: GitFork, description: "Gestión de los proyectos de investigación." },
  { id: "redes-investigacion", label: "Redes de Investigación", hrefBase: "/soporte-externo/snies/investigacion/redes-investigacion", icon: NetworkIcon, description: "Participación en redes y colaboraciones investigativas." },
];

const SniesInvestigacionPage = () => {
  const isImplemented = (templateId: string) => {
    const implementedTemplates: string[] = [
        "centros-investigacion", 
        "grupos-investigacion",
        "otras-actividades-investigacion",
        "productos-investigacion",
        "proyectos-investigacion",
        "redes-investigacion", // Habilitar esta plantilla
    ];
    return implementedTemplates.includes(templateId);
  };

  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href="/soporte-externo?view=snies" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas SNIES
          </Button>
        </Link>
      </div>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-xl">Plantillas SNIES: Investigación</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica de Investigación que desea diligenciar para el reporte SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plantillasInvestigacionSnies.map((plantilla) => (
              <Card key={plantilla.id} className={`hover:shadow-lg transition-shadow ${!plantilla.hrefBase || !isImplemented(plantilla.id) ? 'border-dashed border-muted-foreground/50 opacity-60' : ''}`}>
                <CardHeader>
                  <CardTitle className={`text-base flex items-center gap-2 ${!plantilla.hrefBase || !isImplemented(plantilla.id) ? 'text-muted-foreground' : ''}`}>
                    {plantilla.icon && <plantilla.icon className="h-5 w-5 text-primary" />}
                    {plantilla.label}
                  </CardTitle>
                  {plantilla.description && <CardDescription className="text-xs">{plantilla.description}</CardDescription>}
                </CardHeader>
                <CardContent>
                  {plantilla.hrefBase && isImplemented(plantilla.id) ? (
                    <Link href={plantilla.hrefBase} passHref>
                      <Button variant="outline" size="sm">
                        Acceder <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  ) : (
                    <Button variant="outline" size="sm" disabled>
                      Próximamente <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesInvestigacionPage;
    
