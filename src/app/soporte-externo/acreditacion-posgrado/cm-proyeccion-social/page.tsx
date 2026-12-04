
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Trash2, PlusCircle, Info } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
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
import { useSearchParams } from 'next/navigation';
import { Checkbox } from "@/components/ui/checkbox";

// Mock data for programs - replace with actual data fetching
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría" },
  { id: "prog3", nombre: "Curso de Comando", nivel: "Educación Continuada" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar", nivel: "Especialización" },
  { id: "prog6", nombre: "Doctorado en Estudios Estratégicos", nivel: "Doctorado" },
];

interface ProyeccionSocialPosgradoData {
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
  lugarDesarrolloTodos: boolean;
  lugarDesarrollo1: string;
  lugarDesarrollo2: string;
  lugarDesarrollo3: string;
  lugarDesarrolloN: string; 
}

const years = ['2016', '2017', '2018', '2019', '2020', '2021'];
const metrics = ['profesores', 'estudiantes', 'poblacion'] as const;
type MetricKey = typeof metrics[number];

const initialRowData = (index: number): ProyeccionSocialPosgradoData => {
  const row: any = {
    id: Date.now() + index,
    no: index + 1,
    nombreProgramaProyectoActividad: `Programa/Proyecto/Actividad ${index + 1}`,
    lugarDesarrolloTodos: false,
    lugarDesarrollo1: "",
    lugarDesarrollo2: "",
    lugarDesarrollo3: "",
    lugarDesarrolloN: "",
  };
  years.forEach(year => {
    metrics.forEach(metric => {
      row[`y${year}_${metric}`] = null;
    });
  });
  return row as ProyeccionSocialPosgradoData;
};

const calculateRowAggregates = (row: ProyeccionSocialPosgradoData) => {
  const aggregates: { [key: string]: { promedio: number | string; total: number | string } } = {};
  metrics.forEach(metric => {
    const yearlyValues = years.map(year => row[`y${year}_${metric}` as keyof Omit<ProyeccionSocialPosgradoData, 'id'>] as number | null).filter(v => typeof v === 'number') as number[];
    
    let promedio: number | string = "#¡DIV/0!";
    let total: number | string = 0;

    if (yearlyValues.length > 0) {
      total = yearlyValues.reduce((sum, val) => sum + val, 0);
      promedio = parseFloat((total / yearlyValues.length).toFixed(1));
    } else {
      total = "#¡DIV/0!"; 
    }
    aggregates[metric] = { promedio, total };
  });
  return aggregates;
};

const CMProyeccionSocialPosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const [tableData, setTableData] = useState<ProyeccionSocialPosgradoData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowData(i))
  );

  useEffect(() => {
    if (programaId) {
      const programa = programasEducativosMock.find(p => p.id === programaId);
      if (programa) {
        setSelectedProgramaNombre(programa.nombre);
        setSelectedProgramaNivel(programa.nivel);
      } else {
        setSelectedProgramaNombre(`Programa ID: ${programaId}`);
        setSelectedProgramaNivel(null);
      }
    } else {
        setSelectedProgramaNombre(null);
        setSelectedProgramaNivel(null);
    }
  }, [programaId]);

  const handleInputChange = (
    id: number,
    field: keyof Omit<ProyeccionSocialPosgradoData, 'id' | 'no' | 'lugarDesarrolloTodos'>,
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

  const handleCheckboxChange = (id: number, field: 'lugarDesarrolloTodos', checked: boolean | "indeterminate") => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: Boolean(checked) } : row))
    );
  };

  const addRow = () => {
    setTableData(prevData => [
      ...prevData,
      initialRowData(prevData.length > 0 ? Math.max(...prevData.map(r => r.id)) + 1 : 0)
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
        yearlyTotals[year] = tableData.reduce((sum, row) => sum + (Number(row[`y${year}_${metric}` as keyof ProyeccionSocialPosgradoData]) || 0), 0);
      });

      const allYearlyTotalsArray = Object.values(yearlyTotals).filter(v => typeof v === 'number');
      let promedioOfTotals: number | string = "#¡DIV/0!";
      let sumOfTotals: number | string = 0;

      if (allYearlyTotalsArray.length > 0) {
        sumOfTotals = allYearlyTotalsArray.reduce((sum, val) => sum + val, 0);
        promedioOfTotals = parseFloat((sumOfTotals / allYearlyTotalsArray.length).toFixed(1));
      } else {
         sumOfTotals = "#¡DIV/0!";
      }
      
      totals[metric] = { yearly: yearlyTotals, promedio: promedioOfTotals, total: sumOfTotals };
    });
    return totals;
  }, [tableData]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Proyección Social (Posgrado) para CNA");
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
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href={`/soporte-externo?view=acreditacion-posgrado&programaId=${programaId || ''}`} passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Cuadros de Acreditación (Posgrado)
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="text-center">
          <img data-ai-hint="logo army" src="https://placehold.co/150x70.png" alt="CNA Logo" className="mx-auto mb-2 h-14 object-contain" />
          <CardTitle className="text-lg font-semibold">CONSEJO NACIONAL DE ACREDITACIÓN</CardTitle>
          <CardDescription>
            PROCESO DE ACREDITACIÓN DE PROGRAMAS ACADÉMICOS - MAESTRÍA Y DOCTORADO
            <br />
            CUADRO No. 11. PROGRAMAS, PROYECTOS O ACTIVIDADES DE PROYECCIÓN SOCIAL O EXTENSIÓN DEL PROGRAMA ACADÉMICO
            {selectedProgramaNombre && (
                <span className="block mt-1 font-semibold text-primary">
                    Programa: {selectedProgramaNombre} ({selectedProgramaNivel})
                </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!programaId && (
            <p className="text-red-600 font-semibold mb-4">No se ha seleccionado un programa de posgrado. Por favor, vuelva y seleccione uno.</p>
          )}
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
                  <TableHead colSpan={5} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugares de desarrollo donde se aplica (...)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[80px]">Acciones</TableHead>
                </TableRow>
                <TableRow>
                  {years.concat(['Promedio', 'Total']).flatMap(headerType => metrics.map(metric => (
                    <TableHead key={`${headerType}-${metric}`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[80px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>
                      {metric === 'profesores' ? 'Profesores vinculados' : metric === 'estudiantes' ? 'Estudiantes vinculados' : 'Población Atendida'}
                    </TableHead>
                  )))}
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[70px]">Todos</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[120px]">Lugar de desarrollo 1 (...)</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[120px]">Lugar de desarrollo 2 (...)</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[120px]">Lugar de desarrollo 3 (...)</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[120px]">Lugar de desarrollo N (...)</TableHead>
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
                          <Input type="number" min="0" value={row[`y${year}_${metric}` as keyof Omit<ProyeccionSocialPosgradoData, "id">] ?? ''} onChange={(e) => handleInputChange(row.id, `y${year}_${metric}` as keyof Omit<ProyeccionSocialPosgradoData, "id">, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/>
                        </TableCell>
                      )))}
                      {metrics.map(metric => (
                        <TableCell key={`promedio-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].promedio}</TableCell>
                      ))}
                      {metrics.map(metric => (
                        <TableCell key={`total-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].total}</TableCell>
                      ))}
                      <TableCell className="p-0 border text-center align-middle h-10"><Checkbox checked={row.lugarDesarrolloTodos} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'lugarDesarrolloTodos', Boolean(checked))} className="h-4 w-4 accent-primary" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo1} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo1', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo2} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo2', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo3} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo3', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                      <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrolloN} onChange={(e) => handleInputChange(row.id, 'lugarDesarrolloN', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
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
                    <TableCell key={`total-footer-${year}-${metric}`} className="py-2 px-1 border text-center text-xs align-middle">{footerTotals[metric].yearly[year]}</TableCell>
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
            <AlertTitle>Nota Aclaratoria</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>* Nombre del Programa, Proyecto o Actividad de Proyección social o extensión del Programa Académico en evaluación, con vinculación de estudiantes en su realización. Entre las actividades pueden estar, cursos de extensión, diplomados, consultorías, asesorías, entre otras.</p>
               <p>* Precise lugares de desarrollo si aplica solo para algunos lugares de desarrollo.</p>
              <p>Las celdas en azul son calculadas automáticamente.</p>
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

export default CMProyeccionSocialPosgradoPage;

