
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Trash2, PlusCircle, Info } from "lucide-react"; 
import { useState, useEffect } from "react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSearchParams } from 'next/navigation';
import { Textarea } from "@/components/ui/textarea"; 
import { Checkbox } from "@/components/ui/checkbox"; // Import Checkbox

// Mock data for programs - replace with actual data fetching
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría" },
  { id: "prog3", nombre: "Curso de Comando", nivel: "Educación Continuada" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar", nivel: "Especialización" },
  { id: "prog6", nombre: "Doctorado en Estudios Estratégicos", nivel: "Doctorado" },
];

interface ProfesorPosgradoDetalleData {
  id: number; 
  no: number; 
  periodo: string;
  tipoDocumento: string;
  numeroIdentificacion: string;
  nombresApellidos: string;
  nivelMaximoFormacion: "" | "1" | "2" | "3" | "4" | "5" | "6" | "7"; 
  categoriaEscalafonInstitucion: string; 
  enlaceCvlacHojaVida: string;
  categoriaInvestigadorMinciencias: "" | "1" | "2" | "3"; 
  facultadDepartamentoArea: string;
  tipoContratacion: "" | "1" | "2" | "3" | "4"; 
  tipoDedicacionContractual: "" | "1" | "2" | "3"; 
  programasDocencia: string; 
  porcentajeDedicacionDocencia: number | null;
  porcentajeDedicacionInvestigacion: number | null;
  grupoInvestigacionPrincipal: string; 
  porcentajeDedicacionExtension: number | null;
  porcentajeDedicacionGestion: number | null;
  porcentajeDedicacionOtro: number | null; 
  produccionIntelectualRelevante: string; 
  lugarDesarrollo1: string;
  lugarDesarrollo2: string;
  lugarDesarrollo3: string;
  lugarDesarrolloN: string;
  // Nuevos campos para modalidad y ciclo propedéutico
  modalidadPresencial: boolean;
  modalidadVirtual: boolean;
  modalidadADistancia: boolean;
  modalidadOtra: boolean;
  cicloTecnicaProfesional: boolean;
  cicloTecnologico: boolean;
  cicloUniversitario: boolean;
}

const nivelMaximoFormacionOptions = [
  { value: "1", label: "1. Doctorado" },
  { value: "2", label: "2. Maestría" },
  { value: "3", label: "3. Especialización" },
  { value: "4", label: "4. Profesional Universitario" },
  { value: "5", label: "5. Tecnólogo" },
  { value: "6", label: "6. Técnico profesional" },
  { value: "7", label: "7. Docente sin título" },
];

const categoriaInvestigadorOptions = [
  { value: "1", label: "1. Junior" },
  { value: "2", label: "2. Asociado" },
  { value: "3", label: "3. Senior" },
];

const tipoContratacionOptions = [
  { value: "1", label: "1. Indefinido" },
  { value: "2", label: "2. Fijo más de 11 meses al año" },
  { value: "3", label: "3. Fijo menos 11 meses al año" },
  { value: "4", label: "4. Ad honorem" },
];

const tipoDedicacionOptions = [
  { value: "1", label: "1. Tiempo completo" },
  { value: "2", label: "2. Medio Tiempo" },
  { value: "3", label: "3. Hora Cátedra" },
];

const initialRowData = (index: number): ProfesorPosgradoDetalleData => ({
  id: Date.now() + index,
  no: index + 1,
  periodo: "",
  tipoDocumento: "",
  numeroIdentificacion: "",
  nombresApellidos: "",
  nivelMaximoFormacion: "",
  categoriaEscalafonInstitucion: "",
  enlaceCvlacHojaVida: "",
  categoriaInvestigadorMinciencias: "",
  facultadDepartamentoArea: "",
  tipoContratacion: "",
  tipoDedicacionContractual: "",
  programasDocencia: "",
  porcentajeDedicacionDocencia: null,
  porcentajeDedicacionInvestigacion: null,
  grupoInvestigacionPrincipal: "",
  porcentajeDedicacionExtension: null,
  porcentajeDedicacionGestion: null,
  porcentajeDedicacionOtro: null,
  produccionIntelectualRelevante: "",
  lugarDesarrollo1: "",
  lugarDesarrollo2: "",
  lugarDesarrollo3: "",
  lugarDesarrolloN: "",
  modalidadPresencial: false,
  modalidadVirtual: false,
  modalidadADistancia: false,
  modalidadOtra: false,
  cicloTecnicaProfesional: false,
  cicloTecnologico: false,
  cicloUniversitario: false,
});

const CmProfesoresDetallePosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);
  const [periodoGeneral, setPeriodoGeneral] = useState<string>("");

  const [tableData, setTableData] = useState<ProfesorPosgradoDetalleData[]>(
    Array.from({ length: 3 }, (_, i) => initialRowData(i))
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

  const handleInputChange = (
    id: number,
    field: keyof Omit<ProfesorPosgradoDetalleData, 'id' | 'no' | 'nivelMaximoFormacion' | 'categoriaInvestigadorMinciencias' | 'tipoContratacion' | 'tipoDedicacionContractual' | 'porcentajeDedicacionDocencia' | 'porcentajeDedicacionInvestigacion' | 'porcentajeDedicacionExtension' | 'porcentajeDedicacionGestion' | 'porcentajeDedicacionOtro' | 'modalidadPresencial' | 'modalidadVirtual' | 'modalidadADistancia' | 'modalidadOtra' | 'cicloTecnicaProfesional' | 'cicloTecnologico' | 'cicloUniversitario'>,
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleNumericInputChange = (
    id: number,
    field: 'porcentajeDedicacionDocencia' | 'porcentajeDedicacionInvestigacion' | 'porcentajeDedicacionExtension' | 'porcentajeDedicacionGestion' | 'porcentajeDedicacionOtro',
    value: string
  ) => {
     setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          const numericValue = value === '' ? null : parseFloat(value);
          if (numericValue !== null && (isNaN(numericValue) || numericValue < 0 || numericValue > 100)) {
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
    field: 'nivelMaximoFormacion' | 'categoriaInvestigadorMinciencias' | 'tipoContratacion' | 'tipoDedicacionContractual',
    value: string
  ) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: value as any } : row))
    );
  };

  const handleCheckboxChange = (
    id: number,
    field: keyof Pick<ProfesorPosgradoDetalleData, 'modalidadPresencial' | 'modalidadVirtual' | 'modalidadADistancia' | 'modalidadOtra' | 'cicloTecnicaProfesional' | 'cicloTecnologico' | 'cicloUniversitario'>,
    checked: boolean | "indeterminate" // Radix Checkbox onCheckedChange returns boolean | "indeterminate"
  ) => {
    setTableData(prevData =>
      prevData.map(row => (row.id === id ? { ...row, [field]: Boolean(checked) } : row))
    );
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

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Profesores – Detallado (Posgrado) para CNA");
    const dataToGenerate = tableData.filter(row => row.nombresApellidos.trim() !== "");
    console.log("Datos de la tabla:", { data: dataToGenerate, programaId, periodoGeneral });
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Profesores – Detallado (Posgrado) para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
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
            CUADRO No. 05. PROFESORES – LISTADO DETALLADO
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
          <div className="mb-4">
            <label htmlFor="periodoGeneral" className="block text-sm font-medium text-gray-700 mb-1">PERIODO:</label>
            <Input 
                id="periodoGeneral" 
                value={periodoGeneral} 
                onChange={(e) => setPeriodoGeneral(e.target.value)} 
                placeholder="Ej: 2024-I o Anual 2024"
                className="w-full md:w-1/3"
                disabled={!programaId}
            />
          </div>

          <div className="overflow-x-auto">
            <Table className="min-w-full divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">N°</TableHead>
                  <TableHead colSpan={7} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">INFORMACIÓN GENERAL</TableHead>
                  <TableHead colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">VINCULACIÓN/CATEGORIZACIÓN</TableHead>
                  <TableHead colSpan={7} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">ACTIVIDADES POR PERIODO DESARROLLADAS EN EL PROGRAMA ACADÉMICO</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[250px]">PRODUCCIÓN INTELECTUAL RELEVANTE (últimos 5 años)</TableHead>
                  <TableHead colSpan={4} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">LUGARES DE DESARROLLO DE DESEMPEÑO</TableHead>
                  <TableHead colSpan={4} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">En que modalidad se desempeña el profesor</TableHead>
                  <TableHead colSpan={3} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">En qué nivel del ciclo propedéutico se desempeña el profesor</TableHead>
                  <TableHead rowSpan={2} className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Acciones</TableHead>
                </TableRow>
                <TableRow>
                  {/* INFORMACIÓN GENERAL */}
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Tipo de documento</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Número identificación</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Nombres y Apellidos del Profesor</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center whitespace-nowrap min-w-[180px]">Nivel Máximo de Formación (...)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Categoría en el Escalafón de la Institución (Vigente)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Enlace a Cvlac o a la hoja de vida</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center whitespace-nowrap min-w-[150px]">Categoría de investigador Minciencias (...)</TableHead>
                  {/* VINCULACIÓN/CATEGORIZACIÓN */}
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Facultad/Departamento/Área a la que pertenece</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center whitespace-nowrap min-w-[160px]">Tipo de Contratación (...)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center whitespace-nowrap min-w-[150px]">Tipo de Dedicación contractual (...)</TableHead>
                  {/* ACTIVIDADES */}
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Docencia: Nombre de los programas académicos...</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Docencia: % dedicación</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Investigación: % dedicación</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Investigación: Grupo principal (Incluir enlace)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Extensión/Proy. Social: % dedicación</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Gestión/otras: % dedicación gestión</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Gestión/otras: % dedicación otro tipo</TableHead>
                  {/* LUGARES DE DESARROLLO */}
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo en el cual se desempeña</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo 2</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo 3</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Lugar de desarrollo N</TableHead>
                  {/* MODALIDAD */}
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Presencial</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Virtual</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">A distancia</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Otra</TableHead>
                  {/* CICLO PROPEDÉUTICO */}
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Formación técnica profesional</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Tecnológico</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Universitario</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[40px]">{row.no}</TableCell>
                    {/* INFORMACIÓN GENERAL */}
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.tipoDocumento} onChange={(e) => handleInputChange(row.id, 'tipoDocumento', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.numeroIdentificacion} onChange={(e) => handleInputChange(row.id, 'numeroIdentificacion', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.nombresApellidos} onChange={(e) => handleInputChange(row.id, 'nombresApellidos', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[180px]">
                        <Select value={row.nivelMaximoFormacion} onValueChange={(value) => handleSelectChange(row.id, 'nivelMaximoFormacion', value)} disabled={!programaId}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent>{nivelMaximoFormacionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.categoriaEscalafonInstitucion} onChange={(e) => handleInputChange(row.id, 'categoriaEscalafonInstitucion', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input type="url" value={row.enlaceCvlacHojaVida} onChange={(e) => handleInputChange(row.id, 'enlaceCvlacHojaVida', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" placeholder="https://..." disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[150px]">
                        <Select value={row.categoriaInvestigadorMinciencias} onValueChange={(value) => handleSelectChange(row.id, 'categoriaInvestigadorMinciencias', value)} disabled={!programaId}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent>{categoriaInvestigadorOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </TableCell>
                    {/* VINCULACIÓN/CATEGORIZACIÓN */}
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.facultadDepartamentoArea} onChange={(e) => handleInputChange(row.id, 'facultadDepartamentoArea', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[160px]">
                         <Select value={row.tipoContratacion} onValueChange={(value) => handleSelectChange(row.id, 'tipoContratacion', value)} disabled={!programaId}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent>{tipoContratacionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[150px]">
                         <Select value={row.tipoDedicacionContractual} onValueChange={(value) => handleSelectChange(row.id, 'tipoDedicacionContractual', value)} disabled={!programaId}>
                            <SelectTrigger className="w-full h-full text-xs border-none focus:ring-0 px-1 bg-transparent"><SelectValue placeholder="Selecc..."/></SelectTrigger>
                            <SelectContent>{tipoDedicacionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </TableCell>
                    {/* ACTIVIDADES */}
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.programasDocencia} onChange={(e) => handleInputChange(row.id, 'programasDocencia', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" max="100" value={row.porcentajeDedicacionDocencia ?? ''} onChange={(e) => handleNumericInputChange(row.id, 'porcentajeDedicacionDocencia', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" max="100" value={row.porcentajeDedicacionInvestigacion ?? ''} onChange={(e) => handleNumericInputChange(row.id, 'porcentajeDedicacionInvestigacion', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.grupoInvestigacionPrincipal} onChange={(e) => handleInputChange(row.id, 'grupoInvestigacionPrincipal', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" max="100" value={row.porcentajeDedicacionExtension ?? ''} onChange={(e) => handleNumericInputChange(row.id, 'porcentajeDedicacionExtension', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" max="100" value={row.porcentajeDedicacionGestion ?? ''} onChange={(e) => handleNumericInputChange(row.id, 'porcentajeDedicacionGestion', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" max="100" value={row.porcentajeDedicacionOtro ?? ''} onChange={(e) => handleNumericInputChange(row.id, 'porcentajeDedicacionOtro', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    {/* PRODUCCIÓN INTELECTUAL */}
                    <TableCell className="p-0 border align-middle h-10 min-w-[250px]"><Textarea value={row.produccionIntelectualRelevante} onChange={(e) => handleInputChange(row.id, 'produccionIntelectualRelevante', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent resize-none" rows={1} placeholder="Libros, Artículos, Ponencias..." disabled={!programaId}/></TableCell>
                    {/* LUGARES DE DESARROLLO */}
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo1} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo1', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo2} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo2', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrollo3} onChange={(e) => handleInputChange(row.id, 'lugarDesarrollo3', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.lugarDesarrolloN} onChange={(e) => handleInputChange(row.id, 'lugarDesarrolloN', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    {/* MODALIDAD */}
                    <TableCell className="p-1 border text-center align-middle h-10"><Checkbox checked={row.modalidadPresencial} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'modalidadPresencial', checked)} disabled={!programaId}/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10"><Checkbox checked={row.modalidadVirtual} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'modalidadVirtual', checked)} disabled={!programaId}/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10"><Checkbox checked={row.modalidadADistancia} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'modalidadADistancia', checked)} disabled={!programaId}/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10"><Checkbox checked={row.modalidadOtra} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'modalidadOtra', checked)} disabled={!programaId}/></TableCell>
                    {/* CICLO PROPEDÉUTICO */}
                    <TableCell className="p-1 border text-center align-middle h-10"><Checkbox checked={row.cicloTecnicaProfesional} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'cicloTecnicaProfesional', checked)} disabled={!programaId}/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10"><Checkbox checked={row.cicloTecnologico} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'cicloTecnologico', checked)} disabled={!programaId}/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10"><Checkbox checked={row.cicloUniversitario} onCheckedChange={(checked) => handleCheckboxChange(row.id, 'cicloUniversitario', checked)} disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[60px]">
                      <Button variant="ghost" size="icon" onClick={() => removeRow(row.id)} aria-label="Eliminar Fila" className="h-8 w-8" disabled={!programaId}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex justify-start">
            <Button variant="outline" size="sm" onClick={addRow} disabled={!programaId}>
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fila (Profesor)
            </Button>
          </div>
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Nota Importante</AlertTitle>
            <AlertDescription className="text-xs">
              Diligencie la información para los últimos 5 años. En atención a lo establecido en los artículos 9 y 13 de la Ley 1581 de 2012... (Ver nota completa en el formato original).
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

export default CmProfesoresDetallePosgradoPage;
