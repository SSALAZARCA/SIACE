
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
];


interface EstudiantePeriodoData {
  id: number;
  periodo: string;
  inscritos: number | null;
  admitidos: number | null;
  matriculadosPrimer: number | null;
  matriculadosTotales: number | null;
  tasaSelectividad: number | string;
  tasaAbsorcion: number | string;
  graduados: number | null;
  puntajeSaberPro: number | string;
  movilidadNacionalSaliente: number | null;
  movilidadInternacionalSaliente: number | null;
  movilidadNacionalEntrante: number | null;
  movilidadInternacionalEntrante: number | null;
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

const calcularPromedio = (data: EstudiantePeriodoData[], key: keyof EstudiantePeriodoData): string => {
  if (key === 'periodo') return '';

  const validValues = data
    .map(item => item[key])
    .filter(value => typeof value === 'number') as number[];

  if (validValues.length === 0) {
     if (key === 'tasaSelectividad' || key === 'tasaAbsorcion' || key === 'puntajeSaberPro') {
         const allDiv0 = data.every(item => item[key] === "#¡DIV/0!");
         if (allDiv0) return "#¡DIV/0!";
     }
     if (['inscritos', 'admitidos', 'matriculadosPrimer', 'matriculadosTotales', 'graduados', 'movilidadNacionalSaliente', 'movilidadInternacionalSaliente', 'movilidadNacionalEntrante', 'movilidadInternacionalEntrante'].includes(key as string)) {
       return "0.0";
     }
     return "#¡DIV/0!";
  }
  const sum = validValues.reduce((acc, val) => acc + val, 0);
  const average = parseFloat((sum / validValues.length).toFixed(1));
  return isNaN(average) ? "#¡DIV/0!" : average.toFixed(1);
};


const CmEstudiantesPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);

  const [tableData, setTableData] = useState<EstudiantePeriodoData[]>(
    Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      periodo: `${2016 + Math.floor(i/2)}-${i % 2 === 0 ? 'I' : 'II'}`,
      inscritos: null,
      admitidos: null,
      matriculadosPrimer: null,
      matriculadosTotales: null,
      tasaSelectividad: "#¡DIV/0!",
      tasaAbsorcion: "#¡DIV/0!",
      graduados: null,
      puntajeSaberPro: "#¡DIV/0!",
      movilidadNacionalSaliente: null,
      movilidadInternacionalSaliente: null,
      movilidadNacionalEntrante: null,
      movilidadInternacionalEntrante: null,
    }))
  );

  useEffect(() => {
    if (programaId) {
      const programa = programasEducativosMock.find(p => p.id === programaId);
      setSelectedProgramaNombre(programa ? programa.nombre : `Programa ID: ${programaId}`);
    } else {
      setSelectedProgramaNombre(null);
    }
  }, [programaId]);

  useEffect(() => {
    setTableData(currentData =>
      currentData.map(row => ({
        ...row,
        tasaSelectividad: calcularTasaSelectividad(row.admitidos, row.inscritos),
        tasaAbsorcion: calcularTasaAbsorcion(row.matriculadosPrimer, row.admitidos),
      }))
    );
  }, [
    JSON.stringify(tableData.map(d => ({ insc: d.inscritos, adm: d.admitidos, matP: d.matriculadosPrimer })))
  ]);

 const handleInputChange = (id: number, field: keyof EstudiantePeriodoData, value: string) => {
     if (field === 'periodo') {
       setTableData(prevData =>
         prevData.map(row =>
           row.id === id ? { ...row, periodo: value } : row
         )
       );
       return;
     }

    if (field === 'puntajeSaberPro') {
        if (value.trim().toUpperCase() === '#¡DIV/0!') {
             setTableData(prevData =>
               prevData.map(row =>
                 row.id === id ? { ...row, [field]: "#¡DIV/0!" } : row
               )
             );
             return;
        }
        const numericValue = value === '' ? null : parseFloat(value);
        if (numericValue !== null && (isNaN(numericValue) || numericValue < 0)) {
            console.warn(`Invalid input for ${field}: must be a non-negative number or #¡DIV/0!.`);
            return;
        }
         {/* @ts-expect-error pre-existing */}
         setTableData(prevData =>
           prevData.map(row =>
             row.id === id ? { ...row, [field]: numericValue } : row
           )
         );
         return;
     }

    const numericValue = value === '' ? null : Number(value);
    if (numericValue !== null && (isNaN(numericValue) || !Number.isInteger(numericValue) || numericValue < 0)) {
        console.warn(`Invalid input for ${field}: must be a non-negative integer.`);
        return;
    }

    setTableData(prevData =>
      prevData.map(row =>
        row.id === id ? { ...row, [field]: numericValue } : row
      )
    );
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Estudiantes para CNA");
    console.log("Datos de la tabla:", { data: tableData, programaId });

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Estudiantes para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
    setIsGenerating(false);
  };

  const promedios = useMemo(() => {
    const result: { [key: string]: string } = {};
    const keysToAverage: (keyof EstudiantePeriodoData)[] = [
        'inscritos', 'admitidos', 'tasaSelectividad', 'matriculadosTotales', 
        'matriculadosPrimer', 'tasaAbsorcion', 'graduados', 'puntajeSaberPro',
        'movilidadNacionalSaliente', 'movilidadInternacionalSaliente', 
        'movilidadNacionalEntrante', 'movilidadInternacionalEntrante'
    ];
    keysToAverage.forEach(key => {
        result[key] = calcularPromedio(tableData, key);
    });
    return result;
  }, [tableData]);


  return (
    <div className="container pt-20">
      <div className="mb-6">
        <Link href={`/soporte-externo?view=acreditacion&programaId=${programaId || ''}`} passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Cuadros de Acreditación
          </Button>
        </Link>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
             CUADRO No. 02. ESTUDIANTES (CNA)
          </CardTitle>
          <CardDescription>
            Información de los estudiantes inscritos, admitidos, matriculados, graduados y movilidad en el programa académico.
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
                  <TableHead rowSpan={2} className="py-3 px-4 text-left text-xs font-medium uppercase tracking-wider border align-middle">Período académico</TableHead>
                  <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Inscritos</TableHead>
                  <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Admitidos</TableHead>
                  <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border bg-blue-100 align-middle">Tasa de selectividad</TableHead>
                  <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Matrícula Total del programa</TableHead>
                  <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Matriculados en Primer curso</TableHead>
                  <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border bg-blue-100 align-middle">Tasa de absorción</TableHead>
                  <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Nº total de Graduados</TableHead>
                   <TableHead rowSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border bg-blue-100 align-middle">Promedio del puntaje global del Programa en Saber Pro</TableHead>
                  <TableHead colSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Total Estudiantes en movilidad saliente</TableHead>
                  <TableHead colSpan={2} className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Total Estudiantes en movilidad entrante</TableHead>
                </TableRow>
                 <TableRow>
                   <TableHead className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Nacional</TableHead>
                   <TableHead className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Internacional</TableHead>
                   <TableHead className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Nacional</TableHead>
                   <TableHead className="py-3 px-4 text-center text-xs font-medium uppercase tracking-wider border align-middle">Internacional</TableHead>
                 </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="py-1 px-2 whitespace-nowrap border">
                      <Input
                        type="text"
                        value={row.periodo}
                        onChange={(e) => handleInputChange(row.id, 'periodo', e.target.value)}
                        className="w-24 text-sm border-none focus:ring-0 h-8 text-center"
                        placeholder="Ej: 2016-I"
                        disabled={!programaId}
                      />
                    </TableCell>
                     <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        value={row.inscritos ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'inscritos', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.admitidos ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'admitidos', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="py-2 px-4 whitespace-nowrap border bg-blue-100 text-center text-sm font-medium align-middle">{row.tasaSelectividad}{typeof row.tasaSelectividad === 'number' ? '%' : ''}</TableCell>
                     <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.matriculadosTotales ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'matriculadosTotales', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.matriculadosPrimer ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'matriculadosPrimer', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="py-2 px-4 whitespace-nowrap border bg-blue-100 text-center text-sm font-medium align-middle">{row.tasaAbsorcion}{typeof row.tasaAbsorcion === 'number' ? '%' : ''}</TableCell>
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.graduados ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'graduados', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                     <TableCell className="py-1 px-2 whitespace-nowrap border bg-blue-100 text-center">
                         <Input
                            type="text" // Changed to text to allow #¡DIV/0!
                            value={row.puntajeSaberPro ?? ''}
                            onChange={(e) => handleInputChange(row.id, 'puntajeSaberPro', e.target.value)}
                            className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                            disabled={!programaId}
                        />
                     </TableCell>
                     <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.movilidadNacionalSaliente ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'movilidadNacionalSaliente', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                     <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.movilidadInternacionalSaliente ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'movilidadInternacionalSaliente', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                     <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.movilidadNacionalEntrante ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'movilidadNacionalEntrante', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                     <TableCell className="py-1 px-2 whitespace-nowrap border text-center">
                      <Input
                        type="number"
                         min="0"
                         step="1"
                        value={row.movilidadInternacionalEntrante ?? ''}
                        onChange={(e) => handleInputChange(row.id, 'movilidadInternacionalEntrante', e.target.value)}
                        className="w-20 text-center text-sm border-none focus:ring-0 h-8"
                        disabled={!programaId}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium">
                  <TableHead colSpan={1} className="py-2 px-4 border text-right">Promedio</TableHead>
                  <TableCell className="py-2 px-4 border text-center">{promedios.inscritos}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.admitidos}</TableCell>
                  <TableCell className="py-2 px-4 border text-center bg-blue-100">{promedios.tasaSelectividad}{typeof promedios.tasaSelectividad === 'string' && promedios.tasaSelectividad.includes('.') ? '%' : ''}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.matriculadosTotales}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.matriculadosPrimer}</TableCell>
                  <TableCell className="py-2 px-4 border text-center bg-blue-100">{promedios.tasaAbsorcion}{typeof promedios.tasaAbsorcion === 'string' && promedios.tasaAbsorcion.includes('.') ? '%' : ''}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.graduados}</TableCell>
                  <TableCell className="py-2 px-4 border text-center bg-blue-100">{promedios.puntajeSaberPro}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.movilidadNacionalSaliente}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.movilidadInternacionalSaliente}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.movilidadNacionalEntrante}</TableCell>
                  <TableCell className="py-2 px-4 border text-center">{promedios.movilidadInternacionalEntrante}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>

           <Alert variant="default" className="mt-6">
             <Info className="h-4 w-4" />
             <AlertTitle>Nota Importante</AlertTitle>
             <AlertDescription>
                Esta hoja está protegida para solo digitar la información solicitada. Las celdas en azul son calculadas y no se deben editar. Asegúrese de que los datos numéricos sean enteros no negativos.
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

export default CmEstudiantesPage;
