
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, Info, Trash2, PlusCircle } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

interface CohorteDesercionData {
  id: string;
  numeroCohorte: string;
  desercionAlFinalizar: number | null;
  desercionDosPeriodosPost: number | null;
  causasDesercion: string;
}

const initialCohorteData = (): CohorteDesercionData => ({
  id: `cohorte-${Date.now()}-${Math.random()}`,
  numeroCohorte: "",
  desercionAlFinalizar: null,
  desercionDosPeriodosPost: null,
  causasDesercion: "",
});

const CMDesercionPosgradoPage = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const [cohortes, setCohortes] = useState<CohorteDesercionData[]>(() => [initialCohorteData()]);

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

  const handleInputChange = (id: string, field: keyof Omit<CohorteDesercionData, 'id'>, value: string | number | null) => {
    setCohortes(prevCohortes =>
      prevCohortes.map(cohorte => {
        if (cohorte.id === id) {
          if (field === 'desercionAlFinalizar' || field === 'desercionDosPeriodosPost') {
            const numericValue = value === '' || value === null ? null : parseFloat(value as string);
            if (numericValue !== null && (isNaN(numericValue) || numericValue < 0 || numericValue > 100)) {
              return cohorte; // Mantener valor anterior si no es válido
            }
            return { ...cohorte, [field]: numericValue };
          }
          return { ...cohorte, [field]: value };
        }
        return cohorte;
      })
    );
  };

  const addCohorte = () => {
    setCohortes(prev => [...prev, initialCohorteData()]);
  };

  const removeCohorte = (id: string) => {
    setCohortes(prev => prev.filter(cohorte => cohorte.id !== id));
  };

  const promedios = useMemo(() => {
    const validDesercionFinalizar = cohortes
      .map(c => c.desercionAlFinalizar)
      .filter(v => v !== null && !isNaN(v)) as number[];
    const validDesercionPost = cohortes
      .map(c => c.desercionDosPeriodosPost)
      .filter(v => v !== null && !isNaN(v)) as number[];

    const promedioFinalizar = validDesercionFinalizar.length > 0
      ? (validDesercionFinalizar.reduce((sum, val) => sum + val, 0) / validDesercionFinalizar.length).toFixed(1)
      : "#¡DIV/0!";
    const promedioPost = validDesercionPost.length > 0
      ? (validDesercionPost.reduce((sum, val) => sum + val, 0) / validDesercionPost.length).toFixed(1)
      : "#¡DIV/0!";
      
    // Para la columna "Total", es ambiguo sumar porcentajes directamente. Se podría mostrar el número de cohortes.
    // Por ahora, dejaremos la columna "Total" del pie de página vacía o con un guion, ya que el formato CNA no lo especifica claramente para porcentajes.

    return {
      promedioFinalizar,
      promedioPost,
    };
  }, [cohortes]);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    console.log("Generando Cuadro Maestro de Deserción por Cohorte (Posgrado) para CNA");
    console.log("Datos de las cohortes:", { data: cohortes, programaId });
    console.log("Promedios:", promedios);

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro Maestro de Deserción para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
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
            CUADRO No. 03. ESTUDIANTES: MATRICULADOS Y DESERCIÓN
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
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">COHORTE N°</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">% deserción al finalizar el programa</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">% deserción dos períodos posteriores al finalizar el programa</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle min-w-[300px]">Descripción causas de la deserción</TableHead>
                  <TableHead className="py-2 px-1 border text-center text-xs font-medium uppercase tracking-wider align-middle">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200">
                {cohortes.map((cohorte) => (
                  <TableRow key={cohorte.id}>
                    <TableCell className="p-0 border align-middle h-10">
                      <Input
                        value={cohorte.numeroCohorte}
                        onChange={(e) => handleInputChange(cohorte.id, 'numeroCohorte', e.target.value)}
                        className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"
                        placeholder="Ej: 2020-I ó 1"
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10">
                      <Input
                        type="number"
                        min="0" max="100" step="0.1"
                        value={cohorte.desercionAlFinalizar ?? ''}
                        onChange={(e) => handleInputChange(cohorte.id, 'desercionAlFinalizar', e.target.value)}
                        className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10">
                      <Input
                        type="number"
                        min="0" max="100" step="0.1"
                        value={cohorte.desercionDosPeriodosPost ?? ''}
                        onChange={(e) => handleInputChange(cohorte.id, 'desercionDosPeriodosPost', e.target.value)}
                        className="w-full h-full text-center text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent"
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="p-0 border align-middle h-10">
                      <Textarea
                        value={cohorte.causasDesercion}
                        onChange={(e) => handleInputChange(cohorte.id, 'causasDesercion', e.target.value)}
                        className="w-full h-full text-xs border-none focus:ring-0 px-1 py-0.5 bg-transparent resize-none"
                        rows={1}
                        placeholder="Describa brevemente..."
                        disabled={!programaId}
                      />
                    </TableCell>
                    <TableCell className="p-0 border text-center align-middle h-10">
                      <Button variant="ghost" size="icon" onClick={() => removeCohorte(cohorte.id)} aria-label="Eliminar Cohorte" className="h-8 w-8" disabled={!programaId}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50 font-medium h-10">
                  <TableHead className="py-2 px-2 border text-right text-xs align-middle">TOTAL PROGRAMA</TableHead>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promedios.promedioFinalizar}{promedios.promedioFinalizar !== "#¡DIV/0!" ? "%" : ""}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100">{promedios.promedioPost}{promedios.promedioPost !== "#¡DIV/0!" ? "%" : ""}</TableCell>
                  <TableCell className="py-2 px-1 border text-center text-xs align-middle bg-blue-100" colSpan={2}></TableCell> {/* Columna Total y Acciones vacías */}
                </TableRow>
              </TableFooter>
            </Table>
          </div>
          <div className="mt-4 flex justify-start">
            <Button variant="outline" size="sm" onClick={addCohorte} disabled={!programaId}>
              <PlusCircle className="mr-2 h-4 w-4" /> Añadir Cohorte
            </Button>
          </div>

           <Alert variant="default" className="mt-6">
             <Info className="h-4 w-4" />
             <AlertTitle>Nota Aclaratoria</AlertTitle>
             <AlertDescription className="text-xs">
               En caso de diferentes lugares de desarrollo, diferentes nivel de formación para programa que se ofertan por ciclo propedéutico y /o diferentes modalidades en el caso de los registros calificados Únicos, relacionar la información de manera independiente.
               Las celdas de promedio son calculadas. Ingrese los porcentajes de deserción para cada cohorte.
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

export default CMDesercionPosgradoPage;
