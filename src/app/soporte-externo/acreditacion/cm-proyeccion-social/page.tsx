"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Trash2, PlusCircle, Info } from "lucide-react";
import { useState, useMemo, useEffect } from "react"; // Added useEffect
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
import { useSearchParams } from 'next/navigation'; // Import useSearchParams

// Mock data for programs - replace with actual data fetching if needed for display
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
  { id: "prog3", nombre: "Curso de Comando" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar" },
];

interface ProyeccionSocialData {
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
  lugarDesarrollo1: string;
  lugarDesarrollo2: string;
  lugarDesarrollo3: string;
  lugarDesarrolloAdicional: string; 
  observacionesDesempeno: string; 
}

const years = ['2016', '2017', '2018', '2019', '2020', '2021'];
const metrics = ['profesores', 'estudiantes', 'poblacion'] as const;
type MetricKey = typeof metrics[number];

const initialRowData = (index: number): ProyeccionSocialData => {
  const row: any = {
    id: Date.now() + index,
    no: index + 1,
    nombreProgramaProyectoActividad: `Programa, Proyecto o Actividad ${index + 1}`,
    lugarDesarrollo1: "",
    lugarDesarrollo2: "",
    lugarDesarrollo3: "",
    lugarDesarrolloAdicional: "",
    observacionesDesempeno: "",
  };
  years.forEach(year => {
    metrics.forEach(metric => {
      row[`y${year}_${metric}`] = null;
    });
  });
  return row as ProyeccionSocialData;
};

const calculateRowAggregates = (row: ProyeccionSocialData) => {
  const aggregates: { [key: string]: { promedio: number | string; total: number | string } } = {};
  metrics.forEach(metric => {
    const yearlyValues = years.map(year => row[`y${year}_${metric}` as keyof Omit<ProyeccionSocialData, 'id'>] as number | null).filter(v => typeof v === 'number') as number[];
    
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


const CmProyeccionSocialPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);

  const [tableData, setTableData] = useState<ProyeccionSocialData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowData(i))
  );

  useEffect(() => {
    if (programaId) {
      const programa = programasEducativosMock.find(p => p.id === programaId);
      setSelectedProgramaNombre(programa ? programa.nombre : `Programa ID: ${programaId}`);
    } else {
      setSelectedProgramaNombre(null);
    }
  }, [programaId]);


  const handleInputChange = (
    id: number,
    field: keyof Omit<ProyeccionSocialData, 'id' | 'no'>,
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
      initialRowData(prevData.length)
    ]);
  };

  const removeRow = (id: number) => {
    setTableData(prevData => prevData.filter(row => row.id !== id).map((row, index) => ({ ...row, no: index + 1 })));
  };

  const footerTotals = useMemo(() => {
    const totals: { [key: string]: { yearly: { [year: string]: number }; promedio: number | string; total: number | string } } = {};
    metrics.forEach(metric => {
      const yearlyTotals: { [year: string]: number } = {};
      years.forEach(year => {
        yearlyTotals[year] = tableData.reduce((sum, row) => sum + (Number(row[`y${year}_${metric}` as keyof ProyeccionSocialData]) || 0), 0);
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
    console.log("Generando Cuadro Maestro de Proyección Social o Extensión para CNA");
    const dataToGenerate = tableData.map(row => ({
      ...row,
      aggregates: calculateRowAggregates(row),
    }));
    console.log("Datos de la tabla (con agregados por fila):", { data: dataToGenerate, programaId });
    console.log("Totales de pie de página:", footerTotals);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Proyección Social para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
    setIsGenerating(false);
  };

  return (
    <div className="container pt-20">
      <div className="mb-6">
        <Link href={`/soporte-externo/acreditacion/cm-investigacion?programaId=${programaId || ''}`} passHref>
            <Button variant="outline">
                Volver a CM Investigación
            </Button>
        </Link>
        <Link href={`/soporte-externo?view=acreditacion&programaId=${programaId || ''}`} passHref>
          <Button variant="outline" className="ml-2">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Cuadros de Acreditación
          </Button>
        </Link>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-xl text-center">CONSEJO NACIONAL DE ACREDITACIÓN</CardTitle>
          <CardDescription className="text-center">
            PROCESO DE ACREDITACIÓN DE PROGRAMAS ACADÉMICOS
            <br />
            CUADRO N. 09. PROGRAMAS, PROYECTOS O ACTIVIDADES DE PROYECCIÓN SOCIAL O EXTENSIÓN DEL PROGRAMA ACADÉMICO
             {selectedProgramaNombre && (
                <span className="block mt-1 font-semibold text-primary">
                    Programa: {selectedProgramaNombre}
                </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!programaId && (
            <p className="text-red-600 font-semibold mb-4">No se ha seleccionado un programa. Por favor, vuelva y seleccione uno.</p>
          )}
          <div className="overflow-x-auto">
            <Table className="min-w-full divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center sticky left-0 bg-muted/80 z-10 min-w-[250px]">Programa, Proyecto o Actividad*</TableHead>
                  {years.map(year => (
                    <TableHead key={year} colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">{year}</TableHead>
                  ))}
                  <TableHead colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Promedio</TableHead>
                  <TableHead colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Total</TableHead>
                  <TableHead colSpan={5} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugares de desarrollo donde se aplica (si la estrategia aplica para todos los lugares de desarrollo marque una X en todos, si solo aplica para ciertos lugares de oferta descríbalo cada uno por columna)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[80px]">Acciones</TableHead>
                </TableRow>
                <TableRow>
                  {years.concat(['Promedio', 'Total']).flatMap(headerType => metrics.map(metric => (
                    <TableHead key={`${headerType}-${metric}`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[80px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>
                      {metric === 'profesores' ? 'Profesores Vinculados' : metric === 'estudiantes' ? 'Estudiantes Vinculados' : 'Población Atendida'}
                    </TableHead>
                  )))}
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 1 en el cual se aplica</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 2 en el cual se aplica</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 3 en el cual se aplica</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo Adicional</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[200px]">Desempeño/Observaciones (Lugares)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => {
                  const rowAggs = calculateRowAggregates(row);
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                        <Input value={row.nombreProgramaProyectoActividad} onChange={(e) => handleInputChange(row.id, 'nombreProgramaProyectoActividad', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-left bg-transparent" placeholder={`Actividad ${row.no}`} disabled={!programaId}/>
                      </TableCell>
                      {years.flatMap(year => metrics.map(metric => (
                        <TableCell key={`${year}-${metric}`} className="p-0 border text-center align-middle h-10">
                          {/* @ts-expect-error pre-existing */}
                          <Input type="number" min="0" value={row[`y${year}_${metric}` as keyof Omit<ProyeccionSocialData, "id">] ?? ''} onChange={(e) => handleInputChange(row.id, `y${year}_${metric}` as keyof Omit<ProyeccionSocialData, "id">, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/>
                        </TableCell>
                      )))}
                      {metrics.map(metric => (
                        <TableCell key={`promedio-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].promedio}</TableCell>
                      ))}
                      {metrics.map(metric => (
                        <TableCell key={`total-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].total}</TableCell>
                      ))}
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo1} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo1', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo2} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo2', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo3} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo3', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrolloAdicional} onChange={(e) => handleInputChange(row.id, 'lugarDesarrolloAdicional', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.observacionesDesempeno} onChange={(e) => handleInputChange(row.id, 'observacionesDesempeno', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border text-center align-middle h-10">
                        <Button variant="ghost" size="icon" onClick={() => removeRow(row.id)} aria-label="Eliminar Fila" className="h-8 w-8" disabled={!programaId}>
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
                  {years.flatMap(year => metrics.map(metric => (
                    <TableCell key={`total-${year}-${metric}`} className="py-2 px-1 border text-center text-xs align-middle">{footerTotals[metric].yearly[year]}</TableCell>
                  )))}
                  {metrics.map(metric => (
                    <TableCell key={`total-promedio-${metric}`} className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals[metric].promedio}</TableCell>
                  ))}
                  {metrics.map(metric => (
                    <TableCell key={`total-total-${metric}`} className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals[metric].total}</TableCell>
                  ))}
                  <TableCell colSpan={5} className="py-2 px-1 border text-center text-xs align-middle"></TableCell> 
                  <TableCell className="py-2 px-1 border"></TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
          <div className="mt-4 flex justify-start">
            <Button variant="outline" size="sm" onClick={addRow} disabled={!programaId}>
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Programa/Proyecto/Actividad
            </Button>
          </div>
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Notas Aclaratorias</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>* Nombre del Programa, Proyecto o Actividad de Proyección social o extensión del Programa Académico en evaluación, con vinculación de estudiantes en su realización. Entre las actividades pueden estar, cursos de extensión, diplomados, consultorías, asesorías, entre otras.</p>
              <p>Nota: en caso de diferentes lugares de desarrollo, diferentes niveles de formación para programa que se ofertan por Ciclo propedéutico y /o diferentes modalidades en el caso de los Registros Calificados Únicos, relacionar la información de manera independiente (es decir, una fila por cada combinación específica).</p>
            </AlertDescription>
          </Alert>
          <div className="mt-8 flex justify-end">
            <Button onClick={handleGenerateReport} disabled={isGenerating || !programaId}>
              <Download className="mr-2 h-4 w-4" />
              {isGenerating ? "Generando..." : "Generar Cuadro Maestro (Simulado)"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CmProyeccionSocialPage;
