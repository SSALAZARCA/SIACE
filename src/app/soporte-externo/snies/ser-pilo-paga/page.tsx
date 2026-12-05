
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Users, Building, GraduationCap } from "lucide-react"; 

const plantillasSerPiloPagaSnies = [
  { 
    id: "estudiantes-spp", 
    label: "Estudiantes Ser Pilo Paga (ESTUDIANTE_SER_PILO_PAGA)", 
    hrefBase: "/soporte-externo/snies/ser-pilo-paga/estudiantes", 
    icon: Users, 
    description: "Información detallada de los estudiantes beneficiarios del programa." 
  },
  { 
    id: "ies-spp", 
    label: "IES Ser Pilo Paga (IES_SER_PILO_PAGA)", 
    hrefBase: "/soporte-externo/snies/ser-pilo-paga/ies-spp", 
    icon: Building, 
    description: "Información de la IES en el marco del programa Ser Pilo Paga." 
  },
  { 
    id: "programas-spp", 
    label: "Programas Ser Pilo Paga (PROGRAMA_SER_PILO_PAGA)", 
    hrefBase: "/soporte-externo/snies/ser-pilo-paga/programas-spp", 
    icon: GraduationCap, 
    description: "Información de los programas académicos vinculados a Ser Pilo Paga." 
  },
];

const SniesSerPiloPagaPage = () => {
  const isImplemented = (templateId: string) => {
    const implementedTemplates: string[] = [
        "estudiantes-spp", 
        "ies-spp",
        "programas-spp", // Marcar como implementado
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
      <Card>
        <CardHeader>
          <CardTitle>Plantillas SNIES: Ser Pilo Paga</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica del programa "Ser Pilo Paga" que desea diligenciar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plantillasSerPiloPagaSnies.map((plantilla) => (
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

export default SniesSerPiloPagaPage;
    
