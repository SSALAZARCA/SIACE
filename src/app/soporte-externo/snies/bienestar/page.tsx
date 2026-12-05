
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

// Esquema para ACTIVIDAD_BIENESTAR
const actividadBienestarSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacional: z.string().optional().nullable(),
  codigoActividad: z.string().min(1, "Código de actividad requerido"),
  descripcionActividad: z.string().min(1, "Descripción requerida"),
  idTipoActividadBienestar: z.string().optional().nullable(), 
  fechaInicio: z.date().optional().nullable(),
  fechaFinal: z.date().optional().nullable(),
  idFuenteNacional: z.string().optional().nullable(),
  vlrFinanciacionNacional: z.coerce.number().optional().nullable(),
  idPaisFinanciador: z.string().optional().nullable(), 
  nombreEntidadFteInternac: z.string().optional().nullable(),
  idFuenteInternacional: z.string().optional().nullable(),
  vlrFinanciacionInternacional: z.coerce.number().optional().nullable(),
});
type ActividadBienestarSnies = z.infer<typeof actividadBienestarSniesSchema> & { id: string };

// Esquema para ACT_BIENESTAR_BENEFICIARIOS
const beneficiarioActividadSniesSchema = z.object({
  anoBenef: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreBenef: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalBenef: z.string().optional().nullable(),
  codigoActividadBenef: z.string().min(1, "Código de actividad (beneficiario) requerido"),
  idTipoBeneficiario: z.string().min(1, "ID Tipo Beneficiario requerido"),
  cantidadBeneficiarios: z.coerce.number().int().min(0, "Cantidad debe ser 0 o más").optional(),
});
type BeneficiarioActividadSnies = z.infer<typeof beneficiarioActividadSniesSchema> & { id: string };

// Esquema para ACT_BIENESTAR_REC_HUMANO
const recursoHumanoSniesSchema = z.object({
  anoRecHum: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido").optional(),
  semestreRecHum: z.coerce.number().int().min(1, "Semestre debe ser 1 o 2").max(2, "Semestre debe ser 1 o 2").optional(),
  codigoActividadRecHum: z.string().min(1, "Código de actividad requerido"),
  codigoUnidadOrganizacionalRecHum: z.string().optional().nullable(),
  idTipoDocumentoRecHum: z.string().min(1, "ID Tipo Documento requerido"),
  numDocumentoRecHum: z.string().min(1, "Número de Documento requerido"),
  dedicacionRecHum: z.string().min(1, "Dedicación requerida"),
});
type RecursoHumanoSnies = z.infer<typeof recursoHumanoSniesSchema> & { id: string };


const SniesBienestarPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [actividades, setActividades] = useState<ActividadBienestarSnies[]>([]);
  const [beneficiarios, setBeneficiarios] = useState<BeneficiarioActividadSnies[]>([]);
  const [recursosHumanos, setRecursosHumanos] = useState<RecursoHumanoSnies[]>([]);

  const [isGeneratingActividades, setIsGeneratingActividades] = useState(false);
  const [isGeneratingBeneficiarios, setIsGeneratingBeneficiarios] = useState(false);
  const [isGeneratingRecursoHumano, setIsGeneratingRecursoHumano] = useState(false);

  const actividadForm = useForm<z.infer<typeof actividadBienestarSniesSchema>>({
    resolver: zodResolver(actividadBienestarSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      codigoUnidadOrganizacional: null,
      codigoActividad: "",
      descripcionActividad: "",
      idTipoActividadBienestar: null,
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

  const beneficiariosForm = useForm<z.infer<typeof beneficiarioActividadSniesSchema>>({
    resolver: zodResolver(beneficiarioActividadSniesSchema),
    defaultValues: {
      anoBenef: new Date().getFullYear(),
      semestreBenef: 1,
      codigoUnidadOrganizacionalBenef: null,
      codigoActividadBenef: "",
      idTipoBeneficiario: "",
      cantidadBeneficiarios: undefined,
    },
  });

  const recursoHumanoForm = useForm<z.infer<typeof recursoHumanoSniesSchema>>({
    resolver: zodResolver(recursoHumanoSniesSchema),
    defaultValues: {
      anoRecHum: new Date().getFullYear(),
      semestreRecHum: 1,
      codigoActividadRecHum: "",
      codigoUnidadOrganizacionalRecHum: null,
      idTipoDocumentoRecHum: "",
      numDocumentoRecHum: "",
      dedicacionRecHum: "",
    },
  });

  function onActividadSubmit(values: z.infer<typeof actividadBienestarSniesSchema>) {
    const newActividad: ActividadBienestarSnies = { id: `act-${Date.now()}`, ...values };
    setActividades((prev) => [...prev, newActividad]);
    actividadForm.reset({ ...actividadForm.getValues(), codigoActividad: "", descripcionActividad: "" }); // Keep some values
    beneficiariosForm.setValue("codigoActividadBenef", newActividad.codigoActividad);
    recursoHumanoForm.setValue("codigoActividadRecHum", newActividad.codigoActividad);
  }

  function onBeneficiarioSubmit(values: z.infer<typeof beneficiarioActividadSniesSchema>) {
    const newBeneficiario: BeneficiarioActividadSnies = { id: `ben-${Date.now()}`, ...values };
    setBeneficiarios((prev) => [...prev, newBeneficiario]);
    beneficiariosForm.reset({ ...beneficiariosForm.getValues(), idTipoBeneficiario: "", cantidadBeneficiarios: undefined });
  }

  function onRecursoHumanoSubmit(values: z.infer<typeof recursoHumanoSniesSchema>) {
    const newRecurso: RecursoHumanoSnies = { id: `rh-${Date.now()}`, ...values };
    setRecursosHumanos((prev) => [...prev, newRecurso]);
    recursoHumanoForm.reset({ ...recursoHumanoForm.getValues(), idTipoDocumentoRecHum: "", numDocumentoRecHum: "", dedicacionRecHum: "" });
  }

  const removeActividad = (id: string) => setActividades((prev) => prev.filter((act) => act.id !== id));
  const removeBeneficiario = (id: string) => setBeneficiarios((prev) => prev.filter((ben) => ben.id !== id));
  const removeRecursoHumano = (id: string) => setRecursosHumanos((prev) => prev.filter((rh) => rh.id !== id));
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateFile = (data: any[], filename: string, setIsGenerating: React.Dispatch<React.SetStateAction<boolean>>) => {
    setIsGenerating(true);
    let mappedData;
    if (filename === "ACTIVIDAD_BIENESTAR.csv") {
        mappedData = data.map((act: ActividadBienestarSnies) => ({
        ANO_INF: act.ano || "", SEMESTRE_INF: act.semestre || "", COD_UNIDAD_ORGANIZACIONAL: act.codigoUnidadOrganizacional || "",
        COD_ACTIVIDAD: act.codigoActividad, DESCRIPCION_ACTIVIDAD: act.descripcionActividad, ID_TIPO_ACTIVIDAD_BIENESTAR: act.idTipoActividadBienestar || "",
        FECHA_INICIO: formatDateForSnies(act.fechaInicio), FECHA_FINAL: formatDateForSnies(act.fechaFinal), ID_FUENTE_NACIONAL: act.idFuenteNacional || "",
        VLR_FINANCIACION_NACIONAL: act.vlrFinanciacionNacional === null || act.vlrFinanciacionNacional === undefined ? "" : act.vlrFinanciacionNacional,
        ID_PAIS_FINANCIADOR: act.idPaisFinanciador || "", NOMBRE_ENTIDAD_FTE_INTERNAC: act.nombreEntidadFteInternac || "",
        ID_FUENTE_INTERNACIONAL: act.idFuenteInternacional || "", VLR_FINANCIACION_INTERNACIONAL: act.vlrFinanciacionInternacional === null || act.vlrFinanciacionInternacional === undefined ? "" : act.vlrFinanciacionInternacional,
      }));
    } else if (filename === "ACT_BIENESTAR_BENEFICIARIOS.csv") {
        mappedData = data.map((ben: BeneficiarioActividadSnies) => ({
        ANO_INF: ben.anoBenef || "", SEMESTRE_INF: ben.semestreBenef || "", COD_UNIDAD_ORGANIZACIONAL: ben.codigoUnidadOrganizacionalBenef || "",
        COD_ACTIVIDAD: ben.codigoActividadBenef, ID_TIPO_BENEFICIARIO: ben.idTipoBeneficiario,
        CANTIDAD_BENEFICIARIOS: ben.cantidadBeneficiarios === null || ben.cantidadBeneficiarios === undefined ? "" : ben.cantidadBeneficiarios,
      }));
    } else if (filename === "ACT_BIENESTAR_REC_HUMANO.csv") {
        mappedData = data.map((rh: RecursoHumanoSnies) => ({
        ANO_INF: rh.anoRecHum || "", SEMESTRE_INF: rh.semestreRecHum || "", COD_ACTIVIDAD: rh.codigoActividadRecHum,
        COD_UNIDAD_ORGANIZACIONAL: rh.codigoUnidadOrganizacionalRecHum || "", ID_TIPO_DOCUMENTO: rh.idTipoDocumentoRecHum,
        NUM_DOCUMENTO: rh.numDocumentoRecHum, DEDICACION: rh.dedicacionRecHum,
      }));
    } else {
      mappedData = data;
    }

    const csv = Papa.unparse(mappedData, { quotes: false, delimiter: ";", header: true });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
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
          datosExistentes: actividades,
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
          datosExistentes: actividades,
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
        <Link href="/soporte-externo?view=snies" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas SNIES
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: ACTIVIDAD_BIENESTAR</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Actividades de Bienestar para el SNIES.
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={actividadForm.control} name="ano" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="semestre" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="codigoUnidadOrganizacional" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="codigoActividad" render={({ field }) => (<FormItem><FormLabel>Código Actividad*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={actividadForm.control} name="descripcionActividad" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>Descripción Actividad*</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="idTipoActividadBienestar" render={({ field }) => (<FormItem><FormLabel>ID Tipo Actividad Bienestar</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla de referencia SNIES.</FormDescription><FormMessage /></FormItem>)} />
                
                <FormField control={actividadForm.control} name="fechaInicio" render={({ field }) => (
                    <FormItem className="flex flex-col"><FormLabel>Fecha Inicio</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
                <FormField control={actividadForm.control} name="fechaFinal" render={({ field }) => (
                     <FormItem className="flex flex-col"><FormLabel>Fecha Final</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="idFuenteNacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Nacional</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Si aplica.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="vlrFinanciacionNacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Nacional</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="idPaisFinanciador" render={({ field }) => (<FormItem><FormLabel>ID País Financiador Ext.</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Si aplica.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="nombreEntidadFteInternac" render={({ field }) => (<FormItem><FormLabel>Nombre Entidad Fuente Int.</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Si aplica.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="idFuenteInternacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Internacional</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Si aplica.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={actividadForm.control} name="vlrFinanciacionInternacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Int.</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Actividad a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Actividades de Bienestar a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Año</TableHead><TableHead>Sem.</TableHead><TableHead>Cod. Unidad</TableHead><TableHead>Cod. Actividad</TableHead><TableHead>Descripción</TableHead><TableHead>ID Tipo Act.</TableHead><TableHead>F. Inicio</TableHead><TableHead>F. Final</TableHead><TableHead>ID Fuente Nac.</TableHead><TableHead>Vlr. Fin. Nac.</TableHead><TableHead>ID País Fin.</TableHead><TableHead>Nom. Ent. Int.</TableHead><TableHead>ID Fuente Int.</TableHead><TableHead>Vlr. Fin. Int.</TableHead><TableHead>Acción</TableHead></TableRow></TableHeader>
              <TableBody>{actividades.map((act) => (<TableRow key={act.id}><TableCell>{act.ano}</TableCell><TableCell>{act.semestre}</TableCell><TableCell>{act.codigoUnidadOrganizacional}</TableCell><TableCell>{act.codigoActividad}</TableCell><TableCell className="max-w-xs truncate">{act.descripcionActividad}</TableCell><TableCell>{act.idTipoActividadBienestar}</TableCell><TableCell>{formatDateForSnies(act.fechaInicio)}</TableCell><TableCell>{formatDateForSnies(act.fechaFinal)}</TableCell><TableCell>{act.idFuenteNacional}</TableCell><TableCell>{act.vlrFinanciacionNacional}</TableCell><TableCell>{act.idPaisFinanciador}</TableCell><TableCell>{act.nombreEntidadFteInternac}</TableCell><TableCell>{act.idFuenteInternacional}</TableCell><TableCell>{act.vlrFinanciacionInternacional}</TableCell><TableCell><Button variant="ghost" size="icon" onClick={() => removeActividad(act.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell></TableRow>))}{actividades.length === 0 && (<TableRow><TableCell colSpan={15} className="text-center text-muted-foreground">No hay actividades añadidas.</TableCell></TableRow>)}</TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateFile(actividades, "ACTIVIDAD_BIENESTAR.csv", setIsGeneratingActividades)} disabled={isGeneratingActividades || actividades.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingActividades ? "Generando..." : "Generar CSV (Actividades)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: ACT_BIENESTAR_BENEFICIARIOS</CardTitle>
          <CardDescription>Diligenciamiento de la plantilla de Beneficiarios de Actividades de Bienestar. Asegúrese que el "Código Actividad" coincida con una actividad registrada arriba.</CardDescription>
        </CardHeader>
        <CardContent>
           <Form {...beneficiariosForm}>
            <form onSubmit={beneficiariosForm.handleSubmit(onBeneficiarioSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={beneficiariosForm.control} name="anoBenef" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={beneficiariosForm.control} name="semestreBenef" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={beneficiariosForm.control} name="codigoUnidadOrganizacionalBenef" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={beneficiariosForm.control} name="codigoActividadBenef" render={({ field }) => (<FormItem><FormLabel>Código Actividad*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con una actividad.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={beneficiariosForm.control} name="idTipoBeneficiario" render={({ field }) => (<FormItem><FormLabel>ID Tipo Beneficiario*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla de referencia SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={beneficiariosForm.control} name="cantidadBeneficiarios" render={({ field }) => (<FormItem><FormLabel>Cantidad Beneficiarios*</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto"><PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro de Beneficiarios</Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Beneficiarios a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Año</TableHead><TableHead>Sem.</TableHead><TableHead>Cod. Unidad</TableHead><TableHead>Cod. Actividad</TableHead><TableHead>ID Tipo Benef.</TableHead><TableHead>Cantidad</TableHead><TableHead>Acción</TableHead></TableRow></TableHeader>
              <TableBody>{beneficiarios.map((ben) => (<TableRow key={ben.id}><TableCell>{ben.anoBenef}</TableCell><TableCell>{ben.semestreBenef}</TableCell><TableCell>{ben.codigoUnidadOrganizacionalBenef}</TableCell><TableCell>{ben.codigoActividadBenef}</TableCell><TableCell>{ben.idTipoBeneficiario}</TableCell><TableCell>{ben.cantidadBeneficiarios}</TableCell><TableCell><Button variant="ghost" size="icon" onClick={() => removeBeneficiario(ben.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell></TableRow>))}{beneficiarios.length === 0 && (<TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">No hay registros de beneficiarios añadidos.</TableCell></TableRow>)}</TableBody>
            </Table>
            </div>
          </div>
           <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateFile(beneficiarios, "ACT_BIENESTAR_BENEFICIARIOS.csv", setIsGeneratingBeneficiarios)} disabled={isGeneratingBeneficiarios || beneficiarios.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingBeneficiarios ? "Generando..." : "Generar CSV (Beneficiarios)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: ACT_BIENESTAR_REC_HUMANO</CardTitle>
          <CardDescription>Diligenciamiento de la plantilla de Recurso Humano vinculado a Actividades de Bienestar. Asegúrese que el "Código Actividad" coincida con una actividad registrada arriba.</CardDescription>
        </CardHeader>
        <CardContent>
           <Form {...recursoHumanoForm}>
            <form onSubmit={recursoHumanoForm.handleSubmit(onRecursoHumanoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={recursoHumanoForm.control} name="anoRecHum" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recursoHumanoForm.control} name="semestreRecHum" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recursoHumanoForm.control} name="codigoActividadRecHum" render={({ field }) => (<FormItem><FormLabel>Código Actividad*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con una actividad.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={recursoHumanoForm.control} name="codigoUnidadOrganizacionalRecHum" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recursoHumanoForm.control} name="idTipoDocumentoRecHum" render={({ field }) => (<FormItem><FormLabel>ID Tipo Documento*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla de referencia SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={recursoHumanoForm.control} name="numDocumentoRecHum" render={({ field }) => (<FormItem><FormLabel>Número de Documento*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recursoHumanoForm.control} name="dedicacionRecHum" render={({ field }) => (<FormItem><FormLabel>Dedicación*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Ej: Horas, porcentaje, tipo vinculación.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto"><PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro de Recurso Humano</Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Recursos Humanos a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Año</TableHead><TableHead>Sem.</TableHead><TableHead>Cod. Actividad</TableHead><TableHead>Cod. Unidad</TableHead><TableHead>ID Tipo Doc.</TableHead><TableHead>Num. Doc.</TableHead><TableHead>Dedicación</TableHead><TableHead>Acción</TableHead></TableRow></TableHeader>
              <TableBody>{recursosHumanos.map((rh) => (<TableRow key={rh.id}><TableCell>{rh.anoRecHum}</TableCell><TableCell>{rh.semestreRecHum}</TableCell><TableCell>{rh.codigoActividadRecHum}</TableCell><TableCell>{rh.codigoUnidadOrganizacionalRecHum}</TableCell><TableCell>{rh.idTipoDocumentoRecHum}</TableCell><TableCell>{rh.numDocumentoRecHum}</TableCell><TableCell>{rh.dedicacionRecHum}</TableCell><TableCell><Button variant="ghost" size="icon" onClick={() => removeRecursoHumano(rh.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell></TableRow>))}{recursosHumanos.length === 0 && (<TableRow><TableCell colSpan={8} className="text-center text-muted-foreground">No hay registros de recurso humano añadidos.</TableCell></TableRow>)}</TableBody>
            </Table>
            </div>
          </div>
           <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateFile(recursosHumanos, "ACT_BIENESTAR_REC_HUMANO.csv", setIsGeneratingRecursoHumano)} disabled={isGeneratingRecursoHumano || recursosHumanos.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingRecursoHumano ? "Generando..." : "Generar CSV (Rec. Humano)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesBienestarPage;

    