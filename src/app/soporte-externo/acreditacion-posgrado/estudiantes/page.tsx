
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Info } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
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

// Mock data for programs - replace with actual data fetching if needed for display
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría" },
  { id: "prog3", nombre: "Curso de Comando", nivel: "Educación Continuada" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar", nivel: "Especialización" },
  { id: "prog6", nombre: "Doctorado en Estudios Estratégicos", nivel: "Doctorado" },
];

interface EstudiantePosgradoData {
  id: number;
  ano: string; 
  periodo: string; 
  inscritos: number | null;
  admitidos: number | null;
  tasaSelectividad: number | string; 
  matriculaTotalPrograma: number | null; // Renombrado de matriculaTotalInstitucion
  matriculadosPrimerCurso: number | null; 
  tasaAbsorcion: number | string;     
  nTotalGraduados: number | null;
  movilidadSalienteNacional: number | null;
  movilidadSalienteInternacional: number | null;
  movilidadEntranteNacional: number | null;
  movilidadEntranteInternacional: number | null;
}

const calcularTasaSelectividad = (admitidos: number | null, inscritos: number | null): number | string => {
  if (inscritos === null || inscritos === 0 || admitidos === null) {
    return "#¡DIV/0!";
  }
  return parseFloat(((admitidos / inscritos) * 100).toFixed(1));
};

const calcularTasaAbsorcion = (matriculadosPrimer: number | null, admitidos: number | null): number | string => {
  if (admitidos === null || admitidos === 0 || matriculadosPrimer === null) {
    return "#¡DIV/0!";
  }
  return parseFloat(((matriculadosPrimer / admitidos) * 100).toFixed(1));
};

const calcularPromedio = (data: EstudiantePosgradoData[], key: keyof Omit<EstudiantePosgradoData, 'id' | 'ano' | 'periodo'>): string => {
  const validValues = data
    .map(item => item[key])
    .filter(value => typeof value === 'number') as number[]; 

  if (validValues.length === 0) {
     if (key === 'tasaSelectividad' || key === 'tasaAbsorcion') {
         const allDiv0 = data.every(item => item[key] === "#¡DIV/0!");
         if (allDiv0) return "#¡DIV/0!";
     }
     if (['inscritos', 'admitidos', 'matriculaTotalPrograma', 'matriculadosPrimerCurso', 'nTotalGraduados', 
          'movilidadSalienteNacional', 'movilidadSalienteInternacional', 'movilidadEntranteNacional', 'movilidadEntranteInternacional'].includes(key)) {
       return "0.0"; // Devuelve "0.0" para promedios de columnas numéricas sin datos válidos
     }
     return "#¡DIV/0!";
  }
  const sum = validValues.reduce((acc, val) => acc + val, 0);
  const average = parseFloat((sum / validValues.length).toFixed(1));
  return isNaN(average) ? "#¡DIV/0!" : average.toFixed(1);
};


const CMEstudiantesPosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const initialData: EstudiantePosgradoData[] = useMemo(() => {
    const years = ["2016", "2017", "2018", "2019", "2020", "2021"];
    const periodos = ["I", "II"];
    let idCounter = 1;
    return years.flatMap(year => 
      periodos.map(periodo => ({
        id: idCounter++,
        ano: year,
        periodo: periodo,
        inscritos: null,
        admitidos: null,
        tasaSelectividad: "#¡DIV/0!",
        matriculaTotalPrograma: null,
        matriculadosPrimerCurso: null,
        tasaAbsorcion: "#¡DIV/0!",
        nTotalGraduados: null,
        movilidadSalienteNacional: null,
        movilidadSalienteInternacional: null,
        movilidadEntranteNacional: null,
        movilidadEntranteInternacional: null,
      }))
    );
  }, []);
  
  const [tableData, setTableData] = useState<EstudiantePosgradoData[]>(initialData);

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

  useEffect(() => {
    setTableData(currentData =>
      currentData.map(row => ({
        ...row,
        tasaSelectividad: calcularTasaSelectividad(row.admitidos, row.inscritos),
        tasaAbsorcion: calcularTasaAbsorcion(row.matriculadosPrimerCurso, row.admitidos),
      }))
    );
  }, [
    // Recalculate when relevant input fields change for any row
    JSON.stringify(tableData.map(d => ({ insc: d.inscritos, adm: d.admitidos, matP: d.matriculadosPrimerCurso }))) 
  ]);

 const handleInputChange = (id: number, field: keyof Omit<EstudiantePosgradoData, 'id' | 'ano' | 'periodo' | 'tasaSelectividad' | 'tasaAbsorcion'>, value: string) => {
    const numericValue = value === '' ? null : Number(value);
    if (numericValue !== null && (isNaN(numericValue) || !Number.isInteger(numericValue) || numericValue < 0)) {
        // console.warn(`Invalid input for ${field}: must be a non-negative integer.`);
        return; // Prevent updating state with invalid input
    }

    setTableData(prevData =>
      prevData.map(row =>
        row.id === id ? { ...row, [field]: numericValue } : row
      )
    );
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Estudiantes (Posgrado) para CNA");
    console.log("Datos de la tabla:", { data: tableData, programaId });

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Estudiantes (Posgrado) para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
    setIsGenerating(false);
  };

  const promedios = useMemo(() => {
    const result: { [key: string]: string } = {};
    const keysToAverage: (keyof Omit<EstudiantePosgradoData, 'id' | 'ano' | 'periodo'>)[] = [
        'inscritos', 'admitidos', 'tasaSelectividad', 'matriculaTotalPrograma', 
        'matriculadosPrimerCurso', 'tasaAbsorcion', 'nTotalGraduados', 
        'movilidadSalienteNacional', 'movilidadSalienteInternacional', 
        'movilidadEntranteNacional', 'movilidadEntranteInternacional'
    ];
    keysToAverage.forEach(key => {
        result[key] = calcularPromedio(tableData, key);
    });
    return result;
  }, [tableData]);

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
          {/* Asumiendo que tienes un logo del CNA o de la institución */}
          <img data-ai-hint="logo army" src="https://placehold.co/150x70.png" alt="CNA Logo" className="mx-auto mb-2 h-14 object-contain" />
          <CardTitle className="text-lg font-semibold">CONSEJO NACIONAL DE ACREDITACIÓN</CardTitle>
          <CardDescription>
            PROCESO DE ACREDITACIÓN PROGRAMAS ACADÉMICOS - MAESTRÍA Y DOCTORADO
            <br />
            CUADRO No. 02. ESTUDIANTES: MATRICULADOS, ABSORCIÓN Y MOVILIDAD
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
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Año</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Período académico</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Inscritos</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Admitidos</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Tasa de selectividad</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Matriculados</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Tasa de absorción</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nº total de Graduados</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Total Estudiantes en movilidad saliente</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Total Estudiantes en movilidad entrante</TableHead>
                </TableRow>
                 <TableRow>
                   <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Matrícula Total del programa</TableHead>
                   <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Matriculados en Primer curso</TableHead>
                   <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nacional</TableHead>
                   <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Internacional</TableHead>
                   <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nacional</TableHead>
                   <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Internacional</TableHead>
                 </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center align-middle text-xs">{row.ano}</TableCell> 
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center align-middle text-xs">{row.periodo}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.inscritos ?? ''} onChange={(e) => handleInputChange(row.id, 'inscritos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.admitidos ?? ''} onChange={(e) => handleInputChange(row.id, 'admitidos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="py-2 px-2 whitespace-nowrap border bg-blue-100 text-center text-xs font-medium align-middle">{row.tasaSelectividad}{typeof row.tasaSelectividad === 'number' ? '%' : ''}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.matriculaTotalPrograma ?? ''} onChange={(e) => handleInputChange(row.id, 'matriculaTotalPrograma', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.matriculadosPrimerCurso ?? ''} onChange={(e) => handleInputChange(row.id, 'matriculadosPrimerCurso', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="py-2 px-2 whitespace-nowrap border bg-blue-100 text-center text-xs font-medium align-middle">{row.tasaAbsorcion}{typeof row.tasaAbsorcion === 'number' ? '%' : ''}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.nTotalGraduados ?? ''} onChange={(e) => handleInputChange(row.id, 'nTotalGraduados', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadSalienteNacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadSalienteNacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadSalienteInternacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadSalienteInternacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadEntranteNacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadEntranteNacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadEntranteInternacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadEntranteInternacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableHead colSpan={2} className="py-2 px-2 border text-right text-xs align-middle">Promedio</TableHead> 
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.inscritos}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.admitidos}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promedios.tasaSelectividad}{typeof promedios.tasaSelectividad === 'string' && promedios.tasaSelectividad.includes('.') ? '%' : ''}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.matriculaTotalPrograma}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.matriculadosPrimerCurso}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promedios.tasaAbsorcion}{typeof promedios.tasaAbsorcion === 'string' && promedios.tasaAbsorcion.includes('.') ? '%' : ''}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.nTotalGraduados}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.movilidadSalienteNacional}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.movilidadSalienteInternacional}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.movilidadEntranteNacional}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.movilidadEntranteInternacional}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>

           <Alert variant="default" className="mt-6">
             <Info className="h-4 w-4" />
             <AlertTitle>Nota Aclaratoria</AlertTitle>
             <AlertDescription className="text-xs">
               Esta tabla se debe diligenciar con la información de los últimos 12 periodos académicos (o el número de periodos que tenga el programa si es menor), discriminando por periodo académico (semestral o anual según corresponda). 
               Las celdas en azul son calculadas.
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

export default CMEstudiantesPosgradoPage;
