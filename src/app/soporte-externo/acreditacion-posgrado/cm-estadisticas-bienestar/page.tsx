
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

interface EstrategiaBienestarData {
  id: number;
  no: number;
  nombreEstrategiaServicio: string;
  y2016_actividades: number | null;
  y2016_poblacion: number | null; // 'poblacion' será 'estudiantes', 'profesores', etc. según la tabla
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
  lugarDesarrolloTodos: boolean;
  lugarDesarrollo1: string;
  lugarDesarrollo2: string;
  lugarDesarrollo3: string;
  lugarDesarrolloN: string;
  // Observaciones no es explícito en la imagen pero es útil
  // observacionesDesempeno: string; 
}

const years = ['2016', '2017', '2018', '2019', '2020', '2021'];
const metricsBienestar = ['actividades', 'poblacion'] as const; // 'poblacion' es genérico aquí

const initialRowData = (index: number): EstrategiaBienestarData => {
  const row: any = {
    id: Date.now() + index,
    no: index + 1,
    nombreEstrategiaServicio: `Estrategia/Programa/Servicio ${index + 1}`,
    lugarDesarrolloTodos: false,
    lugarDesarrollo1: "",
    lugarDesarrollo2: "",
    lugarDesarrollo3: "",
    lugarDesarrolloN: "",
    // observacionesDesempeno: "",
  };
  years.forEach(year => {
    metricsBienestar.forEach(metric => {
      row[`y${year}_${metric}`] = null;
    });
  });
  return row as EstrategiaBienestarData;
};

const calculateRowAggregates = (row: EstrategiaBienestarData) => {
  const aggregates: { [key: string]: { promedio: number | string; total: number | string } } = {};
  metricsBienestar.forEach(metric => {
    const yearlyValues = years.map(year => row[`y${year}_${metric}` as keyof Omit<EstrategiaBienestarData, 'id'>] as number | null).filter(v => typeof v === 'number') as number[];
    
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

const CMEstadisticasBienestarPosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const [dataEstudiantes, setDataEstudiantes] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowData(i * 100 + 1)));
  const [dataProfesores, setDataProfesores] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowData(i * 100 + 201)));
  const [dataAdministrativos, setDataAdministrativos] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowData(i * 100 + 401)));
  const [dataActividadesMasivas, setDataActividadesMasivas] = useState<EstrategiaBienestarData[]>(Array.from({ length: 3 }, (_, i) => initialRowData(i * 100 + 601)));
  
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

  const createHandleInputChange = (
    setter: React.Dispatch<React.SetStateAction<EstrategiaBienestarData[]>>
  ) => (id: number, field: keyof Omit<EstrategiaBienestarData, 'id' | 'no' | 'lugarDesarrolloTodos'>, value: string) => {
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
  
  const createHandleCheckboxChange = (
    setter: React.Dispatch<React.SetStateAction<EstrategiaBienestarData[]>>
  ) => (id: number, field: 'lugarDesarrolloTodos', checked: boolean | "indeterminate") => {
    setter(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: Boolean(checked) } : row))
    );
  };


  const createAddRow = (setter: React.Dispatch<React.SetStateAction<EstrategiaBienestarData[]>>, currentLength: number) => () => {
    setter(prevData => [
      ...prevData,
      initialRowData( (currentLength > 0 ? Math.max(...prevData.map(r => r.id)) + 1 : Date.now()) )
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
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Estadísticas de Bienestar (Posgrado) para CNA");
    const dataToGenerate = {
      estudiantes: dataEstudiantes.map(row => ({ ...row, aggregates: calculateRowAggregates(row) })),
      profesores: dataProfesores.map(row => ({ ...row, aggregates: calculateRowAggregates(row) })),
      administrativos: dataAdministrativos.map(row => ({ ...row, aggregates: calculateRowAggregates(row) })),
      actividadesMasivas: dataActividadesMasivas.map(row => ({ ...row, aggregates: calculateRowAggregates(row) })),
    };
    console.log("Datos de las tablas:", { data: dataToGenerate, programaId });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Estadísticas de Bienestar para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
    setIsGenerating(false);
  };

  const renderBienestarTable = (
    title: string,
    data: EstrategiaBienestarData[],
    handleInputChangeFn: (id: number, field: keyof Omit<EstrategiaBienestarData, 'id' | 'no' | 'lugarDesarrolloTodos'>, value: string) => void,
    handleCheckboxChangeFn: (id: number, field: 'lugarDesarrolloTodos', checked: boolean | "indeterminate") => void,
    addRowFn: () => void,
    removeRowFn: (id: number) => void,
    footerTotalsData: { [key: string]: { yearly: { [year: string]: number }; promedio: number | string; total: number | string } },
    poblacionLabel: string // e.g., "estudiantes", "profesores"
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
              <TableHead colSpan={5} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">para todos los lugares de desarrollo marque una X en todos, si solo aplica para ciertos lugares de oferta descríbalo cada uno por columna</TableHead>
              <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[80px]">Acciones</TableHead>
            </TableRow>
            <TableRow>
              {years.concat(['Promedio', 'Total']).flatMap(headerType => metricsBienestar.map(metric => (
                <TableHead key={`${headerType}-${metric}`} className={`py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[100px] ${headerType === 'Promedio' || headerType === 'Total' ? 'bg-blue-100' : ''}`}>
                  {metric === 'actividades' ? 'Número de actividades realizadas' : `Número de ${poblacionLabel} beneficiados`}
                </TableHead>
              )))}
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[80px]">Todos</TableHead>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 1 en el cual se aplica</TableHead>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 2 en el cual se aplica</TableHead>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo 3 en el cual se aplica</TableHead>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[150px]">Lugar de desarrollo N se aplica</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white divide-y divide-gray-200">
            {data.map((row) => {
              const rowAggs = calculateRowAggregates(row);
              return (
                <TableRow key={row.id}>
                  <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                    <Input value={row.nombreEstrategiaServicio} onChange={(e) => handleInputChangeFn(row.id, 'nombreEstrategiaServicio', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-left bg-transparent" placeholder={`Estrategia ${row.no}`} disabled={!programaId}/>
                  </TableCell>
                  {years.flatMap(year => metricsBienestar.map(metric => (
                    <TableCell key={`${year}-${metric}`} className="p-0 border text-center align-middle h-10">
                      {/* @ts-expect-error pre-existing */}
                      <Input type="number" min="0" value={row[`y${year}_${metric}` as keyof Omit<EstrategiaBienestarData, "id">] ?? ''} onChange={(e) => handleInputChangeFn(row.id, `y${year}_${metric}` as keyof Omit<EstrategiaBienestarData, "id">, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/>
                    </TableCell>
                  )))}
                  {metricsBienestar.map(metric => (
                    <TableCell key={`promedio-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].promedio}</TableCell>
                  ))}
                  {metricsBienestar.map(metric => (
                    <TableCell key={`total-${metric}`} className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{rowAggs[metric].total}</TableCell>
                  ))}
                  <TableCell className="p-0 border text-center align-middle h-10"><Checkbox checked={row.lugarDesarrolloTodos} onCheckedChange={(checked) => handleCheckboxChangeFn(row.id, 'lugarDesarrolloTodos', Boolean(checked))} className="h-4 w-4 accent-primary" disabled={!programaId}/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo1} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrollo1', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo2} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrollo2', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo3} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrollo3', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                  <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrolloN} onChange={(e) => handleInputChangeFn(row.id, 'lugarDesarrolloN', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                  <TableCell className="p-0 border text-center align-middle h-10">
                    <Button variant="ghost" size="icon" onClick={() => removeRowFn(row.id)} aria-label="Eliminar Fila" className="h-8 w-8" disabled={!programaId}>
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
                <TableCell key={`total-footer-${year}-${metric}`} className="py-2 px-1 border text-center text-xs align-middle">{footerTotalsData[metric].yearly[year]}</TableCell>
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
        <Button variant="outline" size="sm" onClick={addRowFn} disabled={!programaId}>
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
            CUADRO No. 10. ESTRATEGIAS, PROGRAMAS O SERVICIOS DE BIENESTAR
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
          {renderBienestarTable("ESTUDIANTES", dataEstudiantes, createHandleInputChange(setDataEstudiantes), createHandleCheckboxChange(setDataEstudiantes), createAddRow(setDataEstudiantes, dataEstudiantes.length), createRemoveRow(setDataEstudiantes), footerTotalsEstudiantes, "estudiantes")}
          {renderBienestarTable("PROFESORES", dataProfesores, createHandleInputChange(setDataProfesores), createHandleCheckboxChange(setDataProfesores), createAddRow(setDataProfesores, dataProfesores.length), createRemoveRow(setDataProfesores), footerTotalsProfesores, "profesores")}
          {renderBienestarTable("PERSONAL ADMINISTRATIVO", dataAdministrativos, createHandleInputChange(setDataAdministrativos), createHandleCheckboxChange(setDataAdministrativos), createAddRow(setDataAdministrativos, dataAdministrativos.length), createRemoveRow(setDataAdministrativos), footerTotalsAdministrativos, "administrativos")}
          {renderBienestarTable("ACTIVIDADES MASIVAS DE BIENESTAR (Ferias, semanas de bienestar, etc.)", dataActividadesMasivas, createHandleInputChange(setDataActividadesMasivas), createHandleCheckboxChange(setDataActividadesMasivas), createAddRow(setDataActividadesMasivas, dataActividadesMasivas.length), createRemoveRow(setDataActividadesMasivas), footerTotalsActividadesMasivas, "personas")}
          
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Notas Aclaratorias</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>* Nombre de la Estrategia, Programa o Servicio ofrecido desde Bienestar Institucional con participación de la Comunidad Académica del Programa.</p>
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

export default CMEstadisticasBienestarPosgradoPage;

    