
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

interface EstudianteInstitucionalData {
  id: number;
  ano: string; // Año (e.g., "2016")
  periodo: string; // I o II
  inscritos: number | null;
  admitidos: number | null;
  tasaSelectividad: number | string; 
  matriculaTotalInstitucion: number | null;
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
    return "#DIV/0!";
  }
  return parseFloat(((admitidos / inscritos) * 100).toFixed(1));
};

const calcularTasaAbsorcion = (matriculadosPrimer: number | null, admitidos: number | null): number | string => {
  if (admitidos === null || admitidos === 0 || matriculadosPrimer === null) {
    return "#DIV/0!";
  }
  return parseFloat(((matriculadosPrimer / admitidos) * 100).toFixed(1));
};

const calcularPromedio = (data: EstudianteInstitucionalData[], key: keyof Omit<EstudianteInstitucionalData, 'id' | 'ano' | 'periodo'>): number | string => {
  const validValues = data
    .map(item => item[key])
    .filter(value => typeof value === 'number') as number[]; 

  if (validValues.length === 0) {
     if (key === 'tasaSelectividad' || key === 'tasaAbsorcion') {
         const allDiv0 = data.every(item => item[key] === "#DIV/0!");
         if (allDiv0) return "#DIV/0!";
     }
     // For numeric sums/counts, return 0 if no valid data
     if (['inscritos', 'admitidos', 'matriculaTotalInstitucion', 'matriculadosPrimerCurso', 'nTotalGraduados', 'movilidadSalienteNacional', 'movilidadSalienteInternacional', 'movilidadEntranteNacional', 'movilidadEntranteInternacional'].includes(key)) {
       return 0;
     }
     return "#DIV/0!";
  }
  const sum = validValues.reduce((acc, val) => acc + val, 0);
  return parseFloat((sum / validValues.length).toFixed(1));
};

const CMEstudiantesInstitucionalPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [lugarDesarrollo, setLugarDesarrollo] = useState<string>(""); // State for Lugar de desarrollo

  const initialData: EstudianteInstitucionalData[] = useMemo(() => {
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
        tasaSelectividad: "#DIV/0!",
        matriculaTotalInstitucion: null,
        matriculadosPrimerCurso: null,
        tasaAbsorcion: "#DIV/0!",
        nTotalGraduados: null,
        movilidadSalienteNacional: null,
        movilidadSalienteInternacional: null,
        movilidadEntranteNacional: null,
        movilidadEntranteInternacional: null,
      }))
    );
  }, []);
  
  const [tableData, setTableData] = useState<EstudianteInstitucionalData[]>(initialData);

  useEffect(() => {
    setTableData(currentData =>
      currentData.map(row => ({
        ...row,
        tasaSelectividad: calcularTasaSelectividad(row.admitidos, row.inscritos),
        tasaAbsorcion: calcularTasaAbsorcion(row.matriculadosPrimerCurso, row.admitidos),
      }))
    );
  }, [
    JSON.stringify(tableData.map(d => ({ insc: d.inscritos, adm: d.admitidos, matP: d.matriculadosPrimerCurso }))) 
  ]);

 const handleInputChange = (id: number, field: keyof Omit<EstudianteInstitucionalData, 'id' | 'ano' | 'periodo' | 'tasaSelectividad' | 'tasaAbsorcion'>, value: string) => {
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
    console.log("Generando Cuadro Maestro de Estudiantes (Institucional) para CNA");
    console.log("Datos de la tabla:", { data: tableData, lugarDesarrollo });

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Estudiantes (Institucional) generado (simulado).`);
    setIsGenerating(false);
  };

  const promedios = useMemo(() => ({
    inscritos: calcularPromedio(tableData, 'inscritos'),
    admitidos: calcularPromedio(tableData, 'admitidos'),
    tasaSelectividad: calcularPromedio(tableData, 'tasaSelectividad'),
    matriculaTotalInstitucion: calcularPromedio(tableData, 'matriculaTotalInstitucion'),
    matriculadosPrimerCurso: calcularPromedio(tableData, 'matriculadosPrimerCurso'),
    tasaAbsorcion: calcularPromedio(tableData, 'tasaAbsorcion'),
    nTotalGraduados: calcularPromedio(tableData, 'nTotalGraduados'),
    movilidadSalienteNacional: calcularPromedio(tableData, 'movilidadSalienteNacional'),
    movilidadSalienteInternacional: calcularPromedio(tableData, 'movilidadSalienteInternacional'),
    movilidadEntranteNacional: calcularPromedio(tableData, 'movilidadEntranteNacional'),
    movilidadEntranteInternacional: calcularPromedio(tableData, 'movilidadEntranteInternacional'),
  }), [tableData]);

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
          {/* <img data-ai-hint="logo army" src="https://placehold.co/150x50.png" alt="CNA Logo" className="mx-auto mb-2 h-12 object-contain" /> */}
          <CardTitle className="text-lg font-semibold">CONSEJO NACIONAL DE ACREDITACIÓN</CardTitle>
          <CardDescription>
            PROCESO DE ACREDITACIÓN INSTITUCIONAL
            <br />
            CUADRO No. 03. ESTUDIANTES: MATRICULADOS, ABSORCIÓN Y MOVILIDAD
             <div className="mt-2">
                <label htmlFor="lugarDesarrollo" className="mr-2 text-sm font-medium">Lugar de desarrollo:</label>
                <Input 
                    id="lugarDesarrollo" 
                    value={lugarDesarrollo} 
                    onChange={(e) => setLugarDesarrollo(e.target.value)} 
                    placeholder="(solamente en los casos que aplique)" 
                    className="inline-flex w-auto max-w-xs text-sm"
                />
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-full divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Año (1)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Período académico</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Inscritos</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Admitidos</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Tasa de selectividad</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Matriculados</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">Tasa de absorción</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nº Total de Graduados</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Total Estudiantes en movilidad saliente</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Total Estudiantes en movilidad entrante</TableHead>
                </TableRow>
                 <TableRow>
                   <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Matrícula Total de la Institución</TableHead>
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
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center align-middle">{row.ano}</TableCell> 
                    <TableCell className="py-1 px-2 whitespace-nowrap border text-center align-middle">{row.periodo}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.inscritos ?? ''} onChange={(e) => handleInputChange(row.id, 'inscritos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.admitidos ?? ''} onChange={(e) => handleInputChange(row.id, 'admitidos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="py-2 px-2 whitespace-nowrap border bg-blue-100 text-center text-sm font-medium align-middle">{row.tasaSelectividad}{typeof row.tasaSelectividad === 'number' ? '%' : ''}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.matriculaTotalInstitucion ?? ''} onChange={(e) => handleInputChange(row.id, 'matriculaTotalInstitucion', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.matriculadosPrimerCurso ?? ''} onChange={(e) => handleInputChange(row.id, 'matriculadosPrimerCurso', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="py-2 px-2 whitespace-nowrap border bg-blue-100 text-center text-sm font-medium align-middle">{row.tasaAbsorcion}{typeof row.tasaAbsorcion === 'number' ? '%' : ''}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.nTotalGraduados ?? ''} onChange={(e) => handleInputChange(row.id, 'nTotalGraduados', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadSalienteNacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadSalienteNacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadSalienteInternacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadSalienteInternacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadEntranteNacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadEntranteNacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" step="1" value={row.movilidadEntranteInternacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadEntranteInternacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/></TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableHead colSpan={2} className="py-2 px-2 border text-right text-xs align-middle">Promedio</TableHead> 
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.inscritos}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.admitidos}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promedios.tasaSelectividad}{typeof promedios.tasaSelectividad === 'number' ? '%' : ''}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.matriculaTotalInstitucion}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle">{promedios.matriculadosPrimerCurso}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promedios.tasaAbsorcion}{typeof promedios.tasaAbsorcion === 'number' ? '%' : ''}</TableCell>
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
             <AlertTitle>Notas Aclaratorias</AlertTitle>
             <AlertDescription className="text-xs space-y-1">
                <p>(1) Tasa de deserción en sistemas internos de la IES</p>
                <p>(2) Porcentaje de estudiantes matriculados a primer semestre que terminaron el Programa académico</p>
                <p>(3) Duplicar el presente cuadro para relacionar la matricula por cada uno de los niveles de formación que la institución oferte</p>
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

export default CMEstudiantesInstitucionalPage;
