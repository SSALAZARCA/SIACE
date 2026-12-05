
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Trash2, PlusCircle, Info } from "lucide-react";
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

interface InvestigacionPosgradoData {
  id: number;
  no: number;
  lineasInvestigacion: string;
  nombreGrupo: string;
  codigoGrupoMinciencias: string;
  clasificacionMinciencias: string;
  proyectosRecursosInternos: number | null;
  proyectosRecursosExternos: number | null;
  articulosIndexadosNacionales: number | null;
  articulosIndexadosInternacionales: number | null;
  librosCapitulos: number | null;
  patentesDisenosSoftware: number | null;
  productosCreacion: number | null;
  productosInvestigacionTotales: number | string; // Calculated
  estudiantesTrabajosGrado: number | null;
  profesoresVinculadosLinea: number | null;
}

const initialRowData = (index: number): InvestigacionPosgradoData => ({
  id: Date.now() + index,
  no: index + 1,
  lineasInvestigacion: "",
  nombreGrupo: "",
  codigoGrupoMinciencias: "",
  clasificacionMinciencias: "",
  proyectosRecursosInternos: null,
  proyectosRecursosExternos: null,
  articulosIndexadosNacionales: null,
  articulosIndexadosInternacionales: null,
  librosCapitulos: null,
  patentesDisenosSoftware: null,
  productosCreacion: null,
  productosInvestigacionTotales: 0,
  estudiantesTrabajosGrado: null,
  profesoresVinculadosLinea: null,
});

const CMInvestigacionPosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const [tableData, setTableData] = useState<InvestigacionPosgradoData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowData(i))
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

  useEffect(() => {
    setTableData(currentData =>
      currentData.map(row => {
        const articulosNac = Number(row.articulosIndexadosNacionales) || 0;
        const articulosInt = Number(row.articulosIndexadosInternacionales) || 0;
        const libros = Number(row.librosCapitulos) || 0;
        const patentes = Number(row.patentesDisenosSoftware) || 0;
        const creacion = Number(row.productosCreacion) || 0;
        const totalProduccion = articulosNac + articulosInt + libros + patentes + creacion;
        return { ...row, productosInvestigacionTotales: totalProduccion };
      })
    );
  }, [
    JSON.stringify(tableData.map(d => ({
      artNac: d.articulosIndexadosNacionales,
      artInt: d.articulosIndexadosInternacionales,
      lib: d.librosCapitulos,
      pat: d.patentesDisenosSoftware,
      cre: d.productosCreacion,
    })))
  ]);

  const handleInputChange = (
    id: number,
    field: keyof Omit<InvestigacionPosgradoData, 'id' | 'no' | 'productosInvestigacionTotales'>,
    value: string | number | null
  ) => {
    setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          if (typeof value === 'string' && (
            field === 'proyectosRecursosInternos' || field === 'proyectosRecursosExternos' ||
            field === 'articulosIndexadosNacionales' || field === 'articulosIndexadosInternacionales' ||
            field === 'librosCapitulos' || field === 'patentesDisenosSoftware' ||
            field === 'productosCreacion' ||
            field === 'estudiantesTrabajosGrado' || field === 'profesoresVinculadosLinea'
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
    console.log("Generando Cuadro Maestro de Investigación – Grupos y Profesores (Posgrado) para CNA");
    const dataToGenerate = tableData.filter(row =>
        row.lineasInvestigacion.trim() !== "" || row.nombreGrupo.trim() !== "" ||
        row.codigoGrupoMinciencias.trim() !== ""
    );
    console.log("Datos de la tabla:", { data: dataToGenerate, programaId });

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Investigación (Posgrado) para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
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
            PROCESO DE ACREDITACIÓN DE PROGRAMAS ACADÉMICOS - MAESTRÍA Y DOCTORADO
            <br />
            CUADRO No. 08 INVESTIGACIONES, GRUPOS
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
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">No.</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">LÍNEAS DE INVESTIGACIÓN RELACIONADAS CON EL PROGRAMA</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NOMBRE DEL GRUPO DE INVESTIGACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">CÓDIGO DEL GRUPO (MINCIENCIAS)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">CLASIFICACIÓN EN MINCIENCIAS (VIGENTE)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE PROYECTOS DE INVESTIGACIÓN CON RECURSOS INTERNOS</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE PROYECTOS DE INVESTIGACIÓN CON RECURSOS EXTERNOS</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE ARTÍCULOS EN REVISTAS INDEXADAS NACIONALES (Publindex)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE ARTÍCULOS EN REVISTAS INDEXADAS INTERNACIONALES (Scopus / WoS)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE LIBROS O CAPÍTULOS DE LIBROS DE INVESTIGACIÓN, LIBRO PEDAGÓGICO Y/O DE DIVULGACIÓN U OTRO LIBRO PUBLICADO</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE PATENTES, DISEÑOS INDUSTRIALES O REGISTROS DE SOFTWARE</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE PRODUCTOS DE CREACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center bg-blue-100">NÚMERO DE PRODUCTOS DE INVESTIGACIÓN TOTALES</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE ESTUDIANTES VINCULADOS A TRABAJOS DE GRADO DEL PROGRAMA</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">NÚMERO DE PROFESORES DEL PROGRAMA DE TIEMPO COMPLETO Y MEDIO TIEMPO VINCULADOS A LA LÍNEA DE INVESTIGACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[40px]">{row.no}</TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[200px]"><Input value={row.lineasInvestigacion} onChange={(e) => handleInputChange(row.id, 'lineasInvestigacion', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[200px]"><Input value={row.nombreGrupo} onChange={(e) => handleInputChange(row.id, 'nombreGrupo', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]"><Input value={row.codigoGrupoMinciencias} onChange={(e) => handleInputChange(row.id, 'codigoGrupoMinciencias', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border align-middle h-10 min-w-[120px]"><Input value={row.clasificacionMinciencias} onChange={(e) => handleInputChange(row.id, 'clasificacionMinciencias', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.proyectosRecursosInternos ?? ''} onChange={(e) => handleInputChange(row.id, 'proyectosRecursosInternos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.proyectosRecursosExternos ?? ''} onChange={(e) => handleInputChange(row.id, 'proyectosRecursosExternos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.articulosIndexadosNacionales ?? ''} onChange={(e) => handleInputChange(row.id, 'articulosIndexadosNacionales', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.articulosIndexadosInternacionales ?? ''} onChange={(e) => handleInputChange(row.id, 'articulosIndexadosInternacionales', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.librosCapitulos ?? ''} onChange={(e) => handleInputChange(row.id, 'librosCapitulos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.patentesDisenosSoftware ?? ''} onChange={(e) => handleInputChange(row.id, 'patentesDisenosSoftware', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.productosCreacion ?? ''} onChange={(e) => handleInputChange(row.id, 'productosCreacion', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10 min-w-[80px] bg-blue-100 text-xs font-medium">{row.productosInvestigacionTotales}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.estudiantesTrabajosGrado ?? ''} onChange={(e) => handleInputChange(row.id, 'estudiantesTrabajosGrado', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[80px]"><Input type="number" min="0" value={row.profesoresVinculadosLinea ?? ''} onChange={(e) => handleInputChange(row.id, 'profesoresVinculadosLinea', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent" disabled={!programaId}/></TableCell>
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
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fila
            </Button>
          </div>
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Nota Importante</AlertTitle>
            <AlertDescription className="text-xs">
              PRODUCCIÓN INTELECTUAL ÚLTIMOS 5 AÑOS O POR PERIODO DE LA ACREDITACIÓN ANTERIOR - INCLUIDO EN CVLAC.
              Las celdas en azul son calculadas automáticamente.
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

export default CMInvestigacionPosgradoPage;

