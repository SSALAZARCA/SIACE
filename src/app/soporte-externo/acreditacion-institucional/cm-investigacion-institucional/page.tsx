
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

interface InvestigacionInstitucionalData {
  id: number;
  no: number;
  nombreGrupo: string;
  clasificacionMinciencias: string;
  profesoresVinculadosGrupo: number | null; // NÚMERO DE PROFESORES DE TIEMPO COMPLETO Y MEDIO TIEMPO DE LA INSTITUCIÓN VINCULADOS AL GRUPO DE INVESTIGACIÓN
  estudiantesTrabajosGrado: number | null; // NÚMERO DE ESTUDIANTES VINCULADOS A TRABAJOS DE GRADO EN LOS ÚLTIMOS 5 AÑOS
  lineasInvestigacion: string;
  proyectosRecursosInternos: number | null;
  proyectosRecursosExternos: number | null;
  numeroTotalProyectos: number | string; // Calculado
  articulosIndexadosNacionales: number | null;
  articulosIndexadosInternacionales: number | null;
  librosCapitulos: number | null;
  patentesDisenosSoftware: number | null;
  productosCreacion: number | null;
  numeroTotalProduccion: number | string; // Calculado
}

const initialRowData = (index: number): InvestigacionInstitucionalData => ({
  id: Date.now() + index,
  no: index + 1,
  nombreGrupo: "",
  clasificacionMinciencias: "",
  profesoresVinculadosGrupo: null,
  estudiantesTrabajosGrado: null,
  lineasInvestigacion: "",
  proyectosRecursosInternos: null,
  proyectosRecursosExternos: null,
  numeroTotalProyectos: 0,
  articulosIndexadosNacionales: null,
  articulosIndexadosInternacionales: null,
  librosCapitulos: null,
  patentesDisenosSoftware: null,
  productosCreacion: null,
  numeroTotalProduccion: 0,
});

const CMInvestigacionInstitucionalPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [tableData, setTableData] = useState<InvestigacionInstitucionalData[]>(
    Array.from({ length: 5 }, (_, i) => initialRowData(i))
  );

  useEffect(() => {
    setTableData(currentData =>
      currentData.map(row => {
        const internos = Number(row.proyectosRecursosInternos) || 0;
        const externos = Number(row.proyectosRecursosExternos) || 0;
        const totalProyectos = internos + externos;

        const articulosNac = Number(row.articulosIndexadosNacionales) || 0;
        const articulosInt = Number(row.articulosIndexadosInternacionales) || 0;
        const libros = Number(row.librosCapitulos) || 0;
        const patentes = Number(row.patentesDisenosSoftware) || 0;
        const creacion = Number(row.productosCreacion) || 0;
        const totalProduccion = articulosNac + articulosInt + libros + patentes + creacion;

        return {
          ...row,
          numeroTotalProyectos: totalProyectos,
          numeroTotalProduccion: totalProduccion,
        };
      })
    );
  }, [
    JSON.stringify(tableData.map(d => ({
      internos: d.proyectosRecursosInternos,
      externos: d.proyectosRecursosExternos,
      artNac: d.articulosIndexadosNacionales,
      artInt: d.articulosIndexadosInternacionales,
      lib: d.librosCapitulos,
      pat: d.patentesDisenosSoftware,
      cre: d.productosCreacion,
    })))
  ]);

  const handleInputChange = (
    id: number,
    field: keyof Omit<InvestigacionInstitucionalData, 'id' | 'no' | 'numeroTotalProyectos' | 'numeroTotalProduccion'>,
    value: string | number | null
  ) => {
    setTableData(prevData =>
      prevData.map(row => {
        if (row.id === id) {
          if (typeof value === 'string' && (
            field === 'profesoresVinculadosGrupo' || field === 'estudiantesTrabajosGrado' ||
            field === 'proyectosRecursosInternos' || field === 'proyectosRecursosExternos' ||
            field === 'articulosIndexadosNacionales' || field === 'articulosIndexadosInternacionales' ||
            field === 'librosCapitulos' || field === 'patentesDisenosSoftware' ||
            field === 'productosCreacion'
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
      initialRowData(prevData.length)
    ]);
  };

  const removeRow = (id: number) => {
    setTableData(prevData => prevData.filter(row => row.id !== id).map((row, index) => ({ ...row, no: index + 1 })));
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Investigación (Institucional) para CNA");
    const dataToGenerate = tableData.filter(row => row.nombreGrupo.trim() !== "");
    console.log("Datos de la tabla:", dataToGenerate);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro Maestro de Investigación (Institucional) generado (simulado).");
    setIsGenerating(false);
  };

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
            CUADRO No. 08. INVESTIGACIONES, GRUPOS
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table className="min-w-full divide-y divide-gray-200 border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center">No.</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[200px]">NOMBRE DEL GRUPO DE INVESTIGACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[150px]">CLASIFICACIÓN EN MINCIENCIAS (VIGENTE)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[180px]">NÚMERO DE PROFESORES DE TIEMPO COMPLETO Y MEDIO TIEMPO DE LA INSTITUCIÓN VINCULADOS AL GRUPO DE INVESTIGACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[180px]">NÚMERO DE ESTUDIANTES VINCULADOS A TRABAJOS DE GRADO EN LOS ÚLTIMOS 5 AÑOS</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[200px]">LÍNEAS DE INVESTIGACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[150px]">NÚMERO DE PROYECTOS DE INVESTIGACIÓN CON RECURSOS INTERNOS</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[150px]">NÚMERO DE PROYECTOS DE INVESTIGACIÓN CON RECURSOS EXTERNOS</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[100px] bg-blue-100">NÚMERO TOTAL DE PROYECTOS</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[200px]">NÚMERO DE ARTÍCULOS EN REVISTAS INDEXADAS NACIONALES (Publindex) EN LOS ÚLTIMOS 5 AÑOS</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[200px]">NÚMERO DE ARTÍCULOS EN REVISTAS INDEXADAS INTERNACIONALES (Scopus / WoS)</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[180px]">NÚMERO DE LIBROS O CAPÍTULOS DE LIBROS DE INVESTIGACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[200px]">NÚMERO DE PATENTES, DISEÑOS INDUSTRIALES O REGISTROS DE SOFTWARE</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[150px]">NÚMERO DE PRODUCTOS DE CREACIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[100px] bg-blue-100">NÚMERO TOTAL DE PRODUCCIÓN</TableHead>
                  <TableHead className="py-2 px-1 border text-xs font-medium uppercase tracking-wider align-middle text-center min-w-[80px]">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {tableData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="p-0 border text-center align-middle h-10 min-w-[40px]">{row.no}</TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.nombreGrupo} onChange={(e) => handleInputChange(row.id, 'nombreGrupo', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.clasificacionMinciencias} onChange={(e) => handleInputChange(row.id, 'clasificacionMinciencias', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-center bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.profesoresVinculadosGrupo ?? ''} onChange={(e) => handleInputChange(row.id, 'profesoresVinculadosGrupo', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.estudiantesTrabajosGrado ?? ''} onChange={(e) => handleInputChange(row.id, 'estudiantesTrabajosGrado', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border align-middle h-10"><Input value={row.lineasInvestigacion} onChange={(e) => handleInputChange(row.id, 'lineasInvestigacion', e.target.value)} className="w-full h-full text-xs border-none focus:ring-0 px-1 text-left bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.proyectosRecursosInternos ?? ''} onChange={(e) => handleInputChange(row.id, 'proyectosRecursosInternos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.proyectosRecursosExternos ?? ''} onChange={(e) => handleInputChange(row.id, 'proyectosRecursosExternos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{row.numeroTotalProyectos}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.articulosIndexadosNacionales ?? ''} onChange={(e) => handleInputChange(row.id, 'articulosIndexadosNacionales', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.articulosIndexadosInternacionales ?? ''} onChange={(e) => handleInputChange(row.id, 'articulosIndexadosInternacionales', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.librosCapitulos ?? ''} onChange={(e) => handleInputChange(row.id, 'librosCapitulos', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.patentesDisenosSoftware ?? ''} onChange={(e) => handleInputChange(row.id, 'patentesDisenosSoftware', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10"><Input type="number" min="0" value={row.productosCreacion ?? ''} onChange={(e) => handleInputChange(row.id, 'productosCreacion', e.target.value)} className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 bg-transparent"/></TableCell>
                    <TableCell className="p-1 border text-center align-middle h-10 bg-blue-100 text-xs font-medium">{row.numeroTotalProduccion}</TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10">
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
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Grupo de Investigación
            </Button>
          </div>
          <Alert variant="default" className="mt-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Nota</AlertTitle>
            <AlertDescription className="text-xs">
              La información de este cuadro debe coincidir con la registrada en el sistema de información de Minciencias y demás sistemas de información institucionales sobre investigación.
              Las celdas en azul son calculadas automáticamente.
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

export default CMInvestigacionInstitucionalPage;

    