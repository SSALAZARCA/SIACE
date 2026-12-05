
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Users, DollarSign, TrendingUp, UserPlus, GitMerge, GraduationCap, ClipboardSignature, ListChecks, UserMinus, BadgeDollarSign, UserCheck } from "lucide-react";

const plantillasPoblacionEstudiantilSnies = [
  { id: "admitidos", label: "Admitidos", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/admitidos", icon: UserCheck, description: "Información de estudiantes admitidos." },
  { id: "apoyos-financieros", label: "Apoyos Financieros Académicos u Otros", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/apoyos-financieros", icon: BadgeDollarSign, description: "Detalle de apoyos financieros, académicos u otros otorgados." },
  { id: "cupos-proyectados", label: "Cupos Proyectados y Matrícula Esperada", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/cupos-proyectados", icon: TrendingUp, description: "Proyección de cupos y matrícula." },
  { id: "estudiantes-primer-curso", label: "Estudiantes de Primer Curso", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/estudiantes-primer-curso", icon: UserPlus, description: "Información de estudiantes de primer ingreso." },
  { id: "estudiantes-articulacion", label: "Estudiantes de Articulación", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/estudiantes-articulacion", icon: GitMerge, description: "Estudiantes en programas de articulación." },
  { id: "estudiantes-cobertura", label: "Estudiantes de Estrategias de Cobertura", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/estudiantes-cobertura", icon: Users, description: "Estudiantes beneficiados por estrategias de cobertura." },
  { id: "graduados", label: "Graduados", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/graduados", icon: GraduationCap, description: "Información de estudiantes graduados." },
  { id: "inscrito-programa", label: "Inscrito Programa", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/inscrito-programa", icon: ClipboardSignature, description: "Detalle de inscripciones por programa." },
  { id: "inscritos-relacion", label: "Inscritos (Relación de Inscritos)", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/inscritos-relacion", icon: ListChecks, description: "Listado detallado de todos los inscritos." },
  { id: "matriculados", label: "Matriculados", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/matriculados", description: "Información de estudiantes matriculados." },
  { id: "retiros-estudiantiles", label: "Retiros Estudiantiles", hrefBase: "/soporte-externo/snies/poblacion-estudiantil/retiros-estudiantiles", icon: UserMinus, description: "Registro de retiros y deserciones." },
];

const SniesPoblacionEstudiantilPage = () => {
  const isImplemented = (templateId: string) => {
    // Lista de IDs de plantillas que ya están implementadas
    const implementedTemplates: string[] = [
        "admitidos", 
        "apoyos-financieros",
        "cupos-proyectados", 
        "estudiantes-primer-curso",
        "estudiantes-articulacion",
        "estudiantes-cobertura",
        "graduados",
        "inscrito-programa",
        "inscritos-relacion",
        "matriculados", 
        "retiros-estudiantiles", // Habilitar este botón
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
          <CardTitle className="text-xl">Plantillas SNIES: Población Estudiantil</CardTitle>
          <CardDescription>
            Seleccione la plantilla específica de Población Estudiantil que desea diligenciar para el reporte SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plantillasPoblacionEstudiantilSnies.map((plantilla) => (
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

export default SniesPoblacionEstudiantilPage;

