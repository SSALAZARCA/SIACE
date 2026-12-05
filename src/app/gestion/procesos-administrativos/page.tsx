
"use client";

import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ProcesoAdministrativo {
  id: string;
  nombre: string;
  descripcionBreve: string;
  manualUrl?: string; // URL al documento en Gestión Documental
  eficienciaEvaluacion: string; // Podría ser un valor numérico o un texto
}

const procesosAdministrativosMock: ProcesoAdministrativo[] = [
  { id: "proc1", nombre: "Proceso de Admisiones", descripcionBreve: "Gestión de nuevos ingresos a programas.", manualUrl: "/gestion-documental?tipoDocumento=Manual&proceso=Admisiones", eficienciaEvaluacion: "Satisfactoria (4.2/5)" },
  { id: "proc2", nombre: "Gestión de Matrícula Académica", descripcionBreve: "Inscripción de asignaturas y gestión de pagos.", manualUrl: "/gestion-documental?tipoDocumento=Manual&proceso=Matricula", eficienciaEvaluacion: "En Revisión" },
  { id: "proc3", nombre: "Gestión de Personal Docente", descripcionBreve: "Contratación, desarrollo y seguimiento de docentes.", manualUrl: "/gestion-documental?tipoDocumento=Procedimiento&proceso=PersonalDocente", eficienciaEvaluacion: "Necesita Mejoras (3.5/5)" },
  { id: "proc4", nombre: "Adquisición de Recursos Bibliográficos", descripcionBreve: "Compra y suscripción de material para bibliotecas.", eficienciaEvaluacion: "Buena (4.0/5)" },
  { id: "proc5", nombre: "Mantenimiento Infraestructura Tecnológica", descripcionBreve: "Soporte y actualización de plataformas y equipos TI.", eficienciaEvaluacion: "Satisfactoria (4.1/5)" },
];


const ProcesosAdministrativosPage = () => {
  const [procesos, setProcesos] = useState<ProcesoAdministrativo[]>([]);

  useEffect(() => {
    // En una aplicación real, estos datos vendrían de Firestore
    setProcesos(procesosAdministrativosMock);
  }, []);

  return (
    <div className="container pt-20">
      <div className="mb-6">
        <Link href="/gestion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Gestión Institucional
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Procesos Administrativos de Soporte</CardTitle>
          <CardDescription>
            Listado de procesos administrativos clave y su estado de evaluación. 
            La definición y configuración detallada de los flujos de trabajo se realiza en el módulo de <Link href="/admin/configuracion-flujos" className="text-primary hover:underline">Administración &gt; Configuración de Flujos</Link>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre del Proceso</TableHead>
                <TableHead>Descripción Breve</TableHead>
                <TableHead>Manual/Documento</TableHead>
                <TableHead>Evaluación Eficiencia (Ejemplo)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {procesos.map((proceso) => (
                <TableRow key={proceso.id}>
                  <TableCell className="font-medium">{proceso.nombre}</TableCell>
                  <TableCell>{proceso.descripcionBreve}</TableCell>
                  <TableCell>
                    {proceso.manualUrl ? (
                      <Button variant="link" asChild size="sm">
                        <Link href={proceso.manualUrl}>
                          <FileText className="mr-2 h-4 w-4" /> Ver Documento
                        </Link>
                      </Button>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>{proceso.eficienciaEvaluacion}</TableCell>
                </TableRow>
              ))}
              {procesos.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No hay procesos administrativos registrados o para mostrar.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
           <p className="text-xs text-muted-foreground mt-4">
            Nota: La columna 'Evaluación Eficiencia' es un ejemplo. En una implementación completa, estos datos provendrían del Módulo de Análisis y Generación de Informes, basados en las respuestas a instrumentos de evaluación específicos para cada proceso.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProcesosAdministrativosPage;
