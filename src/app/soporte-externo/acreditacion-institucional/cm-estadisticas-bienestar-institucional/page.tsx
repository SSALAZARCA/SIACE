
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

interface EstrategiaBienestarData {
  id: number;
  no: number;
  nombreEstrategia: string;
  y2016_actividades: number | null;
  y2016_poblacion: number | null;
  y2017_actividades: number | null;
  y2017_poblacion: number | null;
  y2018_actividades: number | null;
  y2018_poblacion: number | null;
  y2019_actividades: number | null;
  y2019_poblacion: number | null;
  y2020_actividades: number | null;
  y2020_poblacion: number | null;
  y2021_actividades: number | null;
  y2021_poblacion: number | null;
  lugarDesarrollo1: string;
  lugarDesarrollo2: string;
  lugarDesarrollo3: string;
  lugarDesarrolloAdicional: string;
  observacionesDesempeno: string;
}

const years = ['2016', '2017', '2018', '2019', '2020', '2021'];
const metricsBienestar = ['actividades', 'poblacion'] as const;
type MetricBienestarKey = typeof metricsBienestar[number];

const initialRowDataBienestar = (index: number): EstrategiaBienestarData => {
  const row: any = {
    id: Date.now() + index,
    no: index + 1,
    nombreEstrategia: `Estrategia ${index + 1}`,
    lugarDesarrollo1: "",
    lugarDesarrollo2: "",
    lugarDesarrollo3: "",
    lugarDesarrolloAdicional: "",
    observacionesDesempeno: "",
  };
  years.forEach(year => {
    metricsBienestar.forEach(metric => {
      row[`y${year}_${metric}`] = null;
    });
  });
  return row as EstrategiaBienestarData;
};

const calculateRowAggregatesBienestar = (row: EstrategiaBienestarData) => {
  const aggregates: { [key: string]: { promedio: number | string; total: number | string } } = {};
  metricsBienestar.forEach(metric => {
    const yearlyValues = years.map(year => row[`y${year}_${metric}` as keyof Omit<EstrategiaBienestarData, 'id'>] as number | null).filter(v => typeof v === 'number') as number[];
    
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

const CMEstadisticasBienestarInstitucionalPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  const [dataEstudiantes, setDataEstudiantes] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowDataBienestar(i * 100 + 1)));
  const [dataProfesores, setDataProfesores] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowDataBienestar(i * 100 + 201)));
  const [dataAdministrativos, setDataAdministrativos] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowDataBienestar(i * 100 + 401)));
  const [dataActividadesMasivas, setDataActividadesMasivas] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowDataBienestar(i * 100 + 601)));

  const createHandleInputChange = (
    setter: React.Dispatch<React.SetStateAction<EstrategiaBienestarData[]>>
  ) => (id: number, field: keyof Omit<EstrategiaBienestarData, 'id' | 'no'>, value: string) => {
    setter(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          const isNumericField = field.startsWith('y') && (field.includes('actividades') || field.includes('poblacion'));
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

  const createAddRow = (setter: React.Dispatch<React.SetStateAction<EstrategiaBienestarData[]>>, currentLength: number) => () => {
    setter(prevData => [
      ...prevData,
      initialRowDataBienestar( (currentLength > 0 ? Math.max(...prevData.map(r => r.id)) + 1 : Date.now()) ) // Ensure unique ID
    ]);
  };

  const createRemoveRow = (setter: React.Dispatch<React.SetStateAction<EstrategiaBienestarData[]>>) => (id: number) => {
    setter(prevData => prevData.filter(row => row.id !== id).map((row, index) => ({ ...row, no: index + 1 })));
  };
  
  const createFooterTotals = (data: EstrategiaBienestarData[]) => {
    const totals: { [key: string]: { yearly: { [year: string]: number }; promedio: number | string; total: number | string } } = {};
    metricsBienestar.forEach(metric => {
      const yearlyTotals: { [year: string]: number } = {};
      years.forEach(year => {
        yearlyTotals[year] = data.reduce((sum, row) => sum + (Number(row[`y${year}_${metric}` as keyof EstrategiaBienestarData]) || 0), 0);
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
  };


  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Estadísticas de Bienestar (Institucional) para CNA");
    const dataToGenerate = {
      estudiantes: dataEstudiantes.map(row => ({ ...row, aggregates: calculateRowAggregatesBienestar(row) })),
      profesores: dataProfesores.map(row => ({ ...row, aggregates: calculateRowAggregatesBienestar(row) })),
      administrativos: dataAdministrativos.map(row => ({ ...row, aggregates: calculateRowAggregatesBienestar(row) })),
      actividadesMasivas: dataActividadesMasivas.map(row => ({ ...row, aggregates: calculateRowAggregatesBienestar(row) })),
    };
    console.log("Datos de las tablas:", dataToGenerate);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro Maestro de Estadísticas de Bienestar (Institucional) generado (simulado).");
    setIsGenerating(false);
  };

  const renderBienestarTable = (
    title: string,
    data: EstrategiaBienestarData[],
    handleInputChangeFn: (id: number, field: keyof Omit<EstrategiaBienestarData, 'id' | 'no'>, value: string) => void,
    addRowFn: () => void,
    removeRowFn: (id: number) => void,
    footerTotalsData: { [key: string]: { yearly: { [year: string]: number }; promedio: number | string; total: number | string } },
    poblacionLabel: string
  ) => (
    <div className="mb-12">
      <h3 className="text-lg font-semibold mb-3 text-center">{title}</h3>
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
              <TableHead colSpan={5} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugares de desarrollo donde se aplica (...)</TableHead>
              <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[80px]">Acciones</TableHead>
            </TableRow>
            <TableRow>
              {years.concat(['Promedio', 'Total']).flatMap(headerType => metricsBienestar.map(metric => (
                <TableHead key={`${headerType}-${metric}`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[100px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>
                  {metric === 'actividades' ? 'Número de actividades realizadas' : `Número de ${poblacionLabel} beneficiados`}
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
            {data.map((row) => {
              const rowAggs = calculateRowAggregatesBienestar(row);
              return (
                <TableRow key={row.id}>
                  <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                    <Input value={row.nombreEstrategia} onChange={(e) => handleInputChangeFn(row.id, 'nombreEstrategia', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-left bg-transparent" placeholder={`Estrategia ${row.no}`}/>
                  </TableCell>
                  {years.flatMap(year => metricsBienestar.map(metric => (
                    <TableCell key={`${year}-${metric}`} className="p-0 border text-center align-middle h-10">
                      {/* @ts-expect-error pre-existing */}
                      <Input type="number" min="0" value={row[`y${year}_${metric}` as keyof Omit<EstrategiaBienestarData, "id">] ?? ''} onChange={(e) => handleInputChangeFn(row.id, `y${year}_${metric}` as keyof Omit<EstrategiaBienestarData, "id">, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/>
                    </TableCell>
                  )))}
                  {metricsBienestar.map(metric => (
                    <TableCell key={`promedio-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].promedio}</TableCell>
                  ))}
                  {metricsBienestar.map(metric => (
                    <TableCell key={`total-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].total}</TableCell>
                  ))}
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo1} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrollo1', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo2} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrollo2', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo3} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrollo3', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrolloAdicional} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrolloAdicional', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.observacionesDesempeno} onChange={(e) => handleInputChangeFn(row.id, 'observacionesDesempeno', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                  <TableCell className="p-0 border text-center align-middle h-10">
                    <Button variant="ghost" size="icon" onClick={() => removeRowFn(row.id)} aria-label="Eliminar Fila" className="h-8 w-8">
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
              {years.flatMap(year => metricsBienestar.map(metric => (
                <TableCell key={`total-${year}-${metric}`} className="py-2 px-1 border text-center text-xs align-middle">{footerTotalsData[metric].yearly[year]}</TableCell>
              )))}
              {metricsBienestar.map(metric => (
                <TableCell key={`total-promedio-${metric}`} className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotalsData[metric].promedio}</TableCell>
              ))}
              {metricsBienestar.map(metric => (
                <TableCell key={`total-total-${metric}`} className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{footerTotalsData[metric].total}</TableCell>
              ))}
              <TableCell colSpan={5} className="py-2 px-1 border text-center text-xs align-middle"></TableCell> 
              <TableCell className="py-2 px-1 border"></TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
      <div className="mt-4 flex justify-start">
        <Button variant="outline" size="sm" onClick={addRowFn}>
          <PlusCircle className="mr-2 h-4 w-4" /> Añadir Estrategia/Programa/Servicio
        </Button>
      </div>
    </div>
  );
  
  const footerTotalsEstudiantes = createFooterTotals(dataEstudiantes);
  const footerTotalsProfesores = createFooterTotals(dataProfesores);
  const footerTotalsAdministrativos = createFooterTotals(dataAdministrativos);
  const footerTotalsActividadesMasivas = createFooterTotals(dataActividadesMasivas);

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
            CUADRO No. 09. ESTRATEGIAS, PROGRAMAS O SERVICIOS DE BIENESTAR
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderBienestarTable("ESTUDIANTES", dataEstudiantes, createHandleInputChange(setDataEstudiantes), createAddRow(setDataEstudiantes, dataEstudiantes.length), createRemoveRow(setDataEstudiantes), footerTotalsEstudiantes, "estudiantes")}
          {renderBienestarTable("PROFESORES", dataProfesores, createHandleInputChange(setDataProfesores), createAddRow(setDataProfesores, dataProfesores.length), createRemoveRow(setDataProfesores), footerTotalsProfesores, "profesores")}
          {renderBienestarTable("PERSONAL ADMINISTRATIVO", dataAdministrativos, createHandleInputChange(setDataAdministrativos), createAddRow(setDataAdministrativos, dataAdministrativos.length), createRemoveRow(setDataAdministrativos), footerTotalsAdministrativos, "administrativos")}
          {renderBienestarTable("ACTIVIDADES MASIVAS DE BIENESTAR (Ferias, semanas de bienestar, etc.)", dataActividadesMasivas, createHandleInputChange(setDataActividadesMasivas), createAddRow(setDataActividadesMasivas, dataActividadesMasivas.length), createRemoveRow(setDataActividadesMasivas), footerTotalsActividadesMasivas, "personas")}
          
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Notas Aclaratorias</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>* Relacionar las estrategias, programas y/o servicios que se ofrecen en el marco del Bienestar Universitario. Detallar para cada una de ellas el número de actividades realizadas, el número de profesores vinculados a su desarrollo y el número de personas beneficiadas (estudiantes, docentes, administrativos, otros). Para cada estrategia, programa o servicio relacionar los lugares de desarrollo donde se ofrece.</p>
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

export default CMEstadisticasBienestarInstitucionalPage;

    