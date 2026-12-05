"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Info } from "lucide-react";
import { useState, useMemo } from "react"; // Added useMemo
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

interface ProfesorFormacionData {
  id: number;
  periodo: string;
  doctorado: number | null;
  maestria: number | null;
  primeraEspMedQuir: number | null;
  segundaEspMedQuir: number | null;
  espUniv: number | null;
  profUniv: number | null;
  tecnologico: number | null;
  tecProfesional: number | null;
  sinTitulo: number | null;
}

interface ProfesorVisitanteData {
  id: number;
  periodo: string;
  profOtrasIESNacional: number | null;
  profOtrasIESInternacional: number | null;
  profVisitantesNacional: number | null;
  profVisitantesInternacional: number | null;
}

type NumericKeysFormacion = Omit<ProfesorFormacionData, 'id' | 'periodo'>;
type NumericKeysVisitante = Omit<ProfesorVisitanteData, 'id' | 'periodo'>;

const initialRowDataFormacion: NumericKeysFormacion = {
  doctorado: null,
  maestria: null,
  primeraEspMedQuir: null,
  segundaEspMedQuir: null,
  espUniv: null,
  profUniv: null,
  tecnologico: null,
  tecProfesional: null,
  sinTitulo: null,
};

const initialRowDataVisitante: NumericKeysVisitante = {
  profOtrasIESNacional: null,
  profOtrasIESInternacional: null,
  profVisitantesNacional: null,
  profVisitantesInternacional: null,
};

const formacionHeaders = [
  "Doctorado", "Maestría", "Primera Especialidad Médico Quirúrgica", 
  "Segunda Especialidad Médico Quirúrgica", "Especialización Universitaria", 
  "Profesional Universitario", "Tecnológico", "Técnico Profesional", "Docente sin título"
];

const formacionFieldKeys: (keyof NumericKeysFormacion)[] = [
  'doctorado', 'maestria', 'primeraEspMedQuir', 'segundaEspMedQuir', 
  'espUniv', 'profUniv', 'tecnologico', 'tecProfesional', 'sinTitulo'
];

const visitanteHeaders = [
  "Nacional (Otras IES)", "Internacional (Otras IES)", 
  "Nacional (Visitantes)", "Internacional (Visitantes)"
];

const visitanteFieldKeys: (keyof NumericKeysVisitante)[] = [
  'profOtrasIESNacional', 'profOtrasIESInternacional', 
  'profVisitantesNacional', 'profVisitantesInternacional'
];

const calcularPromedioNumerico = (data: (ProfesorFormacionData | ProfesorVisitanteData)[], key: keyof NumericKeysFormacion | keyof NumericKeysVisitante): string => {
  const numericValues = data
    .map(item => (item as any)[key]) 
    .filter(val => typeof val === 'number' && !isNaN(val)) as number[];

  if (numericValues.length === 0) return "0.0";
  const sum = numericValues.reduce((acc, val) => acc + val, 0);
  const average = sum / numericValues.length;
  return average.toFixed(1);
};

const CmProfesoresResumeContraFormPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);

  useEffect(() => {
    if (programaId) {
      const programa = programasEducativosMock.find(p => p.id === programaId);
      setSelectedProgramaNombre(programa ? programa.nombre : `Programa ID: ${programaId}`);
    } else {
      setSelectedProgramaNombre(null);
    }
  }, [programaId]);


  const [tableDataTCIndefinido, setTableDataTCIndefinido] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataTCFijo11Mas, setTableDataTCFijo11Mas] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataTCFijoMenos11, setTableDataTCFijoMenos11] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataTCAdHonorem, setTableDataTCAdHonorem] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataMTIndefinido, setTableDataMTIndefinido] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataMTFijo11Mas, setTableDataMTFijo11Mas] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataMTFijoMenos11, setTableDataMTFijoMenos11] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataMTAdHonorem, setTableDataMTAdHonorem] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataHCIndefinido, setTableDataHCIndefinido] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataHCFijo11Mas, setTableDataHCFijo11Mas] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataHCFijoMenos11, setTableDataHCFijoMenos11] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataHCAdHonorem, setTableDataHCAdHonorem] = useState<ProfesorFormacionData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataFormacion)) }))
  );
  const [tableDataVisitantesOtrasIES, setTableDataVisitantesOtrasIES] = useState<ProfesorVisitanteData[]>(
    Array.from({ length: 12 }, (_, i) => ({ id: i + 1, periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`, ...JSON.parse(JSON.stringify(initialRowDataVisitante)) }))
  );


  const createHandleInputChange = <T extends ProfesorFormacionData | ProfesorVisitanteData, K extends keyof Omit<T, 'id' | 'periodo'>>(
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => (id: number, field: K, value: string) => {
    const numericValue = value === '' ? null : Number(value);
    if (numericValue !== null && (isNaN(numericValue) || !Number.isInteger(numericValue) || numericValue < 0)) {
      return;
    }
    setter(prevData =>
      prevData.map(row =>
        row.id === id ? { ...row, [field]: numericValue } : row
      )
    );
  };

  const createHandlePeriodoChange = <T extends ProfesorFormacionData | ProfesorVisitanteData>(
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => (id: number, value: string) => {
    setter(prevData =>
        prevData.map(row =>
          row.id === id ? { ...row, periodo: value } : row
        )
      );
  };

  const handleInputChangeTCIndefinido = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataTCIndefinido);
  const handlePeriodoChangeTCIndefinido = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataTCIndefinido);
  const handleInputChangeTCFijo11Mas = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataTCFijo11Mas);
  const handlePeriodoChangeTCFijo11Mas = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataTCFijo11Mas);
  const handleInputChangeTCFijoMenos11 = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataTCFijoMenos11);
  const handlePeriodoChangeTCFijoMenos11 = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataTCFijoMenos11);
  const handleInputChangeTCAdHonorem = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataTCAdHonorem);
  const handlePeriodoChangeTCAdHonorem = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataTCAdHonorem);
  const handleInputChangeMTIndefinido = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataMTIndefinido);
  const handlePeriodoChangeMTIndefinido = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataMTIndefinido);
  const handleInputChangeMTFijo11Mas = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataMTFijo11Mas);
  const handlePeriodoChangeMTFijo11Mas = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataMTFijo11Mas);
  const handleInputChangeMTFijoMenos11 = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataMTFijoMenos11);
  const handlePeriodoChangeMTFijoMenos11 = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataMTFijoMenos11);
  const handleInputChangeMTAdHonorem = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataMTAdHonorem);
  const handlePeriodoChangeMTAdHonorem = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataMTAdHonorem);
  const handleInputChangeHCIndefinido = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataHCIndefinido);
  const handlePeriodoChangeHCIndefinido = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataHCIndefinido);
  const handleInputChangeHCFijo11Mas = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataHCFijo11Mas);
  const handlePeriodoChangeHCFijo11Mas = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataHCFijo11Mas);
  const handleInputChangeHCFijoMenos11 = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataHCFijoMenos11);
  const handlePeriodoChangeHCFijoMenos11 = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataHCFijoMenos11);
  const handleInputChangeHCAdHonorem = createHandleInputChange<ProfesorFormacionData, keyof NumericKeysFormacion>(setTableDataHCAdHonorem);
  const handlePeriodoChangeHCAdHonorem = createHandlePeriodoChange<ProfesorFormacionData>(setTableDataHCAdHonorem);
  const handleInputChangeVisitantesOtrasIES = createHandleInputChange<ProfesorVisitanteData, keyof NumericKeysVisitante>(setTableDataVisitantesOtrasIES);
  const handlePeriodoChangeVisitantesOtrasIES = createHandlePeriodoChange<ProfesorVisitanteData>(setTableDataVisitantesOtrasIES);


  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Profesores – Resume Contra Form para CNA");
    console.log("Datos TC Indefinido:", {data: tableDataTCIndefinido, programaId});
    // ... log other tables
    console.log("Datos Visitantes y Otras IES:", {data: tableDataVisitantesOtrasIES, programaId});

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Profesores – Resume Contra Form para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
    setIsGenerating(false);
  };

  const createPromedioRow = <T extends ProfesorFormacionData | ProfesorVisitanteData, K extends keyof Omit<T, 'id' | 'periodo'>>(data: T[], keys: K[]) => {
    const promedioRow: { [P in K]?: string } = {};
    keys.forEach(key => {
      promedioRow[key] = calcularPromedioNumerico(data, key as any);
    });
    return promedioRow;
  }

  const promedioRowTCIndefinido = useMemo(() => createPromedioRow(tableDataTCIndefinido, formacionFieldKeys), [tableDataTCIndefinido]);
  const promedioRowTCFijo11Mas = useMemo(() => createPromedioRow(tableDataTCFijo11Mas, formacionFieldKeys), [tableDataTCFijo11Mas]);
  const promedioRowTCFijoMenos11 = useMemo(() => createPromedioRow(tableDataTCFijoMenos11, formacionFieldKeys), [tableDataTCFijoMenos11]);
  const promedioRowTCAdHonorem = useMemo(() => createPromedioRow(tableDataTCAdHonorem, formacionFieldKeys), [tableDataTCAdHonorem]);
  const promedioRowMTIndefinido = useMemo(() => createPromedioRow(tableDataMTIndefinido, formacionFieldKeys), [tableDataMTIndefinido]);
  const promedioRowMTFijo11Mas = useMemo(() => createPromedioRow(tableDataMTFijo11Mas, formacionFieldKeys), [tableDataMTFijo11Mas]);
  const promedioRowMTFijoMenos11 = useMemo(() => createPromedioRow(tableDataMTFijoMenos11, formacionFieldKeys), [tableDataMTFijoMenos11]);
  const promedioRowMTAdHonorem = useMemo(() => createPromedioRow(tableDataMTAdHonorem, formacionFieldKeys), [tableDataMTAdHonorem]);
  const promedioRowHCIndefinido = useMemo(() => createPromedioRow(tableDataHCIndefinido, formacionFieldKeys), [tableDataHCIndefinido]);
  const promedioRowHCFijo11Mas = useMemo(() => createPromedioRow(tableDataHCFijo11Mas, formacionFieldKeys), [tableDataHCFijo11Mas]);
  const promedioRowHCFijoMenos11 = useMemo(() => createPromedioRow(tableDataHCFijoMenos11, formacionFieldKeys), [tableDataHCFijoMenos11]);
  const promedioRowHCAdHonorem = useMemo(() => createPromedioRow(tableDataHCAdHonorem, formacionFieldKeys), [tableDataHCAdHonorem]);
  const promedioRowVisitantesOtrasIES = useMemo(() => createPromedioRow(tableDataVisitantesOtrasIES, visitanteFieldKeys), [tableDataVisitantesOtrasIES]);


  const renderTableSection = (
    title: string,
    subTitle: string | null,
    data: ProfesorFormacionData[],
    handleInputChangeFn: (id: number, field: keyof NumericKeysFormacion, value: string) => void,
    handlePeriodoChangeFn: (id: number, value: string) => void,
    promedioRowData: { [key in keyof NumericKeysFormacion]?: string }
  ) => (
    <div className="mb-12">
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      {subTitle && <h4 className="text-md font-medium mb-3 text-muted-foreground">{subTitle}</h4>}
      <div className="overflow-x-auto">
        <Table className="min-w-max divide-y divide-gray-200 border">
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="py-2 px-2 border text-xs font-medium uppercase tracking-wider align-middle sticky left-0 bg-muted/80 z-10 min-w-[150px]">Período por semestre anual o por Cohorte</TableHead>
              {formacionHeaders.map((header, index) => (
                <TableHead key={`${title.replace(/\s+/g, '-')}-${header.replace(/\s+/g, '-')}-${index}`} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle whitespace-nowrap min-w-[100px]">{header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white divide-y divide-gray-200">
            {data.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                  <Input type="text" value={row.periodo} onChange={(e) => handlePeriodoChangeFn(row.id, e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-center bg-transparent" placeholder="Ej: 2016-I" disabled={!programaId}/>
                </TableCell>
                {formacionFieldKeys.map(fieldKey => {
                  const value = row[fieldKey] as number | null;
                  return (
                    <TableCell key={fieldKey} className="p-0 border text-center align-middle min-w-[100px] h-10">
                      <Input type="number" min="0" step="1" value={value ?? ''} onChange={(e) => handleInputChangeFn(row.id, fieldKey, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow className="bg-muted/50 font-medium h-10">
              <TableHead className="py-2 px-2 border text-right sticky left-0 bg-muted/80 z-10 align-middle text-xs">Promedio</TableHead>
              {formacionFieldKeys.map(fieldKey => (
                <TableCell key={`avg-${fieldKey}`} className="py-2 px-1 border text-center text-xs align-middle">{promedioRowData[fieldKey]}</TableCell>
              ))}
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );

  const renderVisitantesOtrasIESTableSection = (
    title: string,
    data: ProfesorVisitanteData[],
    handleInputChangeFn: (id: number, field: keyof NumericKeysVisitante, value: string) => void,
    handlePeriodoChangeFn: (id: number, value: string) => void,
    promedioRowData: { [key in keyof NumericKeysVisitante]?: string }
  ) => (
    <div className="mb-12">
      <h3 className="text-lg font-semibold mb-3">{title}</h3>
      <div className="overflow-x-auto">
        <Table className="min-w-max divide-y divide-gray-200 border">
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead rowSpan={2} className="py-2 px-2 border text-xs font-medium uppercase tracking-wider align-middle sticky left-0 bg-muted/80 z-10 min-w-[150px]">Año / Período</TableHead>
              <TableHead colSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nº Profesores en otras IES</TableHead>
              <TableHead colSpan={2} className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nº Profesores Visitantes</TableHead>
            </TableRow>
            <TableRow>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nacional</TableHead>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Internacional</TableHead>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Nacional</TableHead>
              <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Internacional</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white divide-y divide-gray-200">
            {data.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="p-0 border sticky left-0 bg-white z-10 align-middle h-10">
                  <Input type="text" value={row.periodo} onChange={(e) => handlePeriodoChangeFn(row.id, e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-center bg-transparent" placeholder="Ej: 2016-I" disabled={!programaId}/>
                </TableCell>
                {visitanteFieldKeys.map(fieldKey => {
                  const value = row[fieldKey] as number | null;
                  return (
                    <TableCell key={fieldKey} className="p-0 border text-center align-middle min-w-[100px] h-10">
                      <Input type="number" min="0" step="1" value={value ?? ''} onChange={(e) => handleInputChangeFn(row.id, fieldKey, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent" disabled={!programaId}/>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow className="bg-muted/50 font-medium h-10">
              <TableHead className="py-2 px-2 border text-right sticky left-0 bg-muted/80 z-10 align-middle text-xs">Promedio</TableHead>
              {visitanteFieldKeys.map(fieldKey => (
                <TableCell key={`avg-${fieldKey}`} className="py-2 px-1 border text-center text-xs align-middle">{promedioRowData[fieldKey]}</TableCell>
              ))}
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );


  return (
    <div className="container pt-20">
      <div className="mb-6 flex space-x-2">
        <Link href={`/soporte-externo/acreditacion/cm-profesores-detalle?programaId=${programaId || ''}`} passHref>
          <Button variant="outline">
             Volver a Detalle Profesores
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
          <CardTitle className="text-xl">CUADRO No. 04. PROFESORES – RESUMEN VINCULACIÓN Y FORMACIÓN (CNA)</CardTitle>
          <CardDescription>
            Diligencie para los últimos 12 periodos académicos (semestrales o anuales).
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
          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-3">Nº de profesores Tiempo Completo (TC) vinculados al programa académico</h2>
            {renderTableSection( "", "Término indefinido", tableDataTCIndefinido, handleInputChangeTCIndefinido, handlePeriodoChangeTCIndefinido, promedioRowTCIndefinido )}
            {renderTableSection( "", "Término fijo (11 meses o más)", tableDataTCFijo11Mas, handleInputChangeTCFijo11Mas, handlePeriodoChangeTCFijo11Mas, promedioRowTCFijo11Mas )}
            {renderTableSection( "", "Término fijo (menos de 11 meses)", tableDataTCFijoMenos11, handleInputChangeTCFijoMenos11, handlePeriodoChangeTCFijoMenos11, promedioRowTCFijoMenos11 )}
            {renderTableSection( "", "Ad honorem", tableDataTCAdHonorem, handleInputChangeTCAdHonorem, handlePeriodoChangeTCAdHonorem, promedioRowTCAdHonorem )}
          </div>
          
          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-3">Número de profesores Medio Tiempo (MT) vinculados al programa académico</h2>
            {renderTableSection( "", "Término indefinido", tableDataMTIndefinido, handleInputChangeMTIndefinido, handlePeriodoChangeMTIndefinido, promedioRowMTIndefinido )}
            {renderTableSection( "", "Término fijo (11 meses o más)", tableDataMTFijo11Mas, handleInputChangeMTFijo11Mas, handlePeriodoChangeMTFijo11Mas, promedioRowMTFijo11Mas )}
            {renderTableSection( "", "Término fijo (menos de 11 meses)", tableDataMTFijoMenos11, handleInputChangeMTFijoMenos11, handlePeriodoChangeMTFijoMenos11, promedioRowMTFijoMenos11 )}
            {renderTableSection( "", "Ad honorem", tableDataMTAdHonorem, handleInputChangeMTAdHonorem, handlePeriodoChangeMTAdHonorem, promedioRowMTAdHonorem )}
          </div>

          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-3">Número de profesores Hora Cátedra (HC) vinculados al programa académico</h2>
            {renderTableSection( "", "Término indefinido", tableDataHCIndefinido, handleInputChangeHCIndefinido, handlePeriodoChangeHCIndefinido, promedioRowHCIndefinido )}
            {renderTableSection( "", "Término fijo (11 meses o más)", tableDataHCFijo11Mas, handleInputChangeHCFijo11Mas, handlePeriodoChangeHCFijo11Mas, promedioRowHCFijo11Mas )}
            {renderTableSection( "", "Término fijo (menos de 11 meses)", tableDataHCFijoMenos11, handleInputChangeHCFijoMenos11, handlePeriodoChangeHCFijoMenos11, promedioRowHCFijoMenos11 )}
            {renderTableSection( "", "Ad honorem", tableDataHCAdHonorem, handleInputChangeHCAdHonorem, handlePeriodoChangeHCAdHonorem, promedioRowHCAdHonorem )}
          </div>

          {renderVisitantesOtrasIESTableSection(
              "Nº Profesores en otras IES y Nº Profesores Visitantes",
              tableDataVisitantesOtrasIES,
              handleInputChangeVisitantesOtrasIES,
              handlePeriodoChangeVisitantesOtrasIES,
              promedioRowVisitantesOtrasIES
            )}


          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Instrucciones</AlertTitle>
            <AlertDescription>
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

export default CmProfesoresResumeContraFormPage;
