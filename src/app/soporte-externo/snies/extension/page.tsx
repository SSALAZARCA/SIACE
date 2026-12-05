
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Handshake, Users, Zap } from "lucide-react";

const plantillasExtensionSnies = [
  { id: "actividad-cultural", label: "Actividad Cultural", hrefBase: "/soporte-externo/snies/extension/actividad-cultural", icon: CalendarCheck, description: "Registro de actividades culturales ofrecidas y su recurso humano." },
  { id: "cursos", label: "Cursos", hrefBase: "/soporte-externo/snies/extension/cursos", icon: BookOpen, description: "Gestión de cursos de extensión o educación no formal." },
  { id: "educacion-continua", label: "Educación Continua", hrefBase: "/soporte-externo/snies/extension/educacion-continua", icon: BookOpen, description: "Programas y actividades de educación continua, sus docentes y beneficiarios." },
  { id: "evento-cultural", label: "Evento Cultural", hrefBase: "/soporte-externo/snies/extension/evento-cultural", icon: CalendarCheck, description: "Registro detallado de eventos culturales específicos, su recurso humano y beneficiarios." },
  { id: "proyecto-extension", label: "Proyecto de Extensión", hrefBase: "/soporte-externo/snies/extension/proyecto-extension", icon: Zap, description: "Información sobre proyectos de extensión y su impacto." },
  { id: "servicios-extension", label: "Servicios de Extensión", hrefBase: "/soporte-externo/snies/extension/servicios-extension", icon: Handshake, description: "Registro de servicios ofrecidos a la comunidad." },
];


const SniesExtensionPage = () => {
  const isImplemented = (label: string) => {
    const implementedLabels = ["Actividad Cultural", "Cursos", "Educación Continua", "Evento Cultural", "Proyecto de Extensión", "Servicios de Extensión"];
    return implementedLabels.includes(label);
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
          <CardTitle className="text-xl">Plantillas SNIES: Extensión y Proyección Social</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica de Extensión o Proyección Social que desea diligenciar para el reporte SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plantillasExtensionSnies.map((plantilla) => (
              <Card key={plantilla.id} className={`hover:shadow-lg transition-shadow ${!plantilla.hrefBase || !isImplemented(plantilla.label) ? 'border-dashed border-muted-foreground/50 opacity-60' : ''}`}>
                <CardHeader>
                  <CardTitle className={`text-base flex items-center gap-2 ${!plantilla.hrefBase || !isImplemented(plantilla.label) ? 'text-muted-foreground' : ''}`}>
                    {plantilla.icon && <plantilla.icon className="h-5 w-5 text-primary" />}
                    {plantilla.label}
                  </CardTitle>
                  {plantilla.description && <CardDescription className="text-xs">{plantilla.description}</CardDescription>}
                </CardHeader>
                <CardContent>
                  {plantilla.hrefBase && isImplemented(plantilla.label) ? (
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

export default SniesExtensionPage;
