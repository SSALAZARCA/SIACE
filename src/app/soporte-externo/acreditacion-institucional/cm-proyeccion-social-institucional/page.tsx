
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Trash2, PlusCircle, Info } from "lucide-react";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ProyeccionSocialInstitucionalData {
  id: number;
  no: number;
  nombreProgramaProyectoActividad: string;
  y2016_profesores: number | null;
  y2016_estudiantes: number | null;
  y2016_poblacion: number | null;
  y2017_profesores: number | null;
  y2017_estudiantes: number | null;
  y2017_poblacion: number | null;
  y2018_profesores: number | null;
  y2018_estudiantes: number | null;
  y2018_poblacion: number | null;
  y2019_profesores: number | null;
  y2019_estudiantes: number | null;
  y2019_poblacion: number | null;
  y2020_profesores: number | null;
  y2020_estudiantes: number | null;
  y2020_poblacion: number | null;
  y2021_profesores: number | null;
  y2021_estudiantes: number | null;
  y2021_poblacion: number | null;
  // Columnas para "Precise lugares de desarrollo si aplica solo para algunos lugares de desarrollo"
  // Esta parte no está claramente definida en la imagen como columnas de datos editables,
  // podría ser una nota o una columna de texto general. Por ahora, se omite como campo de datos.
}

const years = ['2016', '2017', '2018', '2019', '2020', '2021'];
const metricsProyeccion = ['profesores', 'estudiantes', 'poblacion'] as const;
type MetricProyeccionKey = typeof metricsProyeccion[number];

const initialRowDataProyeccion = (index: number): ProyeccionSocialInstitucionalData => {
  const row: any = {
    id: Date.now() + index,
    no: index + 1,
    nombreProgramaProyectoActividad: `Programa/Proyecto/Actividad ${index + 1}`,
  };
  years.forEach(year => {
    metricsProyeccion.forEach(metric => {
      row[`y${year}_${metric}`] = null;
    });
  });
  return row as ProyeccionSocialInstitucionalData;
};

const calculateRowAggregatesProyeccion = (row: ProyeccionSocialInstitucionalData) => {
  const aggregates: { [key: string]: { promedio: number | string; total: number | string } } = {};
  metricsProyeccion.forEach(metric => {
    const yearlyValues = years.map(year => row[`y${year}_${metric}` as keyof Omit<ProyeccionSocialInstitucionalData, 'id'>] as number | null).filter(v => typeof v === 'number') as number[];
    
    let promedio: number | string = "#DIV/0!";
    let total: number | string = 0;

    if (yearlyValues.length > 0) {
      total = yearlyValues.reduce((sum, val) => sum + val, 0);
      promedio = parseFloat((total / yearlyValues.length).toFixed(1));
    } else {
      total = "#DIV/0!"; 
    }
    aggregates[metric] = { promedio, total };
  });
  return aggregates;
};

const CMProyeccionSocialInstitucionalPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [tableData, setTableData] = useState<ProyeccionSocialInstitucionalData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowDataProyeccion(i))
  );

  const handleInputChange = (
    id: number,
    field: keyof Omit<ProyeccionSocialInstitucionalData, 'id' | 'no'>,
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          const isNumericField = field.startsWith('y') && (field.includes('profesores') || field.includes('estudiantes') || field.includes('poblacion'));
          if (isNumericField) {
            const numericValue = value === '' ? null : Number(value);
            if (numericValue !== null && (isNaN(numericValue) || !Number.isInteger(numericValue) || numericValue < 0)) {
              return row; 
            }
            return { ...row, [field]: numericValue };
          }
          return { ...row, [field]: value };
        }
        return row;
      })
    );
  };

  const addRow = () => {
    setTableData(prevData => [
      ...prevData,
      initialRowDataProyeccion(prevData.length > 0 ? Math.max(...prevData.map(r => r.id)) + 1 : 0)
    ]);
  };

  const removeRow = (id: number) => {
    setTableData(prevData => prevData.filter(row => row.id !== id).map((row, index) => ({ ...row, no: index + 1 })));
  };

  const footerTotals = useMemo(() => {
    const totals: { [key: string]: { yearly: { [year: string]: number }; promedio: number | string; total: number | string } } = {};
    metricsProyeccion.forEach(metric => {
      const yearlyTotals: { [year: string]: number } = {};
      years.forEach(year => {
        yearlyTotals[year] = tableData.reduce((sum, row) => sum + (Number(row[`y${year}_${metric}` as keyof ProyeccionSocialInstitucionalData]) || 0), 0);
      });

      const allYearlyTotalsArray = Object.values(yearlyTotals).filter(v => typeof v === 'number');
      let promedioOfTotals: number | string = "#DIV/0!";
      let sumOfTotals: number | string = 0;

      if (allYearlyTotalsArray.length > 0) {
        sumOfTotals = allYearlyTotalsArray.reduce((sum, val) => sum + val, 0);
        promedioOfTotals = parseFloat((sumOfTotals / allYearlyTotalsArray.length).toFixed(1));
      } else {
         sumOfTotals = "#DIV/0!";
      }
      
      totals[metric] = { yearly: yearlyTotals, promedio: promedioOfTotals, total: sumOfTotals };
    });
    return totals;
  }, [tableData]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Proyección Social (Institucional) para CNA");
    const dataToGenerate = tableData.map(row => ({
      ...row,
      aggregates: calculateRowAggregatesProyeccion(row),
    }));
    console.log("Datos de la tabla (con agregados por fila):", dataToGenerate);
    console.log("Totales de pie de página:", footerTotals);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro Maestro de Proyección Social (Institucional) generado (simulado).");
    setIsGenerating(false);
  };

  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href="/soporte-externo?view=acreditacion-institucional" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Acreditación Institucional
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="text-center">
          <img data-ai-hint="logo army" src="https://placehold.co/150x70.png" alt="CNA Logo" className="mx-auto mb-2 h-14 object-contain" />
          <CardTitle className="text-lg font-semibold">CONSEJO NACIONAL DE ACREDITACIÓN</CardTitle>
          <CardDescription>
            PROCESO DE ACREDITACIÓN INSTITUCIONAL
            <br />
            CUADRO No. 10. PROGRAMAS, PROYECTOS O ACTIVIDADES DE PROYECCIÓN SOCIAL O EXTENSIÓN
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-full divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center sticky left-0 bg-muted/80 z-10 min-w-[250px]">Programa, Proyecto o Actividad*</TableHead>
                  {years.map(year => (
                    <TableHead key={year} colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">{year}</TableHead>
                  ))}
                  <TableHead colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Promedio</TableHead>
                  <TableHead colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Total</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[80px]">Acciones</TableHead>
                </TableRow>
                <TableRow>
                  {years.concat(['Promedio', 'Total']).flatMap(headerType => metricsProyeccion.map(metric => (
                    <TableHead key={`${headerType}-${metric}`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[100px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>
                      {metric === 'profesores' ? 'Profesores vinculados' : metric === 'estudiantes' ? 'Estudiantes vinculados' : 'Población Atendida'}
                    </TableHead>
                  )))}
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => {
                  const rowAggs = calculateRowAggregatesProyeccion(row);
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                        <Input value={row.nombreProgramaProyectoActividad} onChange={(e) => handleInputChange(row.id, 'nombreProgramaProyectoActividad', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-left bg-transparent" placeholder={`Actividad ${row.no}`}/>
                      </TableCell>
                      {years.flatMap(year => metricsProyeccion.map(metric => (
                        <TableCell key={`${year}-${metric}`} className="p-0 border text-center align-middle h-10">
                          {/* @ts-expect-error pre-existing */}
                          <Input type="number" min="0" value={row[`y${year}_${metric}` as keyof Omit<ProyeccionSocialInstitucionalData, "id">] ?? ''} onChange={(e) => handleInputChange(row.id, `y${year}_${metric}` as keyof Omit<ProyeccionSocialInstitucionalData, "id">, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/>
                        </TableCell>
                      )))}
                      {metricsProyeccion.map(metric => (
                        <TableCell key={`promedio-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].promedio}</TableCell>
                      ))}
                      {metricsProyeccion.map(metric => (
                        <TableCell key={`total-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].total}</TableCell>
                      ))}
                      <TableCell className="p-0 border text-center align-middle h-10">
                        <Button variant="ghost" size="icon" onClick={() => removeRow(row.id)} aria-label="Eliminar Fila" className="h-8 w-8">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableHead className="py-2 px-2 border text-right sticky left-0 bg-muted/80 z-10 align-middle text-xs">Totales</TableHead>
                  {years.flatMap(year => metricsProyeccion.map(metric => (
                    <TableCell key={`total-footer-${year}-${metric}`} className="py-2 px-1 border text-center text-xs align-middle">{footerTotals[metric].yearly[year]}</TableCell>
                  )))}
                  {metricsProyeccion.map(metric => (
                    <TableCell key={`total-promedio-${metric}`} className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals[metric].promedio}</TableCell>
                  ))}
                  {metricsProyeccion.map(metric => (
                    <TableCell key={`total-total-${metric}`} className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals[metric].total}</TableCell>
                  ))}
                  <TableCell className="py-2 px-1 border"></TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
          <div className="mt-4 flex justify-start">
            <Button variant="outline" size="sm" onClick={addRow}>
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Programa/Proyecto/Actividad
            </Button>
          </div>
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Nota Aclaratoria</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>* Nombre del Programa, Proyecto o Actividad de Proyección social o extensión del Programa Académico en evaluación, con vinculación de estudiantes en su realización. Entre las actividades pueden estar, cursos de extensión, diplomados, consultorías, asesorías, entre otras.</p>
              <p>* Precise lugares de desarrollo si aplica solo para algunos lugares de desarrollo.</p>
              <p>Las celdas en azul son calculadas automáticamente.</p>
            </AlertDescription>
          </Alert>
          <div className="mt-8 flex justify-end">
            <Button onClick={handleGenerateReport} disabled={isGenerating}>
              <Download className="mr-2 h-4 w-4" />
              {isGenerating ? "Generando..." : "Generar Cuadro Maestro (Simulado)"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CMProyeccionSocialInstitucionalPage;

    
