
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Handshake, Users, Briefcase, GraduationCap, BookOpen } from "lucide-react";

const plantillasInternacionalizacionSnies = [
  { id: "convenios-internacionales", label: "Convenios Internacionales", hrefBase: "/soporte-externo/snies/internacionalizacion/convenios", icon: Handshake, description: "Registro de convenios con instituciones extranjeras." },
  { id: "movilidad-docentes-entrante", label: "Movilidad de Docentes Entrante", hrefBase: "/soporte-externo/snies/internacionalizacion/movilidad-docentes-entrante", icon: Users, description: "Docentes del exterior hacia Colombia." },
  { id: "movilidad-docentes-saliente", label: "Movilidad de Docentes Saliente", hrefBase: "/soporte-externo/snies/internacionalizacion/movilidad-docentes-saliente", icon: Users, description: "Docentes de Colombia hacia el exterior." },
  { id: "movilidad-estudiantes-entrante", label: "Movilidad de Estudiantes Entrante", hrefBase: "/soporte-externo/snies/internacionalizacion/movilidad-estudiantes-entrante", icon: GraduationCap, description: "Estudiantes del exterior hacia Colombia." },
  { id: "movilidad-estudiantes-saliente", label: "Movilidad de Estudiantes Saliente", hrefBase: "/soporte-externo/snies/internacionalizacion/movilidad-estudiantes-saliente", icon: GraduationCap, description: "Estudiantes de Colombia hacia el exterior." },
  { id: "movilidad-administrativos-entrante", label: "Movilidad de Personal Administrativo Entrante", hrefBase: "/soporte-externo/snies/internacionalizacion/movilidad-administrativos-entrante", icon: Briefcase, description: "Personal administrativo del exterior hacia Colombia." },
  { id: "movilidad-administrativos-saliente", label: "Movilidad de Personal Administrativo Saliente", hrefBase: "/soporte-externo/snies/internacionalizacion/movilidad-administrativos-saliente", icon: Briefcase, description: "Personal administrativo de Colombia hacia el exterior." },
  { id: "programas-exterior", label: "Programas Presenciales Ofrecidos en el Exterior", hrefBase: "/soporte-externo/snies/internacionalizacion/programas-exterior", icon: BookOpen, description: "Registro de programas académicos ofrecidos fuera del país." },
];

const SniesInternacionalizacionPage = () => {
  const isImplemented = (templateId: string) => {
    const implementedTemplates: string[] = [
        "convenios-internacionales", 
        "movilidad-docentes-entrante", 
        "movilidad-docentes-saliente",
        "movilidad-estudiantes-entrante", 
        "movilidad-estudiantes-saliente",
        "movilidad-administrativos-entrante",
        "movilidad-administrativos-saliente",
        "programas-exterior", // Habilitar esta nueva plantilla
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
          <CardTitle className="text-xl">Plantillas SNIES: Internacionalización</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica de Internacionalización que desea diligenciar para el reporte SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plantillasInternacionalizacionSnies.map((plantilla) => (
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

export default SniesInternacionalizacionPage;
