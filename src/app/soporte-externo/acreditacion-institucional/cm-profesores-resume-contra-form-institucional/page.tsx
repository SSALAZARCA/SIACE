
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Info } from "lucide-react";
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

const CMProfesoresResumeInstitucionalPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  
  const createInitialTableData = <T extends ProfesorFormacionData | ProfesorVisitanteData>(initialRow: Omit<T, 'id' | 'periodo'>): T[] => {
    return Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      periodo: `${2016 + Math.floor(i / 2)}-${i % 2 === 0 ? 'I' : 'II'}`,
      ...JSON.parse(JSON.stringify(initialRow)) // Deep copy to avoid shared references
    } as T));
  };

  const [tableDataTCIndefinido, setTableDataTCIndefinido] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataTCFijo11Mas, setTableDataTCFijo11Mas] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataTCFijoMenos11, setTableDataTCFijoMenos11] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataTCAdHonorem, setTableDataTCAdHonorem] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  
  const [tableDataMTIndefinido, setTableDataMTIndefinido] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataMTFijo11Mas, setTableDataMTFijo11Mas] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataMTFijoMenos11, setTableDataMTFijoMenos11] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataMTAdHonorem, setTableDataMTAdHonorem] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));

  const [tableDataHCIndefinido, setTableDataHCIndefinido] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataHCFijo11Mas, setTableDataHCFijo11Mas] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataHCFijoMenos11, setTableDataHCFijoMenos11] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  const [tableDataHCAdHonorem, setTableDataHCAdHonorem] = useState<ProfesorFormacionData[]>(createInitialTableData(initialRowDataFormacion));
  
  const [tableDataVisitantesOtrasIES, setTableDataVisitantesOtrasIES] = useState<ProfesorVisitanteData[]>(createInitialTableData(initialRowDataVisitante));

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

  // Handlers for Formacion Tables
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
  
  // Handler for Visitantes/Otras IES Table
  const handleInputChangeVisitantesOtrasIES = createHandleInputChange<ProfesorVisitanteData, keyof NumericKeysVisitante>(setTableDataVisitantesOtrasIES);
  const handlePeriodoChangeVisitantesOtrasIES = createHandlePeriodoChange<ProfesorVisitanteData>(setTableDataVisitantesOtrasIES);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Profesores – Resumen Vinculación y Formación (Institucional) para CNA");
    console.log("TC Indefinido:", tableDataTCIndefinido);
    console.log("TC Fijo 11+:", tableDataTCFijo11Mas);
    console.log("TC Fijo <11:", tableDataTCFijoMenos11);
    console.log("TC Ad Honorem:", tableDataTCAdHonorem);
    console.log("MT Indefinido:", tableDataMTIndefinido);
    console.log("MT Fijo 11+:", tableDataMTFijo11Mas);
    console.log("MT Fijo <11:", tableDataMTFijoMenos11);
    console.log("MT Ad Honorem:", tableDataMTAdHonorem);
    console.log("HC Indefinido:", tableDataHCIndefinido);
    console.log("HC Fijo 11+:", tableDataHCFijo11Mas);
    console.log("HC Fijo <11:", tableDataHCFijoMenos11);
    console.log("HC Ad Honorem:", tableDataHCAdHonorem);
    console.log("Visitantes/Otras IES:", tableDataVisitantesOtrasIES);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro Maestro de Profesores (Institucional) – Resumen Vinculación y Formación generado (simulado).");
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
                  <Input type="text" value={row.periodo} onChange={(e) => handlePeriodoChangeFn(row.id, e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-center bg-transparent" placeholder="Ej: 2016-I"/>
                </TableCell>
                {formacionFieldKeys.map(fieldKey => {
                  const value = row[fieldKey] as number | null;
                  return (
                    <TableCell key={fieldKey} className="p-0 border text-center align-middle min-w-[100px] h-10">
                      <Input type="number" min="0" step="1" value={value ?? ''} onChange={(e) => handleInputChangeFn(row.id, fieldKey, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/>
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
                  <Input type="text" value={row.periodo} onChange={(e) => handlePeriodoChangeFn(row.id, e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 text-center bg-transparent" placeholder="Ej: 2016-I"/>
                </TableCell>
                {visitanteFieldKeys.map(fieldKey => {
                  const value = row[fieldKey] as number | null;
                  return (
                    <TableCell key={fieldKey} className="p-0 border text-center align-middle min-w-[100px] h-10">
                      <Input type="number" min="0" step="1" value={value ?? ''} onChange={(e) => handleInputChangeFn(row.id, fieldKey, e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"/>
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
            CUADRO No. 05. PROFESORES DE LA INSTITUCIÓN - RESUMEN VINCULACIÓN Y FORMACIÓN
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-3">Nº de profesores Tiempo Completo (TC) vinculados a la Institución</h2>
            {renderTableSection( "TC - Término Indefinido", "Término indefinido", tableDataTCIndefinido, handleInputChangeTCIndefinido, handlePeriodoChangeTCIndefinido, promedioRowTCIndefinido )}
            {renderTableSection( "TC - Término Fijo 11+", "Término fijo (11 meses o más)", tableDataTCFijo11Mas, handleInputChangeTCFijo11Mas, handlePeriodoChangeTCFijo11Mas, promedioRowTCFijo11Mas )}
            {renderTableSection( "TC - Término Fijo <11", "Término fijo (menos de 11 meses)", tableDataTCFijoMenos11, handleInputChangeTCFijoMenos11, handlePeriodoChangeTCFijoMenos11, promedioRowTCFijoMenos11 )}
            {renderTableSection( "TC - Ad Honorem", "Ad honorem", tableDataTCAdHonorem, handleInputChangeTCAdHonorem, handlePeriodoChangeTCAdHonorem, promedioRowTCAdHonorem )}
          </div>
          
          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-3">Número de profesores Medio Tiempo (MT) vinculados a la Institución</h2>
            {renderTableSection( "MT - Término Indefinido", "Término indefinido", tableDataMTIndefinido, handleInputChangeMTIndefinido, handlePeriodoChangeMTIndefinido, promedioRowMTIndefinido )}
            {renderTableSection( "MT - Término Fijo 11+", "Término fijo (11 meses o más)", tableDataMTFijo11Mas, handleInputChangeMTFijo11Mas, handlePeriodoChangeMTFijo11Mas, promedioRowMTFijo11Mas )}
            {renderTableSection( "MT - Término Fijo <11", "Término fijo (menos de 11 meses)", tableDataMTFijoMenos11, handleInputChangeMTFijoMenos11, handlePeriodoChangeMTFijoMenos11, promedioRowMTFijoMenos11 )}
            {renderTableSection( "MT - Ad Honorem", "Ad honorem", tableDataMTAdHonorem, handleInputChangeMTAdHonorem, handlePeriodoChangeMTAdHonorem, promedioRowMTAdHonorem )}
          </div>

          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-3">Número de profesores Hora Cátedra (HC) vinculados a la Institución</h2>
            {renderTableSection( "HC - Término Indefinido", "Término indefinido", tableDataHCIndefinido, handleInputChangeHCIndefinido, handlePeriodoChangeHCIndefinido, promedioRowHCIndefinido )}
            {renderTableSection( "HC - Término Fijo 11+", "Término fijo (11 meses o más)", tableDataHCFijo11Mas, handleInputChangeHCFijo11Mas, handlePeriodoChangeHCFijo11Mas, promedioRowHCFijo11Mas )}
            {renderTableSection( "HC - Término Fijo <11", "Término fijo (menos de 11 meses)", tableDataHCFijoMenos11, handleInputChangeHCFijoMenos11, handlePeriodoChangeHCFijoMenos11, promedioRowHCFijoMenos11 )}
            {renderTableSection( "HC - Ad Honorem", "Ad honorem", tableDataHCAdHonorem, handleInputChangeHCAdHonorem, handlePeriodoChangeHCAdHonorem, promedioRowHCAdHonorem )}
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
            <AlertDescription className="text-xs">
              Diligencie la información para los últimos 12 periodos académicos (o el número de periodos que tenga la institución si es menor), discriminando por periodo académico (semestral o anual según corresponda).
              Las celdas deben contener el número de profesores que cumplen con la condición para cada periodo. Ingrese 0 si no hay profesores para una categoría o deje vacío si el dato no está disponible. Los promedios se calculan sobre los valores ingresados.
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

export default CMProfesoresResumeInstitucionalPage;

    
