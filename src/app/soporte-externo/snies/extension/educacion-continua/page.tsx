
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Papa from "papaparse";

// Esquema para EDUCACION_CONTINUA (Cursos)
const educacionContinuaSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoCurso: z.string().min(1, "Código del curso es requerido."),
  numHoras: z.coerce.number().int().min(0, "Número de horas debe ser >= 0").optional().nullable(),
  idTipoCursoExtension: z.string().optional().nullable(),
  valorCurso: z.coerce.number().min(0, "Valor del curso debe ser >= 0").optional().nullable(),
});
type EducacionContinuaSnies = z.infer<typeof educacionContinuaSniesSchema> & { id: string };

const SNIES_EDUCACION_CONTINUA_HEADERS: Record<keyof Omit<EducacionContinuaSnies, 'id'>, string> = {
    ano: "AÑO",
    semestre: "SEMESTRE",
    codigoCurso: "CODIGO_CURSO",
    numHoras: "NUM_HORAS",
    idTipoCursoExtension: "ID_TIPO_CURSO_EXTENSION",
    valorCurso: "VALOR_CURSO",
};
const allEducacionContinuaFieldKeys = Object.keys(SNIES_EDUCACION_CONTINUA_HEADERS) as (keyof Omit<EducacionContinuaSnies, 'id'>)[];

// Esquema para EDUCACION_CONTINUA_DOCENTES
const educacionContinuaDocenteSniesSchema = z.object({
  anoDocente: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreDocente: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoCursoDocente: z.string().min(1, "Código del curso es requerido."),
  idTipoDocumentoDocente: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumentoDocente: z.string().min(1, "Número de Documento es requerido."),
});
type EducacionContinuaDocenteSnies = z.infer<typeof educacionContinuaDocenteSniesSchema> & { id: string };

const SNIES_EDUCACION_CONTINUA_DOCENTES_HEADERS: Record<keyof Omit<EducacionContinuaDocenteSnies, 'id'>, string> = {
    anoDocente: "AÑO_INF",
    semestreDocente: "SEMESTRE_INF",
    codigoCursoDocente: "CODIGO_CURSO",
    idTipoDocumentoDocente: "ID_TIPO_DOCUMENTO",
    numDocumentoDocente: "NUM_DOCUMENTO",
};
const allEducacionContinuaDocenteFieldKeys = Object.keys(SNIES_EDUCACION_CONTINUA_DOCENTES_HEADERS) as (keyof Omit<EducacionContinuaDocenteSnies, 'id'>)[];

// Esquema para EDUCACION_CONTINUA_BENEFICIARIOS
const educacionContinuaBeneficiarioSniesSchema = z.object({
  anoBenef: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreBenef: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoCursoBenef: z.string().min(1, "Código del curso es requerido."),
  idTipoBenefExtension: z.string().min(1, "ID Tipo Benef. Extensión es requerido."),
  cantidadBeneficiarios: z.coerce.number().int().min(0, "Cantidad debe ser >= 0").optional().nullable(),
});
type EducacionContinuaBeneficiarioSnies = z.infer<typeof educacionContinuaBeneficiarioSniesSchema> & { id: string };

const SNIES_EDUCACION_CONTINUA_BENEFICIARIOS_HEADERS: Record<keyof Omit<EducacionContinuaBeneficiarioSnies, 'id'>, string> = {
    anoBenef: "AÑO",
    semestreBenef: "SEMESTRE",
    codigoCursoBenef: "CODIGO_CURSO",
    idTipoBenefExtension: "ID_TIPO_BENEF_EXTENSION",
    cantidadBeneficiarios: "CANTIDAD_BENEFICIARIOS",
};
const allEducacionContinuaBeneficiarioFieldKeys = Object.keys(SNIES_EDUCACION_CONTINUA_BENEFICIARIOS_HEADERS) as (keyof Omit<EducacionContinuaBeneficiarioSnies, 'id'>)[];


const SniesEducacionContinuaPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<EducacionContinuaSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [registrosDocentes, setRegistrosDocentes] = useState<EducacionContinuaDocenteSnies[]>([]);
  const [isGeneratingDocentes, setIsGeneratingDocentes] = useState(false);

  const [registrosBeneficiarios, setRegistrosBeneficiarios] = useState<EducacionContinuaBeneficiarioSnies[]>([]);
  const [isGeneratingBeneficiarios, setIsGeneratingBeneficiarios] = useState(false);

  const form = useForm<z.infer<typeof educacionContinuaSniesSchema>>({
    resolver: zodResolver(educacionContinuaSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      codigoCurso: "",
      numHoras: null,
      idTipoCursoExtension: null,
      valorCurso: null,
    },
  });

  const docenteForm = useForm<z.infer<typeof educacionContinuaDocenteSniesSchema>>({
    resolver: zodResolver(educacionContinuaDocenteSniesSchema),
    defaultValues: {
      anoDocente: new Date().getFullYear(),
      semestreDocente: 1,
      codigoCursoDocente: "",
      idTipoDocumentoDocente: "",
      numDocumentoDocente: "",
    },
  });

  const beneficiarioForm = useForm<z.infer<typeof educacionContinuaBeneficiarioSniesSchema>>({
    resolver: zodResolver(educacionContinuaBeneficiarioSniesSchema),
    defaultValues: {
      anoBenef: new Date().getFullYear(),
      semestreBenef: 1,
      codigoCursoBenef: "",
      idTipoBenefExtension: "",
      cantidadBeneficiarios: null,
    },
  });

  function onSubmit(values: z.infer<typeof educacionContinuaSniesSchema>) {
    const newRegistro: EducacionContinuaSnies = { id: `ec-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({
        ...form.getValues(), 
        codigoCurso: "",
        numHoras: null,
        idTipoCursoExtension: null,
        valorCurso: null,
    });
    docenteForm.setValue("codigoCursoDocente", newRegistro.codigoCurso);
    beneficiarioForm.setValue("codigoCursoBenef", newRegistro.codigoCurso);
  }

  function onDocenteSubmit(values: z.infer<typeof educacionContinuaDocenteSniesSchema>) {
    const newRegistro: EducacionContinuaDocenteSnies = { id: `ecd-${Date.now()}`, ...values };
    setRegistrosDocentes((prev) => [...prev, newRegistro]);
    docenteForm.reset({
        ...docenteForm.getValues(), 
        codigoCursoDocente: values.codigoCursoDocente,
        idTipoDocumentoDocente: "",
        numDocumentoDocente: "",
    });
  }

  function onBeneficiarioSubmit(values: z.infer<typeof educacionContinuaBeneficiarioSniesSchema>) {
    const newRegistro: EducacionContinuaBeneficiarioSnies = { id: `ecb-${Date.now()}`, ...values };
    setRegistrosBeneficiarios((prev) => [...prev, newRegistro]);
    beneficiarioForm.reset({
        ...beneficiarioForm.getValues(), 
        codigoCursoBenef: values.codigoCursoBenef,
        idTipoBenefExtension: "",
        cantidadBeneficiarios: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };

  const removeRegistroDocente = (id: string) => {
    setRegistrosDocentes((prev) => prev.filter((reg) => reg.id !== id));
  };

  const removeRegistroBeneficiario = (id: string) => {
    setRegistrosBeneficiarios((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = (
    data: any[], 
    fieldMap: Record<string, string>, 
    orderedKeys: string[], 
    filename: string, 
    setIsGeneratingState: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    setIsGeneratingState(true);
    const headers = orderedKeys.map(key => fieldMap[key]);
    const dataToExport = data.map((reg) => {
      const exportedRow: any = {};
      orderedKeys.forEach(key => {
        const value = reg[key];
         if (value === null || value === undefined) {
            exportedRow[fieldMap[key]] = "";
        } else {
            exportedRow[fieldMap[key]] = String(value);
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
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGeneratingState(false);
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
          datosExistentes: registros,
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
          datosExistentes: registros,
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
      
      {/* Card para EDUCACION_CONTINUA */}
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: EDUCACION_CONTINUA</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Educación Continua para el SNIES.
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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={form.control} name="ano" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="semestre" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="codigoCurso" render={({ field }) => (<FormItem><FormLabel>Código del Curso*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={form.control} name="numHoras" render={({ field }) => (<FormItem><FormLabel>Número de Horas</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="idTipoCursoExtension" render={({ field }) => (<FormItem><FormLabel>ID Tipo Curso Extensión</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla de referencia SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={form.control} name="valorCurso" render={({ field }) => (<FormItem><FormLabel>Valor del Curso</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Curso a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Cursos de Educación Continua a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allEducacionContinuaFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_EDUCACION_CONTINUA_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEducacionContinuaFieldKeys.map(key => (
                      <TableCell key={`cell-ec-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allEducacionContinuaFieldKeys.length + 1} className="text-center text-muted-foreground">No hay cursos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registros, SNIES_EDUCACION_CONTINUA_HEADERS, allEducacionContinuaFieldKeys, "EDUCACION_CONTINUA.csv", setIsGenerating)} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Educ. Continua)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para EDUCACION_CONTINUA_DOCENTES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: EDUCACION_CONTINUA_DOCENTES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Docentes de Educación Continua para el SNIES.
            El "Código del Curso" debe coincidir con un curso registrado en la tabla anterior.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...docenteForm}>
            <form onSubmit={docenteForm.handleSubmit(onDocenteSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={docenteForm.control} name="anoDocente" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={docenteForm.control} name="semestreDocente" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={docenteForm.control} name="codigoCursoDocente" render={({ field }) => (<FormItem><FormLabel>Código del Curso*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un curso arriba.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={docenteForm.control} name="idTipoDocumentoDocente" render={({ field }) => (<FormItem><FormLabel>ID Tipo Documento*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={docenteForm.control} name="numDocumentoDocente" render={({ field }) => (<FormItem><FormLabel>Número de Documento*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Docente a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Docentes de Educación Continua a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allEducacionContinuaDocenteFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_EDUCACION_CONTINUA_DOCENTES_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrosDocentes.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEducacionContinuaDocenteFieldKeys.map(key => (
                      <TableCell key={`cell-ecd-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroDocente(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosDocentes.length === 0 && (<TableRow><TableCell colSpan={allEducacionContinuaDocenteFieldKeys.length + 1} className="text-center text-muted-foreground">No hay docentes añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosDocentes, SNIES_EDUCACION_CONTINUA_DOCENTES_HEADERS, allEducacionContinuaDocenteFieldKeys, "EDUCACION_CONTINUA_DOCENTES.csv", setIsGeneratingDocentes)} disabled={isGeneratingDocentes || registrosDocentes.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingDocentes ? "Generando..." : "Generar CSV (Docentes Ed. Cont.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para EDUCACION_CONTINUA_BENEFICIARIOS */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: EDUCACION_CONTINUA_BENEFICIARIOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Beneficiarios de Educación Continua para el SNIES.
            El "Código del Curso" debe coincidir con un curso registrado en la primera tabla.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...beneficiarioForm}>
            <form onSubmit={beneficiarioForm.handleSubmit(onBeneficiarioSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={beneficiarioForm.control} name="anoBenef" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={beneficiarioForm.control} name="semestreBenef" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={beneficiarioForm.control} name="codigoCursoBenef" render={({ field }) => (<FormItem><FormLabel>Código del Curso*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un curso arriba.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={beneficiarioForm.control} name="idTipoBenefExtension" render={({ field }) => (<FormItem><FormLabel>ID Tipo Benef. Extensión*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={beneficiarioForm.control} name="cantidadBeneficiarios" render={({ field }) => (<FormItem><FormLabel>Cantidad Beneficiarios*</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Beneficiarios a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Beneficiarios de Educación Continua a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allEducacionContinuaBeneficiarioFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_EDUCACION_CONTINUA_BENEFICIARIOS_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrosBeneficiarios.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEducacionContinuaBeneficiarioFieldKeys.map(key => (
                      <TableCell key={`cell-ecb-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroBeneficiario(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosBeneficiarios.length === 0 && (<TableRow><TableCell colSpan={allEducacionContinuaBeneficiarioFieldKeys.length + 1} className="text-center text-muted-foreground">No hay beneficiarios añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosBeneficiarios, SNIES_EDUCACION_CONTINUA_BENEFICIARIOS_HEADERS, allEducacionContinuaBeneficiarioFieldKeys, "EDUCACION_CONTINUA_BENEFICIARIOS.csv", setIsGeneratingBeneficiarios)} disabled={isGeneratingBeneficiarios || registrosBeneficiarios.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingBeneficiarios ? "Generando..." : "Generar CSV (Benef. Ed. Cont.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesEducacionContinuaPage;

    
