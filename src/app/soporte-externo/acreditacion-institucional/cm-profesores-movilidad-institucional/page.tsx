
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
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ProfesorMovilidadInstitucionalData {
  id: number; 
  no: number; 
  idDocumento: string;
  nombre: string;
  entidadOrigen: string;
  pais: string;
  objeto: string;
  resultados: string;
  tipoPresencialVirtual: "Presencial" | "Virtual" | "";
  movilidadEntranteNacional: number | null;
  movilidadEntranteExtranjero: number | null;
  movilidadSalienteNacional: number | null;
  movilidadSalienteExtranjero: number | null;
  fechaInicio: Date | null;
  fechaFinal: Date | null;
  duracionEstadiaDias: number | string; 
  lugarDesarrollo1: string;
  lugarDesarrollo2: string;
  lugarDesarrollo3: string;
  lugarDesarrolloN: string;
}

const initialRowData = (index: number): ProfesorMovilidadInstitucionalData => ({
  id: Date.now() + index,
  no: index + 1,
  idDocumento: "",
  nombre: "",
  entidadOrigen: "",
  pais: "",
  objeto: "",
  resultados: "",
  tipoPresencialVirtual: "",
  movilidadEntranteNacional: null,
  movilidadEntranteExtranjero: null,
  movilidadSalienteNacional: null,
  movilidadSalienteExtranjero: null,
  fechaInicio: null,
  fechaFinal: null,
  duracionEstadiaDias: 0,
  lugarDesarrollo1: "",
  lugarDesarrollo2: "",
  lugarDesarrollo3: "",
  lugarDesarrolloN: "",
});


const CMProfesoresMovilidadInstitucionalPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [tableData, setTableData] = useState<ProfesorMovilidadInstitucionalData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowData(i))
  );

  const calculateDuracion = (inicio: Date | null, fin: Date | null): number | string => {
    if (inicio && fin && fin >= inicio) {
      return differenceInDays(fin, inicio) + 1;
    }
    return 0;
  };

  useEffect(() => {
    setTableData(currentData =>
      currentData.map(row => ({
        ...row,
        duracionEstadiaDias: calculateDuracion(row.fechaInicio, row.fechaFinal),
      }))
    );
  }, [JSON.stringify(tableData.map(d => ({ inicio: d.fechaInicio, fin: d.fechaFinal })))]);

  const handleInputChange = (
    id: number,
    field: keyof Omit<ProfesorMovilidadInstitucionalData, 'id' | 'no' | 'duracionEstadiaDias' | 'fechaInicio' | 'fechaFinal' | 'tipoPresencialVirtual'>,
    value: string | number | null
  ) => {
    setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          if (typeof value === 'string' && (
            field === 'movilidadEntranteNacional' ||
            field === 'movilidadEntranteExtranjero' ||
            field === 'movilidadSalienteNacional' ||
            field === 'movilidadSalienteExtranjero'
          )) {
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
  
  const handleDateChange = (id: number, field: 'fechaInicio' | 'fechaFinal', date: Date | null) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: date } : row))
    );
  };

  const handleSelectChange = (id: number, field: 'tipoPresencialVirtual', value: "Presencial" | "Virtual" | "") => {
     setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Profesores – Movilidad (Institucional) para CNA");
    const dataToGenerate = tableData.filter(row => row.nombre.trim() !== "" || row.idDocumento.trim() !== "");
    console.log("Datos de la tabla:", dataToGenerate);

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro Maestro de Profesores – Movilidad (Institucional) generado (simulado).");
    setIsGenerating(false);
  };

  const addRow = () => {
    setTableData(prevData => [
      ...prevData,
      initialRowData(prevData.length > 0 ? Math.max(...prevData.map(r => r.id)) + 1 : 0)
    ]);
  };

  const removeRow = (id: number) => {
    setTableData(prevData => prevData.filter(row => row.id !== id).map((row, index) => ({ ...row, no: index + 1 })));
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
            CUADRO No. 06. MOVILIDAD DE PROFESORES DE LA INSTITUCIÓN
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-full divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">No.</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">ID (documento)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nombre</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Entidad de origen</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">País</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Objeto</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Resultados</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Tipo - Presencial / Virtual</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">MOVILIDAD ENTRANTE</TableHead>
                  <TableHead colSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">MOVILIDAD SALIENTE</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Fecha Inicio (dd/mm/aaaa)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Fecha Final (dd/mm/aaaa)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Duración Tiempo Estadía (días)</TableHead>
                  <TableHead colSpan={4} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugares de desarrollo de desempeño (para los casos que aplique)</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Acciones</TableHead>
                </TableRow>
                <TableRow>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nacional</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Extranjera</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nacional</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Extranjera</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo 1 en el cual se desempeña</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo 2 en el cual se desempeña</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo 3 en el cual se desempeña</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo N se desempeña</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[40px]">{row.no}</TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[100px]"><Input value={row.idDocumento} onChange={(e) => handleInputChange(row.id, 'idDocumento', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[150px]"><Input value={row.nombre} onChange={(e) => handleInputChange(row.id, 'nombre', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[150px]"><Input value={row.entidadOrigen} onChange={(e) => handleInputChange(row.id, 'entidadOrigen', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[100px]"><Input value={row.pais} onChange={(e) => handleInputChange(row.id, 'pais', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[150px]"><Input value={row.objeto} onChange={(e) => handleInputChange(row.id, 'objeto', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[150px]"><Input value={row.resultados} onChange={(e) => handleInputChange(row.id, 'resultados', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]">
                      <Select value={row.tipoPresencialVirtual || undefined} onValueChange={(value: "Presencial" | "Virtual" | "") => handleSelectChange(row.id, 'tipoPresencialVirtual', value)}>
                        <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="placeholder_option" disabled>Selecc...</SelectItem>
                          <SelectItem value="Presencial">Presencial</SelectItem>
                          <SelectItem value="Virtual">Virtual</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.movilidadEntranteNacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadEntranteNacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.movilidadEntranteExtranjero ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadEntranteExtranjero', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.movilidadSalienteNacional ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadSalienteNacional', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.movilidadSalienteExtranjero ?? ''} onChange={(e) => handleInputChange(row.id, 'movilidadSalienteExtranjero', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant={"outline"} className={cn("w-full h-full justify-start text-left font-normal text-xs border-none focus:ring-0 px-1 bg-transparent", !row.fechaInicio && "text-muted-foreground")}>
                            {row.fechaInicio ? formatDate(row.fechaInicio) : <span>Selecc.</span>} <CalendarIcon className="ml-auto h-3 w-3 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={row.fechaInicio ?? undefined} onSelect={(date) => handleDateChange(row.id, 'fechaInicio', date as Date | null)} initialFocus locale={es} /></PopoverContent>
                      </Popover>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]">
                       <Popover>
                        <PopoverTrigger asChild>
                          <Button variant={"outline"} className={cn("w-full h-full justify-start text-left font-normal text-xs border-none focus:ring-0 px-1 bg-transparent", !row.fechaFinal && "text-muted-foreground")}>
                            {row.fechaFinal ? formatDate(row.fechaFinal) : <span>Selecc.</span>} <CalendarIcon className="ml-auto h-3 w-3 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={row.fechaFinal ?? undefined} onSelect={(date) => handleDateChange(row.id, 'fechaFinal', date as Date | null)} initialFocus locale={es} /></PopoverContent>
                      </Popover>
                    </TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px] bg-blue-100">{row.duracionEstadiaDias}</TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[180px]"><Input value={row.lugarDesarrollo1} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo1', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[180px]"><Input value={row.lugarDesarrollo2} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo2', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[180px]"><Input value={row.lugarDesarrollo3} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo3', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[180px]"><Input value={row.lugarDesarrolloN} onChange={(e) => handleInputChange(row.id, 'lugarDesarrolloN', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[60px]">
                      <Button variant="ghost" size="icon" onClick={() => removeRow(row.id)} aria-label="Eliminar Fila" className="h-8 w-8">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex justify-start">
            <Button variant="outline" size="sm" onClick={addRow}>
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fila
            </Button>
          </div>
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Notas Aclaratorias</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>SOLO INCLUIR A PROFESORES VISITANTES CON ALGUNA ACTIVIDAD ACADÉMICA EN EL PROGRAMA O ACTIVIDADES DE INVESTIGACIÓN O EXTENSIÓN EN LAS QUE PARTICIPEN PROFESORES VINCULADOS AL PROGRAMA.</p>
              <p>NO INCLUIR LOS PROFESORES VISITANTES QUE PARTICIPAN EN EVENTOS DE LA INSTITUCIÓN, ESTA INFORMACIÓN DEBE COINCIDIR CON LOS TOTALES DEL CUADRO ANTERIOR.</p>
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

export default CMProfesoresMovilidadInstitucionalPage;

    