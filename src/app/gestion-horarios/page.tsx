
"use client";

import { ArrowRight, Database, CalendarPlus, UserCheck, Eye, FileText } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const GestionHorariosPage = () => {
  const subModulos = [
    {
      id: "datos-entrada",
      label: "Gestión de Datos de Entrada",
      description: "Administra cursos, docentes, espacios físicos y reglas.",
      href: "/gestion-horarios/datos",
      icon: Database,
      implemented: true,
    },
    {
      id: "generacion-horarios",
      label: "Generación de Horarios",
      description: "Utiliza el motor para crear nuevos horarios automáticamente.",
      href: "/gestion-horarios/generar",
      icon: CalendarPlus,
      implemented: true,
    },
    {
      id: "asignacion-docentes",
      label: "Asignación de Docentes",
      description: "Asigna docentes a los cursos programados.",
      href: "/gestion-horarios/asignar-docentes",
      icon: UserCheck,
      implemented: true,
    },
    {
      id: "visualizacion-horarios",
      label: "Visualización de Horarios",
      description: "Consulta horarios por programa, docente, aula o general.",
      href: "/gestion-horarios/visualizar",
      icon: Eye,
      implemented: true,
    },
    {
      id: "informes",
      label: "Informes y Reportes",
      description: "Genera reportes de carga docente, uso de aulas, etc.",
      href: "/gestion-horarios/informes",
      icon: FileText,
      implemented: true, // Cambiado a true
    },
  ];

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Módulo de Generación de Horarios y Asignación de Docentes
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Este módulo permite la planificación, creación y gestión de los horarios académicos,
        así como la asignación de docentes a los cursos correspondientes.
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {subModulos.map((modulo) => (
          <Card key={modulo.id} className={`hover:shadow-lg transition-shadow ${!modulo.implemented ? 'border-dashed border-muted-foreground/50 opacity-60' : ''}`}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${!modulo.implemented ? 'text-muted-foreground' : ''}`}>
                <modulo.icon className="h-6 w-6 text-primary" />
                {modulo.label}
              </CardTitle>
              <CardDescription>{modulo.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={modulo.href} passHref>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  disabled={!modulo.implemented}
                > 
                  Acceder <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              {!modulo.implemented && (
                 <p className="text-xs text-muted-foreground mt-2 text-center">Próximamente</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default GestionHorariosPage;
