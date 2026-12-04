
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2, CalendarIcon , Database, Sparkles, Loader2} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

// Esquema Zod para ACTIVIDAD_CULTURAL
const actividadCulturalSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacional: z.string().optional().nullable(),
  codigoActividad: z.string().min(1, "Código de actividad requerido"),
  descripcionActividad: z.string().min(1, "Descripción requerida"),
  idTipoActividadCultural: z.string().optional().nullable(), 
  fechaInicio: z.date().optional().nullable(),
  fechaFinal: z.date().optional().nullable(),
  idFuenteNacional: z.string().optional().nullable(),
  vlrFinanciacionNacional: z.coerce.number().optional().nullable(),
  idPaisFinanciador: z.string().optional().nullable(), 
  nombreEntidadFteInternac: z.string().optional().nullable(),
  idFuenteInternacional: z.string().optional().nullable(),
  vlrFinanciacionInternacional: z.coerce.number().optional().nullable(),
});
type ActividadCulturalSnies = z.infer<typeof actividadCulturalSniesSchema> & { id: string };

const SNIES_ACTIVIDAD_CULTURAL_HEADERS: Record<keyof Omit<ActividadCulturalSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    codigoUnidadOrganizacional: "COD_UNIDAD_ORGANIZACIONAL",
    codigoActividad: "COD_ACTIVIDAD",
    descripcionActividad: "DESCRIPCION_ACTIVIDAD",
    idTipoActividadCultural: "ID_TIPO_ACTIVIDAD_CULTURAL",
    fechaInicio: "FECHA_INICIO",
    fechaFinal: "FECHA_FINAL",
    idFuenteNacional: "ID_FUENTE_NACIONAL",
    vlrFinanciacionNacional: "VLR_FINANCIACION_NACIONAL",
    idPaisFinanciador: "ID_PAIS_FINANCIADOR",
    nombreEntidadFteInternac: "NOMBRE_ENTIDAD_FTE_INTERNAC",
    idFuenteInternacional: "ID_FUENTE_INTERNACIONAL",
    vlrFinanciacionInternacional: "VLR_FINANCIACION_INTERNACIONAL",
};
const allActividadCulturalFieldKeys = Object.keys(SNIES_ACTIVIDAD_CULTURAL_HEADERS) as (keyof Omit<ActividadCulturalSnies, 'id'>)[];

// Esquema Zod para ACT_CULTURAL_REC_HUMANO
const recHumanoCulturalSniesSchema = z.object({
  anoRecHum: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido").optional(),
  semestreRecHum: z.coerce.number().int().min(1, "Semestre debe ser 1 o 2").max(2, "Semestre debe ser 1 o 2").optional(),
  codigoActividadRecHum: z.string().min(1, "Código de actividad requerido"),
  codigoUnidadOrganizacionalRecHum: z.string().optional().nullable(),
  idTipoDocumentoRecHum: z.string().min(1, "ID Tipo Documento requerido"),
  numDocumentoRecHum: z.string().min(1, "Número de Documento requerido"),
  dedicacionRecHum: z.string().min(1, "Dedicación requerida"),
});
type RecHumanoCulturalSnies = z.infer<typeof recHumanoCulturalSniesSchema> & { id: string };

const SNIES_ACT_CULTURAL_REC_HUMANO_HEADERS: Record<keyof Omit<RecHumanoCulturalSnies, 'id'>, string> = {
    anoRecHum: "ANO_INF",
    semestreRecHum: "SEMESTRE_INF",
    codigoUnidadOrganizacionalRecHum: "COD_UNIDAD_ORGANIZACIONAL",
    codigoActividadRecHum: "COD_ACTIVIDAD",
    idTipoDocumentoRecHum: "ID_TIPO_DOCUMENTO",
    numDocumentoRecHum: "NUM_DOCUMENTO",
    dedicacionRecHum: "DEDICACION",
};
const allRecHumanoCulturalFieldKeys = Object.keys(SNIES_ACT_CULTURAL_REC_HUMANO_HEADERS) as (keyof Omit<RecHumanoCulturalSnies, 'id'>)[];


const SniesActividadCulturalPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registrosActividad, setRegistrosActividad] = useState<ActividadCulturalSnies[]>([]);
  const [isGeneratingActividad, setIsGeneratingActividad] = useState(false);

  const [registrosRecHumano, setRegistrosRecHumano] = useState<RecHumanoCulturalSnies[]>([]);
  const [isGeneratingRecHumano, setIsGeneratingRecHumano] = useState(false);

  const actividadForm = useForm<z.infer<typeof actividadCulturalSniesSchema>>({
    resolver: zodResolver(actividadCulturalSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      codigoUnidadOrganizacional: null,
      codigoActividad: "",
      descripcionActividad: "",
      idTipoActividadCultural: null,
      fechaInicio: null,
      fechaFinal: null,
      idFuenteNacional: null,
      vlrFinanciacionNacional: null,
      idPaisFinanciador: null,
      nombreEntidadFteInternac: null,
      idFuenteInternacional: null,
      vlrFinanciacionInternacional: null,
    },
  });

  const recHumanoForm = useForm<z.infer<typeof recHumanoCulturalSniesSchema>>({
    resolver: zodResolver(recHumanoCulturalSniesSchema),
    defaultValues: {
      anoRecHum: new Date().getFullYear(),
      semestreRecHum: 1,
      codigoUnidadOrganizacionalRecHum: null,
      codigoActividadRecHum: "",
      idTipoDocumentoRecHum: "",
      numDocumentoRecHum: "",
      dedicacionRecHum: "",
    },
  });

  function onActividadSubmit(values: z.infer<typeof actividadCulturalSniesSchema>) {
    const newRegistro: ActividadCulturalSnies = { id: `actc-${Date.now()}`, ...values };
    setRegistrosActividad((prev) => [...prev, newRegistro]);
    actividadForm.reset({
        ...actividadForm.getValues(), 
        codigoActividad: "",
        descripcionActividad: "",
        idTipoActividadCultural: null, 
        fechaInicio: null,
        fechaFinal: null,
        idFuenteNacional: null,
        vlrFinanciacionNacional: null,
        idPaisFinanciador: null,
        nombreEntidadFteInternac: null,
        idFuenteInternacional: null,
        vlrFinanciacionInternacional: null,
    });
    // Optionally prefill codigoActividad in other forms if needed
    recHumanoForm.setValue("codigoActividadRecHum", newRegistro.codigoActividad);
  }

  function onRecHumanoSubmit(values: z.infer<typeof recHumanoCulturalSniesSchema>) {
    const newRegistro: RecHumanoCulturalSnies = { id: `rhc-${Date.now()}`, ...values };
    setRegistrosRecHumano((prev) => [...prev, newRegistro]);
    recHumanoForm.reset({
        ...recHumanoForm.getValues(),
        codigoActividadRecHum: values.codigoActividadRecHum, // Keep codigoActividad if user wants to add multiple resources to same activity
        idTipoDocumentoRecHum: "",
        numDocumentoRecHum: "",
        dedicacionRecHum: "",
    });
  }

  const removeRegistroActividad = (id: string) => setRegistrosActividad((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroRecHumano = (id: string) => setRegistrosRecHumano((prev) => prev.filter((reg) => reg.id !== id));
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = (
    data: any[], 
    fieldMap: Record<string, string>, 
    orderedKeys: string[], 
    filename: string, 
    setIsGenerating: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    setIsGenerating(true);
    const headers = orderedKeys.map(key => fieldMap[key]);
    const dataToExport = data.map((reg) => {
      const exportedRow: any = {};
      orderedKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaInicio' || key === 'fechaFinal') {
          exportedRow[fieldMap[key]] = formatDateForSnies(value as Date | null);
        } else if (typeof value === 'number' && value !== null) {
            exportedRow[fieldMap[key]] = value;
        } else if (value === null || value === undefined) {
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
          datosExistentes: registrosActividad,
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
          datosExistentes: registrosActividad,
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
      
      {/* Card para ACTIVIDAD_CULTURAL */}
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: ACTIVIDAD_CULTURAL</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Actividad Cultural para el SNIES.
            Los campos marcados con * son obligatorios según el formato SNIES.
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
          <Form {...actividadForm}>
            <form onSubmit={actividadForm.handleSubmit(onActividadSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={actividadForm.control} name="ano" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="semestre" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="codigoUnidadOrganizacional" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="codigoActividad" render={({ field }) => (<FormItem><FormLabel>Código Actividad*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={actividadForm.control} name="descripcionActividad" render={({ field }) => (<FormItem><FormLabel>Descripción Actividad*</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={actividadForm.control} name="idTipoActividadCultural" render={({ field }) => (<FormItem><FormLabel>ID Tipo Actividad Cultural</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="fechaInicio" render={({ field }) => (
                    <FormItem className="flex flex-col"><FormLabel>Fecha Inicio</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
                <FormField control={actividadForm.control} name="fechaFinal" render={({ field }) => (
                     <FormItem className="flex flex-col"><FormLabel>Fecha Final</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                           <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Financiación Nacional (Opcional)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={actividadForm.control} name="idFuenteNacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Nacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="vlrFinanciacionNacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Nacional</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Financiación Internacional (Opcional)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={actividadForm.control} name="idPaisFinanciador" render={({ field }) => (<FormItem><FormLabel>ID País Financiador</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="nombreEntidadFteInternac" render={({ field }) => (<FormItem><FormLabel>Nombre Entidad Fuente Int.</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="idFuenteInternacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Internacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="vlrFinanciacionInternacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Int.</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
              </div>

              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Actividad a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Actividades Culturales a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allActividadCulturalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_ACTIVIDAD_CULTURAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosActividad.map((reg) => (
                  <TableRow key={reg.id}>
                    {allActividadCulturalFieldKeys.map(key => (
                      <TableCell key={`cell-act-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaInicio' || key === 'fechaFinal') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroActividad(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosActividad.length === 0 && (<TableRow><TableCell colSpan={allActividadCulturalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay actividades añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosActividad, SNIES_ACTIVIDAD_CULTURAL_HEADERS, allActividadCulturalFieldKeys, "ACTIVIDAD_CULTURAL.csv", setIsGeneratingActividad)} disabled={isGeneratingActividad || registrosActividad.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingActividad ? "Generando..." : "Generar CSV (Actividad Cultural)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para ACT_CULTURAL_REC_HUMANO */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: ACT_CULTURAL_REC_HUMANO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Recurso Humano vinculado a Actividades Culturales.
            El "Código Actividad" debe coincidir con una actividad cultural registrada arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...recHumanoForm}>
            <form onSubmit={recHumanoForm.handleSubmit(onRecHumanoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={recHumanoForm.control} name="anoRecHum" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="semestreRecHum" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="codigoUnidadOrganizacionalRecHum" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="codigoActividadRecHum" render={({ field }) => (<FormItem><FormLabel>Código Actividad*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={recHumanoForm.control} name="idTipoDocumentoRecHum" render={({ field }) => (<FormItem><FormLabel>ID Tipo Documento*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="numDocumentoRecHum" render={({ field }) => (<FormItem><FormLabel>Número de Documento*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="dedicacionRecHum" render={({ field }) => (<FormItem><FormLabel>Dedicación*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Ej: Horas, %.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Recurso Humano a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Recursos Humanos (Act. Cultural) a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allRecHumanoCulturalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_ACT_CULTURAL_REC_HUMANO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosRecHumano.map((reg) => (
                  <TableRow key={reg.id}>
                    {allRecHumanoCulturalFieldKeys.map(key => (
                      <TableCell key={`cell-rhc-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroRecHumano(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosRecHumano.length === 0 && (<TableRow><TableCell colSpan={allRecHumanoCulturalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay recursos humanos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosRecHumano, SNIES_ACT_CULTURAL_REC_HUMANO_HEADERS, allRecHumanoCulturalFieldKeys, "ACT_CULTURAL_REC_HUMANO.csv", setIsGeneratingRecHumano)} disabled={isGeneratingRecHumano || registrosRecHumano.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingRecHumano ? "Generando..." : "Generar CSV (Rec. Humano Cultural)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesActividadCulturalPage;


    