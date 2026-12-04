
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Trash2, PlusCircle, Info } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ConvenioData {
  id: number;
  no: number;
  institucion: string;
  breveObjeto: string;
  resultadosConcretos: string;
  vigenciaAnos: number | null;
  activo: boolean;
  numUsuarios: number | null;
  noAplica: boolean;
}

const initialRowData = (index: number): ConvenioData => ({
  id: Date.now() + index,
  no: index + 1,
  institucion: "",
  breveObjeto: "",
  resultadosConcretos: "",
  vigenciaAnos: null,
  activo: false,
  numUsuarios: null,
  noAplica: false,
});

const CMConveniosInstitucionalPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [conveniosNacionales, setConveniosNacionales] = useState<ConvenioData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowData(i))
  );
  const [conveniosInternacionales, setConveniosInternacionales] = useState<ConvenioData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowData(i + 100)) // Offset IDs to avoid collision
  );

  const handleInputChange = (
    id: number,
    field: keyof Omit<ConvenioData, 'id' | 'no' | 'activo' | 'noAplica'>,
    value: string,
    tableType: 'nacional' | 'internacional'
  ) => {
    const setter = tableType === 'nacional' ? setConveniosNacionales : setConveniosInternacionales;
    setter(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          if (field === 'vigenciaAnos' || field === 'numUsuarios') {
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

  const handleCheckboxChange = (
    id: number,
    field: 'activo' | 'noAplica',
    checked: boolean,
    tableType: 'nacional' | 'internacional'
  ) => {
    const setter = tableType === 'nacional' ? setConveniosNacionales : setConveniosInternacionales;
    setter(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: checked } : row))
    );
  };

  const addRow = (tableType: 'nacional' | 'internacional') => {
    const setter = tableType === 'nacional' ? setConveniosNacionales : setConveniosInternacionales;
    const currentData = tableType === 'nacional' ? conveniosNacionales : conveniosInternacionales;
    setter(prevData => [
      ...prevData,
      initialRowData(currentData.length > 0 ? Math.max(...currentData.map(r => r.id)) + 1 : (tableType === 'internacional' ? 100 : 0) )
    ]);
  };

  const removeRow = (id: number, tableType: 'nacional' | 'internacional') => {
    const setter = tableType === 'nacional' ? setConveniosNacionales : setConveniosInternacionales;
    setter(prevData => prevData.filter(row => row.id !== id).map((row, index) => ({ ...row, no: index + 1 })));
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Convenios y Alianzas Estratégicas (Institucional) para CNA");
    console.log("Convenios Nacionales:", conveniosNacionales.filter(c => c.institucion.trim() !== ""));
    console.log("Convenios Internacionales:", conveniosInternacionales.filter(c => c.institucion.trim() !== ""));
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro Maestro de Convenios (Institucional) generado (simulado).");
    setIsGenerating(false);
  };

  const renderTable = (
    title: string,
    data: ConvenioData[],
    tableType: 'nacional' | 'internacional'
  ) => (
    <div className="mb-12">
      <h3 className="text-lg font-semibold mb-3 text-center">{title}</h3>
      <div className="overflow-x-auto">
        <Table className="min-w-full divide-y divide-gray-200 border">
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">No.</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[200px]">Institución con las que se celebró el convenio</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[200px]">Breve Objeto</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[250px]">Resultados concretos: movilidad, financiación de proyectos, publicaciones, etc.</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Vigencia (años)</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Activo</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nº de usuarios</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">No Aplica</TableHead>
              <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white divide-y divide-gray-200">
            {data.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="p-0 border text-center align-middle h-10 min-w-[40px]">{row.no}</TableCell>
                <TableCell className="p-0 border align-middle h-10"><Input value={row.institucion} onChange={(e) => handleInputChange(row.id, 'institucion', e.target.value, tableType)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                <TableCell className="p-0 border align-middle h-10"><Input value={row.breveObjeto} onChange={(e) => handleInputChange(row.id, 'breveObjeto', e.target.value, tableType)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                <TableCell className="p-0 border align-middle h-10"><Input value={row.resultadosConcretos} onChange={(e) => handleInputChange(row.id, 'resultadosConcretos', e.target.value, tableType)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.vigenciaAnos ?? ''} onChange={(e) => handleInputChange(row.id, 'vigenciaAnos', e.target.value, tableType)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                <TableCell className="p-0 border text-center align-middle h-10"><Checkbox checked={row.activo} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'activo', Boolean(checked), tableType)} className="h-4 w-4 accent-primary"/></TableCell>
                <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.numUsuarios ?? ''} onChange={(e) => handleInputChange(row.id, 'numUsuarios', e.target.value, tableType)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                <TableCell className="p-0 border text-center align-middle h-10"><Checkbox checked={row.noAplica} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'noAplica', Boolean(checked), tableType)} className="h-4 w-4 accent-primary"/></TableCell>
                <TableCell className="p-0 border text-center align-middle h-10 min-w-[60px]">
                  <Button variant="ghost" size="icon" onClick={() => removeRow(row.id, tableType)} aria-label="Eliminar Fila" className="h-8 w-8">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-4 flex justify-start">
        <Button variant="outline" size="sm" onClick={() => addRow(tableType)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fila a {title.toLowerCase()}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href={`/soporte-externo?view=acreditacion-institucional`} passHref>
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
            CUADRO No.11. CONVENIOS Y ALIANZAS ESTRATÉGICAS
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderTable("CONVENIOS ACTIVOS NACIONALES DE COOPERACIÓN", conveniosNacionales, "nacional")}
          {renderTable("CONVENIOS INTERNACIONALES DE COOPERACIÓN", conveniosInternacionales, "internacional")}
          
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Notas Aclaratorias</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>En caso de diferentes lugares de desarrollo, diferentes niveles de formación para programa que se ofertan por Ciclo propedéutico y /o diferentes modalidades en el caso de los Registros Calificados Únicos, relacionar la información de manera independiente (es decir, una fila por cada combinación específica).</p>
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

export default CMConveniosInstitucionalPage;

    