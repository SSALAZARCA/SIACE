
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Shield, Briefcase, TrendingUp, GraduationCap, Landmark, FileSignature, Users } from "lucide-react"; // Added Users icon for new template

const plantillasRecursoHumanoSnies = [
  { id: "autoridades", label: "Autoridades", hrefBase: "/soporte-externo/snies/recurso-humano/autoridades", icon: Shield, description: "Información de las autoridades de la IES." },
  { id: "directivos", label: "Directivos", hrefBase: "/soporte-externo/snies/recurso-humano/directivos", icon: Briefcase, description: "Registro del personal directivo de la institución." },
  { id: "docentes-universidad-publica", label: "Docentes Universidad Pública", hrefBase: "/soporte-externo/snies/recurso-humano/docentes-universidad-publica", icon: GraduationCap, description: "Información detallada, contractual y de capacitación de docentes." },
  { id: "docente-puntos-agregados", label: "Docente Puntos Agregados", hrefBase: "/soporte-externo/snies/recurso-humano/docente-puntos-agregados", icon: TrendingUp, description: "Información sobre puntos o reconocimientos agregados a docentes." },
  { id: "integrantes-maximo-organo-gobierno", label: "Integrantes Máximo Órgano de Gobierno", hrefBase: "/soporte-externo/snies/recurso-humano/integrantes-maximo-organo-gobierno", icon: Landmark, description: "Información sobre los integrantes del máximo órgano de gobierno." },
];

const SniesRecursoHumanoPage = () => {
  const isImplemented = (templateId: string) => {
    const implementedTemplates: string[] = [
        "autoridades", 
        "directivos",
        "docentes-universidad-publica", 
        "docente-puntos-agregados",
        "integrantes-maximo-organo-gobierno" 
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
          <CardTitle className="text-xl">Plantillas SNIES: Recurso Humano</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica de Recurso Humano que desea diligenciar para el reporte SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plantillasRecursoHumanoSnies.map((plantilla) => (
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

export default SniesRecursoHumanoPage;
