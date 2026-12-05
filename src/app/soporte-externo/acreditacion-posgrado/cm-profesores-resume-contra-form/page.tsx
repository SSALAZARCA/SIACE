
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

// Mock data for programs - replace with actual data fetching
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría" },
  { id: "prog3", nombre: "Curso de Comando", nivel: "Educación Continuada" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar", nivel: "Especialización" },
  { id: "prog6", nombre: "Doctorado en Estudios Estratégicos", nivel: "Doctorado" },
];

interface ProfesorDataRow {
  id: number;
  periodo: string;
  // Tiempo Completo (TC)
  tcIndefinidoDoc: number | null;
  tcIndefinidoMaestria: number | null;
  tcFijo11MasDoc: number | null;
  tcFijo11MasMaestria: number | null;
  tcFijoMenos11Doc: number | null;
  tcFijoMenos11Maestria: number | null;
  tcAdHonoremDoc: number | null;
  tcAdHonoremMaestria: number | null;
  // Medio Tiempo (MT)
  mtIndefinidoDoc: number | null;
  mtIndefinidoMaestria: number | null;
  mtFijo11MasDoc: number | null;
  mtFijo11MasMaestria: number | null;
  mtFijoMenos11Doc: number | null;
  mtFijoMenos11Maestria: number | null;
  mtAdHonoremDoc: number | null;
  mtAdHonoremMaestria: number | null;
  // Hora Cátedra (HC)
  hcIndefinidoDoc: number | null;
  hcIndefinidoMaestria: number | null;
  hcFijo11MasDoc: number | null;
  hcFijo11MasMaestria: number | null;
  hcFijoMenos11Doc: number | null;
  hcFijoMenos11Maestria: number | null;
  hcAdHonoremDoc: number | null;
  hcAdHonoremMaestria: number | null;
  // Otras IES y Visitantes
  otrasIESNacional: number | null;
  otrasIESInternacional: number | null;
  visitantesNacional: number | null;
  visitantesInternacional: number | null;
}

type NumericKeysProfesorData = Omit<ProfesorDataRow, 'id' | 'periodo'>;

const initialRowDataValues: NumericKeysProfesorData = {
  tcIndefinidoDoc: null, tcIndefinidoMaestria: null,
  tcFijo11MasDoc: null, tcFijo11MasMaestria: null,
  tcFijoMenos11Doc: null, tcFijoMenos11Maestria: null,
  tcAdHonoremDoc: null, tcAdHonoremMaestria: null,
  mtIndefinidoDoc: null, mtIndefinidoMaestria: null,
  mtFijo11MasDoc: null, mtFijo11MasMaestria: null,
  mtFijoMenos11Doc: null, mtFijoMenos11Maestria: null,
  mtAdHonoremDoc: null, mtAdHonoremMaestria: null,
  hcIndefinidoDoc: null, hcIndefinidoMaestria: null,
  hcFijo11MasDoc: null, hcFijo11MasMaestria: null,
  hcFijoMenos11Doc: null, hcFijoMenos11Maestria: null,
  hcAdHonoremDoc: null, hcAdHonoremMaestria: null,
  otrasIESNacional: null, otrasIESInternacional: null,
  visitantesNacional: null, visitantesInternacional: null,
};

const fieldKeysOrder: (keyof NumericKeysProfesorData)[] = [
  'tcIndefinidoDoc', 'tcIndefinidoMaestria',
  'tcFijo11MasDoc', 'tcFijo11MasMaestria',
  'tcFijoMenos11Doc', 'tcFijoMenos11Maestria',
  'tcAdHonoremDoc', 'tcAdHonoremMaestria',
  'mtIndefinidoDoc', 'mtIndefinidoMaestria',
  'mtFijo11MasDoc', 'mtFijo11MasMaestria',
  'mtFijoMenos11Doc', 'mtFijoMenos11Maestria',
  'mtAdHonoremDoc', 'mtAdHonoremMaestria',
  'hcIndefinidoDoc', 'hcIndefinidoMaestria',
  'hcFijo11MasDoc', 'hcFijo11MasMaestria',
  'hcFijoMenos11Doc', 'hcFijoMenos11Maestria',
  'hcAdHonoremDoc', 'hcAdHonoremMaestria',
  'otrasIESNacional', 'otrasIESInternacional',
  'visitantesNacional', 'visitantesInternacional',
];


const calcularPromedioNumerico = (data: ProfesorDataRow[], key: keyof NumericKeysProfesorData): string => {
  const numericValues = data
    .map(item => item[key])
    .filter(val => typeof val === 'number' && !isNaN(val)) as number[];

  if (numericValues.length === 0) return "0.0";
  const sum = numericValues.reduce((acc, val) => acc + val, 0);
  const average = sum / numericValues.length;
  return average.toFixed(1);
};

const CmProfesoresResumeContraFormPosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const [tableData, setTableData] = useState<ProfesorDataRow[]>(
    Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`,
      ...JSON.parse(JSON.stringify(initialRowDataValues)) // Deep copy
    }))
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

  const handleInputChange = (id: number, field: keyof NumericKeysProfesorData, value: string) => {
    const numericValue = value === '' ? null : Number(value);
    if (numericValue !== null && (isNaN(numericValue) || !Number.isInteger(numericValue) || numericValue < 0)) {
      return;
    }
    setTableData(prevData =>
      prevData.map(row =>
        row.id === id ? { ...row, [field]: numericValue } : row
      )
    );
  };

  const handlePeriodoChange = (id: number, value: string) => {
    setTableData(prevData =>
      prevData.map(row =>
        row.id === id ? { ...row, periodo: value } : row
      )
    );
  };

  const promedios = useMemo(() => {
    const result: { [key in keyof NumericKeysProfesorData]?: string } = {};
    fieldKeysOrder.forEach(key => {
      result[key] = calcularPromedioNumerico(tableData, key);
    });
    return result;
  }, [tableData]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Profesores – Resumen Vinculación y Formación (Posgrado) para CNA");
    console.log("Datos de la tabla:", { data: tableData, programaId });
    console.log("Promedios:", promedios);
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Profesores – Resumen (Posgrado) para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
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
            PROCESO DE ACREDITACIÓN PROGRAMAS ACADÉMICOS - MAESTRÍA Y DOCTORADO
            <br />
            CUADRO No. 06. PROFESORES – RESUMEN VINCULACIÓN Y FORMACIÓN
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
            <Table className="min-w-max divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead rowSpan={3} className="py-2 px-2 border text-xs font-medium uppercase tracking-wider align-middle sticky left-0 bg-muted/80 z-10 min-w-[150px]">Período por semestre anual o por Cohorte</TableHead>
                  <TableHead colSpan={8} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nº de profesores Tiempo Completo (TC) vinculados al programa académico</TableHead>
                  <TableHead colSpan={8} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Número de profesores Medio Tiempo (MT) vinculados al programa académico</TableHead>
                  <TableHead colSpan={8} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Número de profesores Hora Cátedra (HC) vinculados al programa académico</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nº Profesores en otras IES</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nº Profesores Visitantes</TableHead>
                </TableRow>
                <TableRow>
                  {Array(3).fill(null).map((_, groupIndex) => (
                    <>
                      <TableHead colSpan={2} key={`ti-${groupIndex}`} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Término indefinido</TableHead>
                      <TableHead colSpan={2} key={`tf11-${groupIndex}`} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Término fijo (11 meses o más)</TableHead>
                      <TableHead colSpan={2} key={`tfm11-${groupIndex}`} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Término fijo (menos de 11 meses)</TableHead>
                      <TableHead colSpan={2} key={`ah-${groupIndex}`} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Ad honorem</TableHead>
                    </>
                  ))}
                  <TableHead rowSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nacional</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Internacional</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nacional</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Internacional</TableHead>
                </TableRow>
                <TableRow>
                  {Array(3 * 4).fill(null).map((_, subIndex) => (
                    <>
                      <TableHead key={`doc-${subIndex}`} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Doctorado</TableHead>
                      <TableHead key={`mae-${subIndex}`} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Maestría</TableHead>
                    </>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                      <Input type="text" value={row.periodo} onChange={(e) => handlePeriodoChange(row.id, e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-center bg-transparent" placeholder="Ej: 2016-I" disabled={!programaId}/>
                    </TableCell>
                    {fieldKeysOrder.map(fieldKey => (
                      <TableCell key={fieldKey} className="p-0 border text-center align-middle min-w-[80px] h-10">
                        <Input type="number" min="0" step="1" value={(row[fieldKey] as number | null) ?? ''} onChange={(e) => handleInputChange(row.id, fieldKey, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableHead className="py-2 px-2 border text-right sticky left-0 bg-muted/80 z-10 align-middle text-xs">Promedio</TableHead>
                  {fieldKeysOrder.map(fieldKey => (
                    <TableCell key={`avg-${fieldKey}`} className="py-2 px-1 border text-center text-xs align-middle">{promedios[fieldKey]}</TableCell>
                  ))}
                </TableRow>
              </TableFooter>
            </Table>
          </div>

          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Instrucciones</AlertTitle>
            <AlertDescription className="text-xs">
              Diligencie la información para los últimos 12 periodos académicos (o el número de periodos que tenga el programa si es menor), discriminando por periodo académico (semestral o anual según corresponda).
              Las celdas deben contener el número de profesores que cumplen con la condición para cada periodo. Ingrese 0 si no hay profesores para una categoría o deje vacío si el dato no está disponible. Los promedios se calculan sobre los valores ingresados.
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

export default CmProfesoresResumeContraFormPosgradoPage;
