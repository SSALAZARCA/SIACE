
"use client";

import { ArrowLeft, BarChart3, FileText, ArrowRight } from "lucide-react"; // Added ArrowRight
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Datos mock para KPIs de ejemplo
const kpisGestionEjemplo = [
  { id: "kpi1", nombre: "Eficiencia Proceso de Admisiones", valor: "85%", tendencia: "estable", descripcion: "Satisfacción general con el proceso." },
  { id: "kpi2", nombre: "Disponibilidad Laboratorios (Ingeniería)", valor: "92%", tendencia: "mejora", descripcion: "Porcentaje de tiempo operativo." },
  { id: "kpi3", nombre: "Ejecución Presupuestal (Bienestar)", valor: "95%", tendencia: "estable", descripcion: "Del presupuesto asignado." },
  { id: "kpi4", nombre: "Tiempo Medio Resolución Solicitudes TI", valor: "48h", tendencia: "mejora", descripcion: "Para solicitudes de soporte." },
];

// Datos mock para reportes de ejemplo
const reportesGestionEjemplo = [
  { id: "rep1", nombre: "Informe de Gestión Financiera Q1 2024", tipo: "Informe Financiero", url: "/gestion-documental?documentoId=finQ12024" },
  { id: "rep2", nombre: "Resultados Auditoría de Procesos Académicos 2023", tipo: "Informe de Auditoría", url: "/gestion-documental?documentoId=audAcad2023" },
  { id: "rep3", nombre: "Plan de Desarrollo Institucional 2023-2027 (Seguimiento Anual)", tipo: "Plan Estratégico", url: "/gestion-documental?documentoId=pdi2023-2027" },
];

const IndicadoresReportesGestionPage = () => {
  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href="/gestion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Gestión Institucional
          </Button>
        </Link>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Indicadores y Reportes de Gestión</CardTitle>
          <CardDescription>
            Visualización de indicadores clave de rendimiento (KPIs) y acceso a reportes relevantes para la gestión institucional.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Sección de KPIs */}
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <BarChart3 className="mr-2 h-5 w-5 text-primary" />
              Indicadores Clave de Gestión (Ejemplos)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kpisGestionEjemplo.map((kpi) => (
                <Card key={kpi.id} className="shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{kpi.nombre}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold text-primary">{kpi.valor}</p>
                    <p className="text-xs text-muted-foreground mt-1">{kpi.descripcion}</p>
                    <p className="text-xs text-muted-foreground">Tendencia: {kpi.tendencia}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Nota: Estos son KPIs de ejemplo. En una implementación completa, se conectarían a datos reales y podrían incluir gráficos.
              La visualización detallada y generación de dashboards dinámicos se encuentra en el <Link href="/analisis-informes" className="text-primary hover:underline">Módulo de Análisis y Generación de Informes</Link>.
            </p>
          </section>

          {/* Sección de Reportes */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <FileText className="mr-2 h-5 w-5 text-primary" />
              Reportes de Gestión
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Acceso a informes consolidados y documentos relevantes para la gestión. Los reportes detallados y la generación de informes personalizados se encuentran en el módulo de Análisis.
            </p>
            <div className="space-y-3">
              {reportesGestionEjemplo.map((reporte) => (
                <Card key={reporte.id} className="p-3 shadow-sm">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{reporte.nombre}</p>
                      <p className="text-xs text-muted-foreground">Tipo: {reporte.tipo}</p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={reporte.url}>
                        Ver Documento <ArrowRight className="ml-2 h-3 w-3"/>
                      </Link>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Puede encontrar más documentos relevantes en el <Link href="/gestion-documental?funcionSustantiva=Gestión%20Institucional" className="text-primary hover:underline">Módulo de Gestión Documental (filtrado por Gestión Institucional)</Link>.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
};

export default IndicadoresReportesGestionPage;
