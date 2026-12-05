
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building, FileText, Users } from "lucide-react"; // Added Users icon

const plantillasInfoInstitucionalSnies = [
  { id: "complementaria-ies", label: "Información Complementaria de la IES", hrefBase: "/soporte-externo/snies/informacion-institucional/complementaria-ies", icon: FileText, description: "Datos adicionales y complementarios sobre la Institución de Educación Superior." },
  { id: "unidad-organizacional", label: "Unidad Organizacional", hrefBase: "/soporte-externo/snies/informacion-institucional/unidad-organizacional", icon: Building, description: "Estructura y detalles de las unidades organizacionales de la IES." },
  // Puedes añadir más plantillas aquí si es necesario
];


const SniesInformacionInstitucionalPage = () => {
  const isImplemented = (templateId: string) => {
    // Por ahora, todas se considerarán "Próximamente" hasta que se implementen
    const implementedTemplates: string[] = [
        "complementaria-ies",
        "unidad-organizacional"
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
          <CardTitle className="text-xl">Plantillas SNIES: Información Institucional</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica de Información Institucional que desea diligenciar para el reporte SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plantillasInfoInstitucionalSnies.map((plantilla) => (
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

export default SniesInformacionInstitucionalPage;
    
    
