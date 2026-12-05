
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

// Esquema Zod para EVENTO_CULTURAL
const eventoCulturalSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacional: z.string().optional().nullable(),
  codigoEvento: z.string().min(1, "Código de evento requerido"),
  descripcionEvento: z.string().min(1, "Descripción requerida"),
  fechaInicio: z.date().optional().nullable(),
  fechaFinal: z.date().optional().nullable(),
  idFuenteNacional: z.string().optional().nullable(),
  vlrFinanciacionNacional: z.coerce.number().optional().nullable(),
  idFuenteInternacional: z.string().optional().nullable(),
  nombreInstitucionFteInternac: z.string().optional().nullable(),
  idPaisFinanciador: z.string().optional().nullable(), 
  vlrFinanciacionInternacional: z.coerce.number().optional().nullable(),
});
type EventoCulturalSnies = z.infer<typeof eventoCulturalSniesSchema> & { id: string };

const SNIES_EVENTO_CULTURAL_HEADERS: Record<keyof Omit<EventoCulturalSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    codigoUnidadOrganizacional: "COD_UNIDAD_ORGANIZACIONAL",
    codigoEvento: "CODIGO_EVENTO",
    descripcionEvento: "DESCRIPCION_EVENTO",
    fechaInicio: "FECHA_INICIO",
    fechaFinal: "FECHA_FINAL",
    idFuenteNacional: "ID_FUENTE_NACIONAL",
    vlrFinanciacionNacional: "VLR_FINANCIACION_NACIONAL",
    idFuenteInternacional: "ID_FUENTE_INTERNACIONAL",
    nombreInstitucionFteInternac: "NOMBRE_INSTITUCION",
    idPaisFinanciador: "ID_PAIS_FINANCIADOR",
    vlrFinanciacionInternacional: "VLR_FINANCIACION_INTERNACIONAL",
};
const allEventoCulturalFieldKeys = Object.keys(SNIES_EVENTO_CULTURAL_HEADERS) as (keyof Omit<EventoCulturalSnies, 'id'>)[];

// Esquema Zod para EVENTO_CULT_REC_HUMANO
const eventoCulturalRecHumanoSniesSchema = z.object({
  anoRecHum: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido").optional(),
  semestreRecHum: z.coerce.number().int().min(1, "Semestre debe ser 1 o 2").max(2, "Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalRecHum: z.string().optional().nullable(),
  codigoEventoRecHum: z.string().min(1, "Código de evento requerido"),
  idTipoDocumentoRecHum: z.string().min(1, "ID Tipo Documento requerido"),
  numDocumentoRecHum: z.string().min(1, "Número de Documento requerido"),
  dedicacionRecHum: z.string().min(1, "Dedicación requerida"),
});
type EventoCulturalRecHumanoSnies = z.infer<typeof eventoCulturalRecHumanoSniesSchema> & { id: string };

const SNIES_EVENTO_CULT_REC_HUMANO_HEADERS: Record<keyof Omit<EventoCulturalRecHumanoSnies, 'id'>, string> = {
    anoRecHum: "ANO_INF",
    semestreRecHum: "SEMESTRE_INF",
    codigoUnidadOrganizacionalRecHum: "COD_UNIDAD_ORGANIZACIONAL",
    codigoEventoRecHum: "CODIGO_EVENTO",
    idTipoDocumentoRecHum: "ID_TIPO_DOCUMENTO",
    numDocumentoRecHum: "NUM_DOCUMENTO",
    dedicacionRecHum: "DEDICACION",
};
const allEventoCulturalRecHumanoFieldKeys = Object.keys(SNIES_EVENTO_CULT_REC_HUMANO_HEADERS) as (keyof Omit<EventoCulturalRecHumanoSnies, 'id'>)[];

// Esquema Zod para EVENTO_CULT_BENEFICIARIOS
const eventoCulturalBeneficiarioSniesSchema = z.object({
  anoBenef: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreBenef: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalBenef: z.string().optional().nullable(),
  codigoEventoBenef: z.string().min(1, "Código de evento requerido"),
  idTipoBeneficiario: z.string().min(1, "ID Tipo Beneficiario requerido"),
  totalAsistentes: z.coerce.number().int().min(0, "Debe ser >= 0").optional().nullable(),
  valorEntrada: z.coerce.number().min(0, "Debe ser >= 0").optional().nullable(),
});
type EventoCulturalBeneficiarioSnies = z.infer<typeof eventoCulturalBeneficiarioSniesSchema> & { id: string };

const SNIES_EVENTO_CULT_BENEFICIARIOS_HEADERS: Record<keyof Omit<EventoCulturalBeneficiarioSnies, 'id'>, string> = {
    anoBenef: "ANO_INF",
    semestreBenef: "SEMESTRE_INF",
    codigoUnidadOrganizacionalBenef: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoEventoBenef: "CODIGO_EVENTO",
    idTipoBeneficiario: "ID_TIPO_BENEFICIARIO",
    totalAsistentes: "TOTAL_ASISTENTES",
    valorEntrada: "VALOR_ENTRADA",
};
const allEventoCulturalBeneficiarioFieldKeys = Object.keys(SNIES_EVENTO_CULT_BENEFICIARIOS_HEADERS) as (keyof Omit<EventoCulturalBeneficiarioSnies, 'id'>)[];


const SniesEventoCulturalPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registrosEvento, setRegistrosEvento] = useState<EventoCulturalSnies[]>([]);
  const [isGeneratingEvento, setIsGeneratingEvento] = useState(false);

  const [registrosRecHumano, setRegistrosRecHumano] = useState<EventoCulturalRecHumanoSnies[]>([]);
  const [isGeneratingRecHumano, setIsGeneratingRecHumano] = useState(false);

  const [registrosBeneficiarios, setRegistrosBeneficiarios] = useState<EventoCulturalBeneficiarioSnies[]>([]);
  const [isGeneratingBeneficiarios, setIsGeneratingBeneficiarios] = useState(false);

  const eventoForm = useForm<z.infer<typeof eventoCulturalSniesSchema>>({
    resolver: zodResolver(eventoCulturalSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      codigoUnidadOrganizacional: null,
      codigoEvento: "",
      descripcionEvento: "",
      fechaInicio: null,
      fechaFinal: null,
      idFuenteNacional: null,
      vlrFinanciacionNacional: null,
      idFuenteInternacional: null,
      nombreInstitucionFteInternac: null,
      idPaisFinanciador: null,
      vlrFinanciacionInternacional: null,
    },
  });

  const recHumanoForm = useForm<z.infer<typeof eventoCulturalRecHumanoSniesSchema>>({
    resolver: zodResolver(eventoCulturalRecHumanoSniesSchema),
    defaultValues: {
      anoRecHum: new Date().getFullYear(),
      semestreRecHum: 1,
      codigoUnidadOrganizacionalRecHum: null,
      codigoEventoRecHum: "",
      idTipoDocumentoRecHum: "",
      numDocumentoRecHum: "",
      dedicacionRecHum: "",
    },
  });

  const beneficiarioForm = useForm<z.infer<typeof eventoCulturalBeneficiarioSniesSchema>>({
    resolver: zodResolver(eventoCulturalBeneficiarioSniesSchema),
    defaultValues: {
      anoBenef: new Date().getFullYear(),
      semestreBenef: 1,
      codigoUnidadOrganizacionalBenef: null,
      codigoEventoBenef: "",
      idTipoBeneficiario: "",
      totalAsistentes: null,
      valorEntrada: null,
    },
  });

  function onEventoSubmit(values: z.infer<typeof eventoCulturalSniesSchema>) {
    const newRegistro: EventoCulturalSnies = { id: `evtc-${Date.now()}`, ...values };
    setRegistrosEvento((prev) => [...prev, newRegistro]);
    eventoForm.reset({
        ...eventoForm.getValues(), 
        codigoEvento: "",
        descripcionEvento: "",
        fechaInicio: null,
        fechaFinal: null,
        idFuenteNacional: null,
        vlrFinanciacionNacional: null,
        idFuenteInternacional: null,
        nombreInstitucionFteInternac: null,
        idPaisFinanciador: null,
        vlrFinanciacionInternacional: null,
    });
    recHumanoForm.setValue("codigoEventoRecHum", newRegistro.codigoEvento);
    beneficiarioForm.setValue("codigoEventoBenef", newRegistro.codigoEvento);
  }

  function onRecHumanoSubmit(values: z.infer<typeof eventoCulturalRecHumanoSniesSchema>) {
    const newRegistro: EventoCulturalRecHumanoSnies = { id: `evtrh-${Date.now()}`, ...values };
    setRegistrosRecHumano((prev) => [...prev, newRegistro]);
    recHumanoForm.reset({
        ...recHumanoForm.getValues(),
        codigoEventoRecHum: values.codigoEventoRecHum,
        idTipoDocumentoRecHum: "",
        numDocumentoRecHum: "",
        dedicacionRecHum: "",
    });
  }

  function onBeneficiarioSubmit(values: z.infer<typeof eventoCulturalBeneficiarioSniesSchema>) {
    const newRegistro: EventoCulturalBeneficiarioSnies = { id: `evtben-${Date.now()}`, ...values };
    setRegistrosBeneficiarios((prev) => [...prev, newRegistro]);
    beneficiarioForm.reset({
        ...beneficiarioForm.getValues(),
        codigoEventoBenef: values.codigoEventoBenef,
        idTipoBeneficiario: "",
        totalAsistentes: null,
        valorEntrada: null,
    });
  }

  const removeRegistroEvento = (id: string) => setRegistrosEvento((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroRecHumano = (id: string) => setRegistrosRecHumano((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroBeneficiario = (id: string) => setRegistrosBeneficiarios((prev) => prev.filter((reg) => reg.id !== id));
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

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
        if (key === 'fechaInicio' || key === 'fechaFinal' || key === 'fechaActoAdminCrea') { 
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
          datosExistentes: registrosEvento,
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
          datosExistentes: registrosEvento,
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
          <CardTitle>Plantilla SNIES: EVENTO_CULTURAL</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Evento Cultural para el SNIES.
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
          <Form {...eventoForm}>
            <form onSubmit={eventoForm.handleSubmit(onEventoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={eventoForm.control} name="ano" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={eventoForm.control} name="semestre" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={eventoForm.control} name="codigoUnidadOrganizacional" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={eventoForm.control} name="codigoEvento" render={({ field }) => (<FormItem><FormLabel>Código Evento*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={eventoForm.control} name="descripcionEvento" render={({ field }) => (<FormItem><FormLabel>Descripción Evento*</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={eventoForm.control} name="fechaInicio" render={({ field }) => (
                    <FormItem className="flex flex-col"><FormLabel>Fecha Inicio</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
                <FormField control={eventoForm.control} name="fechaFinal" render={({ field }) => (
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
                <FormField control={eventoForm.control} name="idFuenteNacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Nacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={eventoForm.control} name="vlrFinanciacionNacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Nacional</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Financiación Internacional (Opcional)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={eventoForm.control} name="idFuenteInternacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Internacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={eventoForm.control} name="nombreInstitucionFteInternac" render={({ field }) => (<FormItem><FormLabel>Nombre Institución Fuente Int.</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={eventoForm.control} name="idPaisFinanciador" render={({ field }) => (<FormItem><FormLabel>ID País Financiador</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={eventoForm.control} name="vlrFinanciacionInternacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Int.</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
              </div>

              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Evento a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Eventos Culturales a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allEventoCulturalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_EVENTO_CULTURAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosEvento.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEventoCulturalFieldKeys.map(key => (
                      <TableCell key={`cell-evtc-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaInicio' || key === 'fechaFinal') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroEvento(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosEvento.length === 0 && (<TableRow><TableCell colSpan={allEventoCulturalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay eventos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosEvento, SNIES_EVENTO_CULTURAL_HEADERS, allEventoCulturalFieldKeys, "EVENTO_CULTURAL.csv", setIsGeneratingEvento)} disabled={isGeneratingEvento || registrosEvento.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingEvento ? "Generando..." : "Generar CSV (Evento Cultural)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para EVENTO_CULT_REC_HUMANO */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: EVENTO_CULT_REC_HUMANO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Recurso Humano vinculado a Eventos Culturales.
            El "Código Evento" debe coincidir con un evento registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...recHumanoForm}>
            <form onSubmit={recHumanoForm.handleSubmit(onRecHumanoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={recHumanoForm.control} name="anoRecHum" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="semestreRecHum" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="codigoUnidadOrganizacionalRecHum" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={recHumanoForm.control} name="codigoEventoRecHum" render={({ field }) => (<FormItem><FormLabel>Código Evento*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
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
            <h3 className="text-lg font-semibold mb-2">Recursos Humanos (Evento Cultural) a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allEventoCulturalRecHumanoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_EVENTO_CULT_REC_HUMANO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosRecHumano.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEventoCulturalRecHumanoFieldKeys.map(key => (
                      <TableCell key={`cell-evtrh-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroRecHumano(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosRecHumano.length === 0 && (<TableRow><TableCell colSpan={allEventoCulturalRecHumanoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay recursos humanos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosRecHumano, SNIES_EVENTO_CULT_REC_HUMANO_HEADERS, allEventoCulturalRecHumanoFieldKeys, "EVENTO_CULT_REC_HUMANO.csv", setIsGeneratingRecHumano)} disabled={isGeneratingRecHumano || registrosRecHumano.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingRecHumano ? "Generando..." : "Generar CSV (Rec. Humano Evento)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

       {/* Card para EVENTO_CULT_BENEFICIARIOS */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: EVENTO_CULT_BENEFICIARIOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Beneficiarios de Eventos Culturales.
            El "Código Evento" debe coincidir con un evento registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...beneficiarioForm}>
            <form onSubmit={beneficiarioForm.handleSubmit(onBeneficiarioSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={beneficiarioForm.control} name="anoBenef" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={beneficiarioForm.control} name="semestreBenef" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={beneficiarioForm.control} name="codigoUnidadOrganizacionalBenef" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={beneficiarioForm.control} name="codigoEventoBenef" render={({ field }) => (<FormItem><FormLabel>Código Evento*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={beneficiarioForm.control} name="idTipoBeneficiario" render={({ field }) => (<FormItem><FormLabel>ID Tipo Beneficiario*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={beneficiarioForm.control} name="totalAsistentes" render={({ field }) => (<FormItem><FormLabel>Total Asistentes</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={beneficiarioForm.control} name="valorEntrada" render={({ field }) => (<FormItem><FormLabel>Valor Entrada</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Beneficiarios a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Beneficiarios de Evento Cultural a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allEventoCulturalBeneficiarioFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_EVENTO_CULT_BENEFICIARIOS_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosBeneficiarios.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEventoCulturalBeneficiarioFieldKeys.map(key => (
                      <TableCell key={`cell-evtben-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroBeneficiario(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosBeneficiarios.length === 0 && (<TableRow><TableCell colSpan={allEventoCulturalBeneficiarioFieldKeys.length + 1} className="text-center text-muted-foreground">No hay beneficiarios añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosBeneficiarios, SNIES_EVENTO_CULT_BENEFICIARIOS_HEADERS, allEventoCulturalBeneficiarioFieldKeys, "EVENTO_CULT_BENEFICIARIOS.csv", setIsGeneratingBeneficiarios)} disabled={isGeneratingBeneficiarios || registrosBeneficiarios.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingBeneficiarios ? "Generando..." : "Generar CSV (Benef. Evento)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesEventoCulturalPage;
