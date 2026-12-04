
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Trash2, PlusCircle, Info, CalendarIcon } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from "@/lib/utils";

interface OfertaMulticampusData {
  id: number;
  no: number;
  lugarDesarrollo: string; // Distrito-municipio
  departamento: string;
  modalidad: "" | "1" | "2" | "3" | "4"; // 1. Presencial, 2. A distancia, 3. Virtual, 4. Combinada
  categoriaDistritoMunicipio: "" | "especial" | "1" | "2" | "3" | "4" | "5" | "6";
  planRegionalizacion: "" | "si" | "no";
  lugarOfertaEsCampus: "" | "si" | "no";
  campusVirtualOFisico: "" | "Virtual" | "Físico";
  nombrePrograma: string;
  codigoSnies: string;
  estadoAcreditable: "" | "Acreditable" | "No acreditable";
  estadoAcreditado: "" | "Acreditado" | "No acreditado";
  nivelFormacion: "" | "1" | "2" | "3" | "4" | "5" | "6" | "7"; // Técnico Profesional, Tecnólogo, Profesional Universitario, Especialidad Universitaria, Especialidad Médico Quirúrgica, Maestría, Doctorado
  registroUnico: "" | "SI" | "NO";
  reconocimientoMEN: string; // Acreditación en alta calidad o Registro Calificado
  noUltimaResolucion: string;
  fechaResolucion: Date | null;
  vigenciaAnos: number | null;
  observaciones: string;
}

const initialRowDataMulticampus = (index: number): OfertaMulticampusData => ({
  id: Date.now() + index,
  no: index + 1,
  lugarDesarrollo: "",
  departamento: "",
  modalidad: "",
  categoriaDistritoMunicipio: "",
  planRegionalizacion: "",
  lugarOfertaEsCampus: "",
  campusVirtualOFisico: "",
  nombrePrograma: `Programa Ejemplo ${index + 1}`,
  codigoSnies: "",
  estadoAcreditable: "",
  estadoAcreditado: "",
  nivelFormacion: "",
  registroUnico: "",
  reconocimientoMEN: "",
  noUltimaResolucion: "",
  fechaResolucion: null,
  vigenciaAnos: null,
  observaciones: "",
});

const nivelesFormacionOptions = [
  { value: "1", label: "1. Técnico Profesional" },
  { value: "2", label: "2. Tecnólogo" },
  { value: "3", label: "3. Profesional Universitario" },
  { value: "4", label: "4. Especialidad Universitaria" },
  { value: "5", label: "5. Especialidad Médico Quirúrgica" },
  { value: "6", label: "6. Maestría de profundización o de investigación" },
  { value: "7", label: "7. Doctorado" },
];

const modalidadOptions = [
    { value: "1", label: "1. Presencial" },
    { value: "2", label: "2. A distancia" },
    { value: "3", label: "3. Virtual" },
    { value: "4", label: "4. Combinada" },
];

const categoriaDistritoOptions = [
    { value: "especial", label: "Especial" }, { value: "1", label: "1" }, { value: "2", label: "2" },
    { value: "3", label: "3" }, { value: "4", label: "4" }, { value: "5", label: "5" }, { value: "6", label: "6" }
];

const OfertaIESMulticampusPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [tableData, setTableData] = useState<OfertaMulticampusData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowDataMulticampus(i))
  );

  const handleInputChange = (
    id: number,
    field: keyof Omit<OfertaMulticampusData, 'id' | 'no' | 'fechaResolucion' | 'vigenciaAnos' | 'modalidad' | 'categoriaDistritoMunicipio' | 'planRegionalizacion' | 'lugarOfertaEsCampus' | 'campusVirtualOFisico' | 'estadoAcreditable' | 'estadoAcreditado' | 'nivelFormacion' | 'registroUnico'>,
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleNumericInputChange = (
    id: number,
    field: 'vigenciaAnos',
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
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
  
  const handleSelectChange = (
    id: number,
    field: 'modalidad' | 'categoriaDistritoMunicipio' | 'planRegionalizacion' | 'lugarOfertaEsCampus' | 'campusVirtualOFisico' | 'estadoAcreditable' | 'estadoAcreditado' | 'nivelFormacion' | 'registroUnico',
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: value as any } : row))
    );
  };

  const handleDateChange = (id: number, field: 'fechaResolucion', date: Date | null) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: date } : row))
    );
  };

  const addRow = () => {
    setTableData(prevData => [
      ...prevData,
      initialRowDataMulticampus(prevData.length)
    ]);
  };

  const removeRow = (id: number) => {
    setTableData(prevData => prevData.filter(row => row.id !== id).map((row, index) => ({ ...row, no: index + 1 })));
  };

  const footerTotals = useMemo(() => {
    const totalProgramasAcreditados = tableData.filter(row => row.nombrePrograma.trim() !== "" && row.estadoAcreditado === "Acreditado").length;
    // Para multicampus, el total acreditable se enfoca en "solo Campus"
    const totalProgramasAcreditablesSoloCampus = tableData.filter(row => row.nombrePrograma.trim() !== "" && row.estadoAcreditable === "Acreditable" && row.lugarOfertaEsCampus === "si").length;
    const porcentajeAcreditados = totalProgramasAcreditablesSoloCampus > 0 
        ? parseFloat(((totalProgramasAcreditados / totalProgramasAcreditablesSoloCampus) * 100).toFixed(1)) 
        : 0;
    return {
      totalProgramasAcreditados,
      totalProgramasAcreditablesSoloCampus,
      porcentajeAcreditados,
    };
  }, [tableData]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro 02.2 - Oferta Académica Multicampus");
    const dataToGenerate = tableData.filter(row => row.nombrePrograma.trim() !== "");
    console.log("Datos de la tabla:", dataToGenerate);
    console.log("Totales:", footerTotals);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro Maestro 02.2 generado (simulado).");
    setIsGenerating(false);
  };
  
  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return format(date, "dd/MM/yyyy", { locale: es });
  };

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
            CUADRO No. 02.2 OFERTA ACADÉMICA DE LA INSTITUCIÓN SI SE PRESENTA MULTICAMPUS
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-full divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">No.</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugares de desarrollo (Distrito-municipio)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Departamento del lugar de desarrollo</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Modalidad (1. Presencial, 2. A distancia, 3. Virtual, 4. Combinada)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Categoría del distrito o municipio (especial, 1, 2, 3, 4, 5 y/o 6)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Hace parte del Plan de Regionalización (si/no)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">El lugar de Oferta es un Campus (si/no)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">El Campus es virtual o físico</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nombre del Programa</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Código SNIES</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Estado del programa Acreditable - No acreditable</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Estado del programa Acreditado - No acreditado</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nivel de formación (...)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Registro Único (SI/NO)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Reconocimiento del MEN (Precisar si es Acreditación en alta calidad o Registro Calificado)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">No. de última Resolución - Dependiendo del estado del programa (AAC o RC)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Fecha de Resolución - Dependiendo del estado del programa (AAC o RC)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Vigencia en años - Dependiendo del estado del programa (AAC o RC)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Observaciones</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[40px]">{row.no}</TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.departamento} onChange={(e) => handleInputChange(row.id, 'departamento', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]">
                        <Select value={row.modalidad} onValueChange={(value) => handleSelectChange(row.id, 'modalidad', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent>{modalidadOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[150px]">
                        <Select value={row.categoriaDistritoMunicipio} onValueChange={(value) => handleSelectChange(row.id, 'categoriaDistritoMunicipio', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent>{categoriaDistritoOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[100px]">
                        <Select value={row.planRegionalizacion} onValueChange={(value) => handleSelectChange(row.id, 'planRegionalizacion', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent><SelectItem value="si">Sí</SelectItem><SelectItem value="no">No</SelectItem></SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[100px]">
                         <Select value={row.lugarOfertaEsCampus} onValueChange={(value) => handleSelectChange(row.id, 'lugarOfertaEsCampus', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent><SelectItem value="si">Sí</SelectItem><SelectItem value="no">No</SelectItem></SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[100px]">
                        <Select value={row.campusVirtualOFisico} onValueChange={(value) => handleSelectChange(row.id, 'campusVirtualOFisico', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent><SelectItem value="Virtual">Virtual</SelectItem><SelectItem value="Físico">Físico</SelectItem></SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.nombrePrograma} onChange={(e) => handleInputChange(row.id, 'nombrePrograma', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.codigoSnies} onChange={(e) => handleInputChange(row.id, 'codigoSnies', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]">
                        <Select value={row.estadoAcreditable} onValueChange={(value) => handleSelectChange(row.id, 'estadoAcreditable', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent><SelectItem value="Acreditable">Acreditable</SelectItem><SelectItem value="No acreditable">No acreditable</SelectItem></SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]">
                        <Select value={row.estadoAcreditado} onValueChange={(value) => handleSelectChange(row.id, 'estadoAcreditado', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent><SelectItem value="Acreditado">Acreditado</SelectItem><SelectItem value="No acreditado">No acreditado</SelectItem></SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[200px]">
                        <Select value={row.nivelFormacion} onValueChange={(value) => handleSelectChange(row.id, 'nivelFormacion', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent>{nivelesFormacionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[80px]">
                         <Select value={row.registroUnico} onValueChange={(value) => handleSelectChange(row.id, 'registroUnico', value)}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent><SelectItem value="SI">SI</SelectItem><SelectItem value="NO">NO</SelectItem></SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.reconocimientoMEN} onChange={(e) => handleInputChange(row.id, 'reconocimientoMEN', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.noUltimaResolucion} onChange={(e) => handleInputChange(row.id, 'noUltimaResolucion', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant={"outline"} className={cn("w-full h-full justify-start text-left font-normal text-xs border-none focus:ring-0 px-1 bg-transparent", !row.fechaResolucion && "text-muted-foreground")}>
                            {row.fechaResolucion ? formatDate(row.fechaResolucion) : <span>Selecc.</span>} <CalendarIcon className="ml-auto h-3 w-3 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={row.fechaResolucion ?? undefined} onSelect={(date) => handleDateChange(row.id, 'fechaResolucion', date as Date | null)} initialFocus locale={es} /></PopoverContent>
                      </Popover>
                    </TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.vigenciaAnos ?? ''} onChange={(e) => handleNumericInputChange(row.id, 'vigenciaAnos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.observaciones} onChange={(e) => handleInputChange(row.id, 'observaciones', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[60px]">
                      <Button variant="ghost" size="icon" onClick={() => removeRow(row.id)} aria-label="Eliminar Fila" className="h-8 w-8">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableCell colSpan={11} className="py-2 px-2 border text-right text-xs">Total programas Acreditados</TableCell>
                  <TableCell colSpan={1} className="py-2 px-1 border text-center text-xs">{footerTotals.totalProgramasAcreditados}</TableCell>
                  <TableCell colSpan={8} className="py-2 px-1 border"></TableCell> 
                </TableRow>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableCell colSpan={11} className="py-2 px-2 border text-right text-xs">Total programas Acreditables solo Campus</TableCell>
                  <TableCell colSpan={1} className="py-2 px-1 border text-center text-xs">{footerTotals.totalProgramasAcreditablesSoloCampus}</TableCell>
                   <TableCell colSpan={8} className="py-2 px-1 border"></TableCell> 
                </TableRow>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableCell colSpan={11} className="py-2 px-2 border text-right text-xs">% Acreditados sobre acreditables</TableCell>
                  <TableCell colSpan={1} className="py-2 px-1 border text-center text-xs">{footerTotals.porcentajeAcreditados}%</TableCell>
                   <TableCell colSpan={8} className="py-2 px-1 border"></TableCell> 
                </TableRow>
              </TableFooter>
            </Table>
          </div>
          <div className="mt-4 flex justify-start">
            <Button variant="outline" size="sm" onClick={addRow}>
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fila
            </Button>
          </div>
           <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Nota: Instrucciones</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>1. Se debe descargar la lista de programas activos del sistema de consulta pública SNIES.</p>
              <p>2. Se debe organizar la lista antes referida por ciudad o municipio de oferta de manera que queden ordenados los programas activos por distrito o municipios de oferta.</p>
              <p>3. Se debe incluir la información de la lista de SNIES en el presente cuadro en su totalidad, si se tiene alguna precisión respecto a un programa, descríbala en columna de observaciones.</p>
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

export default OfertaIESMulticampusPage;
