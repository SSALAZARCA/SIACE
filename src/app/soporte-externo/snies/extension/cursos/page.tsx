
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2 , Database, Sparkles, Loader2} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Papa from "papaparse";

const cursoSniesSchema = z.object({
  codigoCurso: z.string().min(1, "Código del curso es requerido."),
  nombreCurso: z.string().min(1, "Nombre del curso es requerido."),
  idCineCampoDetallado: z.string().min(1, "ID CINE Campo Detallado es requerido."),
  esExtension: z.boolean().default(false),
  activo: z.boolean().default(false),
});

type CursoSnies = z.infer<typeof cursoSniesSchema> & { id: string };

const SNIES_CURSOS_HEADERS: Record<keyof Omit<CursoSnies, 'id'>, string> = {
    codigoCurso: "CODIGO_CURSO",
    nombreCurso: "NOMBRE_CURSO",
    idCineCampoDetallado: "ID_CINE_CAMPO_DETALLADO",
    esExtension: "ES_EXTENSION",
    activo: "ACTIVO",
};
const allCursoFieldKeys = Object.keys(SNIES_CURSOS_HEADERS) as (keyof Omit<CursoSnies, 'id'>)[];


const SniesCursosPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registrosCursos, setRegistrosCursos] = useState<CursoSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const cursoForm = useForm<z.infer<typeof cursoSniesSchema>>({
    resolver: zodResolver(cursoSniesSchema),
    defaultValues: {
      codigoCurso: "",
      nombreCurso: "",
      idCineCampoDetallado: "",
      esExtension: false,
      activo: false,
    },
  });

  function onCursoSubmit(values: z.infer<typeof cursoSniesSchema>) {
    const newCurso: CursoSnies = { id: `curso-${Date.now()}`, ...values };
    setRegistrosCursos((prev) => [...prev, newCurso]);
    cursoForm.reset();
  }

  const removeRegistroCurso = (id: string) => {
    setRegistrosCursos((prev) => prev.filter((reg) => reg.id !== id));
  };

  const handleGenerateCsvCursos = () => {
    setIsGenerating(true);
    const headers = allCursoFieldKeys.map(key => SNIES_CURSOS_HEADERS[key]);
    const dataToExport = registrosCursos.map((reg) => {
      const exportedRow: any = {};
      allCursoFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'esExtension' || key === 'activo') {
          exportedRow[SNIES_CURSOS_HEADERS[key]] = value ? "S" : "N";
        } else {
          exportedRow[SNIES_CURSOS_HEADERS[key]] = value;
        }
      });
      return exportedRow;
    });

    const csv = Papa.unparse({
        fields: headers,
        data: dataToExport.map(row => headers.map(header => row[header]))
    }, { quotes: false, delimiter: ";", header: true });

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "CURSOS.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  const handleAutoFill = async () => {
    setIsAutoFilling(true);
    try {
      const response = await fetch('/api/auto-fill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'SNIES',
          seccion: 'informacion',
          datosExistentes: registrosCursos,
        }),
      });
      const data = await response.json();
      if (data.success && data.datos) {
        // Merge auto-fill data with existing form
        Object.keys(data.datos).forEach((key) => {
          const value = data.datos[key];
          if (value !== null && value !== undefined) {
            const field = document.querySelector(`[name="${key}"]`) as HTMLInputElement;
            if (field) {
              const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype, 'value'
              )?.set;
              nativeInputValueSetter?.call(field, String(value));
              field.dispatchEvent(new Event('input', { bubbles: true }));
              field.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        });
      }
    } catch (error) {
      console.error('Error en auto-fill:', error);
    } finally {
      setIsAutoFilling(false);
    }
  };

  const handleAiFill = async () => {
    setIsAiFilling(true);
    try {
      const pageUrl = window.location.pathname;
      const response = await fetch('/api/ai-fill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageUrl,
          datosExistentes: registrosCursos,
        }),
      });
      const data = await response.json();
      if (data.success && data.datos) {
        Object.keys(data.datos).forEach((key) => {
          const value = data.datos[key];
          if (value !== null && value !== undefined) {
            const field = document.querySelector(`[name="${key}"]`) as HTMLInputElement;
            if (field) {
              const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype, 'value'
              )?.set;
              nativeInputValueSetter?.call(field, String(value));
              field.dispatchEvent(new Event('input', { bubbles: true }));
              field.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        });
      }
    } catch (error) {
      console.error('Error en IA fill:', error);
    } finally {
      setIsAiFilling(false);
    }
  };



  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href="/soporte-externo/snies/extension" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Extensión SNIES
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: CURSOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Cursos para el SNIES.
            Los campos marcados con * son obligatorios.
          </CardDescription>
        
          <div className="flex gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAutoFill}
              disabled={isAutoFilling}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
            >
              {isAutoFilling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cargando...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Auto-fill desde Base de Datos
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAiFill}
              disabled={isAiFilling}
              className="bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
            >
              {isAiFilling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  IA-fill
                </>
              )}
            </Button>
          </div>
</CardHeader>
        <CardContent>
          <Form {...cursoForm}>
            <form onSubmit={cursoForm.handleSubmit(onCursoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={cursoForm.control} name="codigoCurso" render={({ field }) => (<FormItem><FormLabel>Código del Curso*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={cursoForm.control} name="nombreCurso" render={({ field }) => (<FormItem><FormLabel>Nombre del Curso*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={cursoForm.control} name="idCineCampoDetallado" render={({ field }) => (<FormItem><FormLabel>ID CINE Campo Detallado*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Clasificación Única de Ocupaciones.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={cursoForm.control}
                  name="esExtension"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Es de Extensión?*</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={cursoForm.control}
                  name="activo"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Está Activo?*</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Curso a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Cursos a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allCursoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_CURSOS_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrosCursos.map((reg) => (
                  <TableRow key={reg.id}>
                    {allCursoFieldKeys.map(key => (
                      <TableCell key={`cell-curso-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'esExtension' || key === 'activo') ? (reg[key] ? "S" : "N") : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroCurso(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosCursos.length === 0 && (<TableRow><TableCell colSpan={allCursoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay cursos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsvCursos} disabled={isGenerating || registrosCursos.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Cursos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesCursosPage;
