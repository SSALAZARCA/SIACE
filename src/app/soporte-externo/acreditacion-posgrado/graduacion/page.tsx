
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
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

// Mock data for programs - replace with actual data fetching
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría" },
  { id: "prog3", nombre: "Curso de Comando", nivel: "Educación Continuada" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar", nivel: "Especialización" },
  { id: "prog6", nombre: "Doctorado en Estudios Estratégicos", nivel: "Doctorado" },
];

interface GraduacionData {
  id: number;
  ano: string;
  periodo: string;
  matriculaTotal: number | null;
  graduadosTotal: number | null;
  graduadosAlFinalizar: number | string; // %
  graduadosMasUnPeriodo: number | string; // %
  graduadosMasDosPeriodos: number | string; // %
  graduadosMasTresPeriodos: number | string; // %
}

const calcularPorcentaje = (graduados: number | null, matricula: number | null): number | string => {
  if (matricula === null || matricula === 0 || graduados === null) {
    return "#¡DIV/0!";
  }
  return parseFloat(((graduados / matricula) * 100).toFixed(1));
};

const calcularPromedioPorcentual = (data: GraduacionData[], key: keyof Pick<GraduacionData, 'graduadosAlFinalizar' | 'graduadosMasUnPeriodo' | 'graduadosMasDosPeriodos' | 'graduadosMasTresPeriodos'>): string => {
  const validValues = data
    .map(item => {
        const val = item[key];
        return typeof val === 'number' ? val : (typeof val === 'string' && val !== "#¡DIV/0!" ? parseFloat(val) : null);
    })
    .filter(v => v !== null && !isNaN(v)) as number[];

  if (validValues.length === 0) return "#¡DIV/0!";
  const sum = validValues.reduce((acc, val) => acc + val, 0);
  return (sum / validValues.length).toFixed(1);
};

const calcularTotalNumerico = (data: GraduacionData[], key: keyof Pick<GraduacionData, 'matriculaTotal' | 'graduadosTotal'>): number => {
    return data.reduce((sum, item) => sum + (Number(item[key]) || 0), 0);
};


const CMGraduacionPosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const initialData: GraduacionData[] = useMemo(() => {
    const years = ["2016", "2017", "2018", "2019", "2020", "2021"];
    const periodos = ["I", "II"];
    let idCounter = 1;
    return years.flatMap(year =>
      periodos.map(periodo => ({
        id: idCounter++,
        ano: year,
        periodo: periodo,
        matriculaTotal: null,
        graduadosTotal: null,
        graduadosAlFinalizar: "#¡DIV/0!",
        graduadosMasUnPeriodo: "#¡DIV/0!",
        graduadosMasDosPeriodos: "#¡DIV/0!",
        graduadosMasTresPeriodos: "#¡DIV/0!",
      }))
    );
  }, []);

  const [tableData, setTableData] = useState<GraduacionData[]>(initialData);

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

  // Recalcular porcentajes cuando matriculaTotal o graduadosTotal cambian
  useEffect(() => {
    setTableData(currentData =>
      currentData.map(row => ({
        ...row,
        // Para este cuadro, los % se ingresan directamente, no se calculan desde graduadosTotal / matriculaTotal
        // Se asume que el usuario ingresará el % de graduados que finalizaron en X periodo
        // Si la lógica fuera calcularlos, sería:
        // graduadosAlFinalizar: calcularPorcentaje(row.graduadosTotal, row.matriculaTotal),
        // y así sucesivamente, pero el formato CNA parece esperar el ingreso directo de estos porcentajes.
      }))
    );
  }, [JSON.stringify(tableData.map(d => ({ mt: d.matriculaTotal, gt: d.graduadosTotal })))]);


  const handleInputChange = (
    id: number,
    field: keyof Omit<GraduacionData, 'id' | 'ano' | 'periodo'>,
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          // Para campos numéricos que pueden ser % o #¡DIV/0!
          if (field.startsWith('graduadosAlFinalizar') || field.startsWith('graduadosMas')) {
            if (value.trim().toUpperCase() === '#¡DIV/0!') {
              return { ...row, [field]: "#¡DIV/0!" };
            }
            const numericValue = value === '' ? null : parseFloat(value);
            if (numericValue !== null && (isNaN(numericValue) || numericValue < 0 || numericValue > 100)) {
              return row;
            }
            return { ...row, [field]: numericValue };
          }
          // Para campos numéricos enteros
          const numericValue = value === '' ? null : Number(value);
          if (numericValue !== null && (isNaN(numericValue) || !Number.isInteger(numericValue) || numericValue < 0)) {
            return row;
          }
          return { ...row, [field]: numericValue };
        }
        return row;
      })
    );
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Graduación (Posgrado) para CNA");
    console.log("Datos de la tabla:", { data: tableData, programaId });
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Graduación para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
    setIsGenerating(false);
  };

  const promediosYTotales = useMemo(() => {
    const result = {
      promedioMatriculaTotal: calcularPromedioPorcentual(tableData, 'graduadosAlFinalizar'), // Esto es incorrecto, promedio de una columna diferente
      promedioGraduadosTotal: calcularPromedioPorcentual(tableData, 'graduadosAlFinalizar'), // Esto es incorrecto
      promedioGraduadosAlFinalizar: calcularPromedioPorcentual(tableData, 'graduadosAlFinalizar'),
      promedioGraduadosMasUnPeriodo: calcularPromedioPorcentual(tableData, 'graduadosMasUnPeriodo'),
      promedioGraduadosMasDosPeriodos: calcularPromedioPorcentual(tableData, 'graduadosMasDosPeriodos'),
      promedioGraduadosMasTresPeriodos: calcularPromedioPorcentual(tableData, 'graduadosMasTresPeriodos'),
      totalMatricula: calcularTotalNumerico(tableData, 'matriculaTotal'),
      totalGraduados: calcularTotalNumerico(tableData, 'graduadosTotal'),
    };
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
          <img data-ai-hint="logo army" src="https://placehold.co/150x70.png" alt="CNA Logo" className="mx-auto mb-2 h-14 object-contain" />
          <CardTitle className="text-lg font-semibold">CONSEJO NACIONAL DE ACREDITACIÓN</CardTitle>
          <CardDescription>
            PROCESO DE ACREDITACIÓN PROGRAMAS ACADÉMICOS - MAESTRÍA Y DOCTORADO
            <br />
            CUADRO No. 04. ESTUDIANTES: GRADUACIÓN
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
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Año</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Período académico</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Matrícula Total</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Graduados Total</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle bg-blue-100">% de graduados al finalizar el programa</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle bg-blue-100">% de graduados más un periodo</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle bg-blue-100">% de graduados más dos periodos</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle bg-blue-100">% de graduados más tres periodos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center align-middle text-xs">{row.ano}</TableCell>
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center align-middle text-xs">{row.periodo}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.matriculaTotal ?? ''} onChange={(e) => handleInputChange(row.id, 'matriculaTotal', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.graduadosTotal ?? ''} onChange={(e) => handleInputChange(row.id, 'graduadosTotal', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 bg-blue-100"><Input type="text" value={row.graduadosAlFinalizar ?? ''} onChange={(e) => handleInputChange(row.id, 'graduadosAlFinalizar', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-blue-100" placeholder="Ej: 85.5 o #¡DIV/0!" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 bg-blue-100"><Input type="text" value={row.graduadosMasUnPeriodo ?? ''} onChange={(e) => handleInputChange(row.id, 'graduadosMasUnPeriodo', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-blue-100" placeholder="Ej: 5.0 o #¡DIV/0!" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 bg-blue-100"><Input type="text" value={row.graduadosMasDosPeriodos ?? ''} onChange={(e) => handleInputChange(row.id, 'graduadosMasDosPeriodos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-blue-100" placeholder="Ej: 3.0 o #¡DIV/0!" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 bg-blue-100"><Input type="text" value={row.graduadosMasTresPeriodos ?? ''} onChange={(e) => handleInputChange(row.id, 'graduadosMasTresPeriodos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-blue-100" placeholder="Ej: 1.5 o #¡DIV/0!" disabled={!programaId}/></TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableHead colSpan={2} className="py-2 px-2 border text-right text-xs align-middle">Promedio</TableHead>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle"></TableCell> {/* Promedio Matricula Total no aplica en formato CNA */}
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle"></TableCell> {/* Promedio Graduados Total no aplica en formato CNA */}
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promediosYTotales.promedioGraduadosAlFinalizar}{promediosYTotales.promedioGraduadosAlFinalizar !== "#¡DIV/0!" ? "%" : ""}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promediosYTotales.promedioGraduadosMasUnPeriodo}{promediosYTotales.promedioGraduadosMasUnPeriodo !== "#¡DIV/0!" ? "%" : ""}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promediosYTotales.promedioGraduadosMasDosPeriodos}{promediosYTotales.promedioGraduadosMasDosPeriodos !== "#¡DIV/0!" ? "%" : ""}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promediosYTotales.promedioGraduadosMasTresPeriodos}{promediosYTotales.promedioGraduadosMasTresPeriodos !== "#¡DIV/0!" ? "%" : ""}</TableCell>
                </TableRow>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableHead colSpan={2} className="py-2 px-2 border text-right text-xs align-middle">Total</TableHead>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promediosYTotales.totalMatricula}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promediosYTotales.totalGraduados}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100"></TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100"></TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100"></TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100"></TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>

           <Alert variant="default" className="mt-6">
             <Info className="h-4 w-4" />
             <AlertTitle>Nota</AlertTitle>
             <AlertDescription className="text-xs">
               En caso de diferentes lugares de desarrollo, diferentes nivel de formación para programa que se ofertan por Ciclo propedéutico y /o diferentes modalidades en el caso de los registros calificados Únicos, relacionar la información de manera independiente.
               Las celdas en azul son para ingresar directamente los porcentajes de graduación en los periodos indicados.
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

export default CMGraduacionPosgradoPage;

