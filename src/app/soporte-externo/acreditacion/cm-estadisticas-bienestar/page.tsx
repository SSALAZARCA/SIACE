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
import { Checkbox } from "@/components/ui/checkbox";
import { useSearchParams } from 'next/navigation';

// Mock data for programs - replace with actual data fetching if needed for display
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
  { id: "prog3", nombre: "Curso de Comando" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar" },
];


interface BienestarData {
  id: number;
  no: number;
  nombreEstrategiaServicio: string; 
  y2016_actividades: number | null;
  y2016_profesores: number | null;
  y2017_actividades: number | null;
  y2017_profesores: number | null;
  y2018_actividades: number | null;
  y2018_profesores: number | null;
  y2019_actividades: number | null;
  y2019_profesores: number | null;
  y2020_actividades: number | null;
  y2020_profesores: number | null;
  y2021_actividades: number | null;
  y2021_profesores: number | null;
  total_personas_beneficiadas: number | null; 
  lugarDesarrolloTodos: boolean; 
  lugarDesarrollo1: string;
  lugarDesarrollo2: string;
  lugarDesarrollo3: string;
  lugarDesarrolloN: string; 
}

const years = ['2016', '2017', '2018', '2019', '2020', '2021'];
const yearlyMetrics = ['actividades', 'profesores'] as const;
type YearlyMetricKey = typeof yearlyMetrics[number];

const initialRowData = (index: number): BienestarData => {
  const row: any = {
    id: Date.now() + index,
    no: index + 1,
    nombreEstrategiaServicio: `Estrategia, Programa o Servicio ${index + 1}`,
    total_personas_beneficiadas: null,
    lugarDesarrolloTodos: false,
    lugarDesarrollo1: "",
    lugarDesarrollo2: "",
    lugarDesarrollo3: "",
    lugarDesarrolloN: "",
  };
  years.forEach(year => {
    yearlyMetrics.forEach(metric => {
      row[`y${year}_${metric}`] = null;
    });
  });
  return row as BienestarData;
};

const calculateRowAggregates = (row: BienestarData) => {
  const aggregates: { [key: string]: { promedio: number | string; total_actividades: number | string; total_personas_beneficiadas?: number | string } } = {};
  
  yearlyMetrics.forEach(metric => {
    const yearlyValues = years.map(year => row[`y${year}_${metric}` as keyof Omit<BienestarData, 'id'>] as number | null).filter(v => typeof v === 'number') as number[];
    
    let promedio: number | string = "#DIV/0!";
    let total_metric_actividades: number | string = 0;

    if (yearlyValues.length > 0) {
      total_metric_actividades = yearlyValues.reduce((sum, val) => sum + val, 0);
      promedio = parseFloat((total_metric_actividades / yearlyValues.length).toFixed(1));
    } else {
      total_metric_actividades = "#DIV/0!";
    }
    aggregates[metric] = { promedio, total_actividades: total_metric_actividades };
  });
  
  const allYearlyActivities = years.flatMap(year => row[`y${year}_actividades` as keyof BienestarData] as number | null).filter(v => typeof v === 'number') as number[];
  aggregates['actividades_total_row'] = {
      promedio: aggregates['actividades']?.promedio || "#DIV/0!", 
      total_actividades: allYearlyActivities.length > 0 ? allYearlyActivities.reduce((sum, val) => sum + val, 0) : "#DIV/0!"
  };
  
  return aggregates;
};


const CmEstadisticasBienestarPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);

  const [tableData, setTableData] = useState<BienestarData[]>(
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
    field: keyof Omit<BienestarData, 'id' | 'no' | 'lugarDesarrolloTodos'>, 
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          const isNumericField = field.startsWith('y') || field === 'total_personas_beneficiadas';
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

  const handleCheckboxChange = (id: number, field: 'lugarDesarrolloTodos', checked: boolean) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: checked } : row))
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
    const totals: { [key: string]: { yearly: { [year: string]: number }; promedio: number | string; total: number | string; total_personas_beneficiadas?: number | string} } = {};
    
    yearlyMetrics.forEach(metric => {
      const yearlyTotals: { [year: string]: number } = {};
      years.forEach(year => {
        yearlyTotals[year] = tableData.reduce((sum, row) => sum + (Number(row[`y${year}_${metric}` as keyof BienestarData]) || 0), 0);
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

    const sumPersonasBeneficiadas = tableData.reduce((sum, row) => sum + (Number(row.total_personas_beneficiadas) || 0), 0);
    totals['personas_beneficiadas'] = { 
        yearly: {}, 
        promedio: "#DIV/0!", 
        total: sumPersonasBeneficiadas 
    };

    return totals;
  }, [tableData]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Estadísticas de Bienestar para CNA");
    const dataToGenerate = tableData.map(row => ({
      ...row,
      aggregates: calculateRowAggregates(row),
    }));
    console.log("Datos de la tabla (con agregados por fila):", { data: dataToGenerate, programaId });
    console.log("Totales de pie de página:", footerTotals);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Estadísticas de Bienestar para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
    setIsGenerating(false);
  };

  return (
    <div className="container pt-20">
      <div className="mb-6 flex space-x-2">
        <Link href={`/soporte-externo/acreditacion/cm-proyeccion-social?programaId=${programaId || ''}`} passHref>
            <Button variant="outline">
                Volver a CM Proyección Social
            </Button>
        </Link>
        <Link href={`/soporte-externo?view=acreditacion&programaId=${programaId || ''}`} passHref>
          <Button variant="outline">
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
            CUADRO No. 08. ESTRATEGIAS, PROGRAMAS O SERVICIOS DE BIENESTAR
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
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center sticky left-0 bg-muted/80 z-10 min-w-[250px]">ESTRATEGIAS, PROGRAMAS O SERVICIOS*</TableHead>
                  {years.map(year => (
                    <TableHead key={year} colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">{year}</TableHead>
                  ))}
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Promedio</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Total</TableHead>
                  <TableHead colSpan={5} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugares de desarrollo donde se aplica (si la estrategia aplica para todos los lugares de desarrollo marque una X en todos, si solo aplica para ciertos lugares de oferta descríbalo cada uno por columna)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[80px]">Acciones</TableHead>
                </TableRow>
                <TableRow>
                  {years.concat(['Promedio', 'Total']).flatMap(headerType => {
                    if (headerType === 'Total') {
                      return [
                        // @ts-expect-error pre-existing
                        <TableHead key={`${headerType}-actividades`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[100px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>Número de actividades realizadas</TableHead>,
                        // @ts-expect-error pre-existing
                        <TableHead key={`${headerType}-personas`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[100px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>Número de personas beneficiadas</TableHead>
                      ];
                    }
                    return yearlyMetrics.map(metric => (
                      <TableHead key={`${headerType}-${metric}`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[100px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>
                        {metric === 'actividades' ? 'Número de actividades realizadas' : 'Número de profesores'}
                      </TableHead>
                    ));
                  })}
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[80px]">Todos</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 1 en el cual se aplica</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 2 en el cual se aplica</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 3 en el cual se aplica</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo N se aplica</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => {
                  const rowAggs = calculateRowAggregates(row);
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                        <Input value={row.nombreEstrategiaServicio} onChange={(e) => handleInputChange(row.id, 'nombreEstrategiaServicio', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-left bg-transparent" placeholder={`Estrategia ${row.no}`} disabled={!programaId}/>
                      </TableCell>
                      {years.flatMap(year => yearlyMetrics.map(metric => (
                        <TableCell key={`${year}-${metric}`} className="p-0 border text-center align-middle h-10">
                          <Input type="number" min="0" value={(row as any)[`y${year}_${metric}`] ?? ''} onChange={(e) => handleInputChange(row.id, `y${year}_${metric}` as any, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/>
                        </TableCell>
                      )))}
                      <TableCell className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs['actividades']?.promedio}</TableCell>
                      <TableCell className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs['profesores']?.promedio}</TableCell>
                      <TableCell className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs['actividades_total_row']?.total_actividades}</TableCell>
                      <TableCell className="p-0 border text-center align-middle h-10 bg-blue-100">
                         <Input type="number" min="0" value={row.total_personas_beneficiadas ?? ''} onChange={(e) => handleInputChange(row.id, 'total_personas_beneficiadas', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-blue-100" disabled={!programaId}/>
                      </TableCell>
                      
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
                  {years.flatMap(year => yearlyMetrics.map(metric => (
                    <TableCell key={`total-footer-${year}-${metric}`} className="py-2 px-1 border text-center text-xs align-middle">{footerTotals[metric]?.yearly[year]}</TableCell>
                  )))}
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals['actividades']?.promedio}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals['profesores']?.promedio}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals['actividades']?.total}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotals['personas_beneficiadas']?.total}</TableCell>
                  <TableCell colSpan={6} className="py-2 px-1 border text-center text-xs align-middle"></TableCell> 
                </TableRow>
              </TableFooter>
            </Table>
          </div>
          <div className="mt-4 flex justify-start">
            <Button variant="outline" size="sm" onClick={addRow} disabled={!programaId}>
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Estrategia/Programa/Servicio
            </Button>
          </div>
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Notas Aclaratorias</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>* Relacionar las estrategias, programas y/o servicios que se ofrecen en el marco del Bienestar Universitario. Detallar para cada una de ellas el número de actividades realizadas, el número de profesores vinculados a su desarrollo y el número de personas beneficiadas (estudiantes, docentes, administrativos, otros). Para cada estrategia, programa o servicio relacionar los lugares de desarrollo donde se ofrece.</p>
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

export default CmEstadisticasBienestarPage;
