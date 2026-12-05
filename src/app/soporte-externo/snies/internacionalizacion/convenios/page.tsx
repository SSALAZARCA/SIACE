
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
import { Checkbox } from "@/components/ui/checkbox";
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

// Esquema para CONVENIOS_INTERNACIONALES
const convenioInternacionalSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoConvenio: z.string().min(1, "Código del convenio es requerido."),
  idTipoConvenio: z.string().min(1, "ID Tipo Convenio es requerido."),
  actividadFormacion: z.boolean().default(false),
  actividadInvestigacion: z.boolean().default(false),
  actividadExtension: z.boolean().default(false),
  actividadAdministrativa: z.boolean().default(false),
  otrasActividadesCooperacion: z.boolean().default(false),
  fechaInicio: z.date({ required_error: "Fecha de inicio requerida." }),
  fechaTerminacion: z.date({ required_error: "Fecha de terminación requerida." }),
});

type ConvenioInternacionalSnies = z.infer<typeof convenioInternacionalSniesSchema> & { id: string };

const SNIES_CONVENIOS_INTERNACIONALES_HEADERS: Record<keyof Omit<ConvenioInternacionalSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    codigoConvenio: "CODIGO_CONVENIO",
    idTipoConvenio: "ID_TIPO_CONVENIO",
    actividadFormacion: "ACTIVIDAD_FORMACION",
    actividadInvestigacion: "ACTIVIDAD_INVESTIGACION",
    actividadExtension: "ACTIVIDAD_EXTENSION",
    actividadAdministrativa: "ACTIVIDAD_ADMINISTRATIVA",
    otrasActividadesCooperacion: "OTRAS_ACTIVIDADES_COOPERACION",
    fechaInicio: "FECHA_INICIO",
    fechaTerminacion: "FECHA_TERMINACION",
};
const allConvenioFieldKeys = Object.keys(SNIES_CONVENIOS_INTERNACIONALES_HEADERS) as (keyof Omit<ConvenioInternacionalSnies, 'id'>)[];

// Esquema para CONVENIOS_INTERNAC_INSTITUCIONES
const convenioInstitucionSniesSchema = z.object({
  anoInst: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreInst: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoConvenioInst: z.string().min(1, "Código del convenio es requerido."),
  institucionAsociada: z.string().min(1, "Institución asociada es requerida."),
  institucionMultilateral: z.string().optional().nullable(),
  idPaisInstitucionAsociada: z.string().min(1, "ID País Institución Asociada es requerido."),
});
type ConvenioInstitucionSnies = z.infer<typeof convenioInstitucionSniesSchema> & { id: string };

const SNIES_CONVENIOS_INTERNAC_INSTITUCIONES_HEADERS: Record<keyof Omit<ConvenioInstitucionSnies, 'id'>, string> = {
    anoInst: "AÑO", // SNIES usa AÑO, no ANO_INF para este archivo según imagen.
    semestreInst: "SEMESTRE", // SNIES usa SEMESTRE
    codigoConvenioInst: "CODIGO_CONVENIO",
    institucionAsociada: "INSTITUCION_ASOCIADA",
    institucionMultilateral: "INSTITUCION_MULTILATERAL",
    idPaisInstitucionAsociada: "ID_PAIS_INSTITUCION_ASOCIADA",
};
const allConvenioInstitucionFieldKeys = Object.keys(SNIES_CONVENIOS_INTERNAC_INSTITUCIONES_HEADERS) as (keyof Omit<ConvenioInstitucionSnies, 'id'>)[];


const SniesConveniosInternacionalesPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<ConvenioInternacionalSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [registrosInstituciones, setRegistrosInstituciones] = useState<ConvenioInstitucionSnies[]>([]);
  const [isGeneratingInstituciones, setIsGeneratingInstituciones] = useState(false);

  const form = useForm<z.infer<typeof convenioInternacionalSniesSchema>>({
    resolver: zodResolver(convenioInternacionalSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      codigoConvenio: "",
      idTipoConvenio: "",
      actividadFormacion: false,
      actividadInvestigacion: false,
      actividadExtension: false,
      actividadAdministrativa: false,
      otrasActividadesCooperacion: false,
      fechaInicio: undefined,
      fechaTerminacion: undefined,
    },
  });

  const institucionForm = useForm<z.infer<typeof convenioInstitucionSniesSchema>>({
    resolver: zodResolver(convenioInstitucionSniesSchema),
    defaultValues: {
      anoInst: new Date().getFullYear(),
      semestreInst: 1,
      codigoConvenioInst: "",
      institucionAsociada: "",
      institucionMultilateral: null,
      idPaisInstitucionAsociada: "",
    },
  });

  function onSubmit(values: z.infer<typeof convenioInternacionalSniesSchema>) {
    const newRegistro: ConvenioInternacionalSnies = { id: `convint-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({
        ...form.getValues(), 
        codigoConvenio: "",
        idTipoConvenio: "",
        actividadFormacion: false,
        actividadInvestigacion: false,
        actividadExtension: false,
        actividadAdministrativa: false,
        otrasActividadesCooperacion: false,
        fechaInicio: undefined,
        fechaTerminacion: undefined,
    });
    // Pre-fill codigoConvenioInst in the other form
    institucionForm.setValue("codigoConvenioInst", newRegistro.codigoConvenio);
  }

  function onInstitucionSubmit(values: z.infer<typeof convenioInstitucionSniesSchema>) {
    const newRegistro: ConvenioInstitucionSnies = { id: `convinst-${Date.now()}`, ...values };
    setRegistrosInstituciones((prev) => [...prev, newRegistro]);
    institucionForm.reset({
        ...institucionForm.getValues(),
        codigoConvenioInst: values.codigoConvenioInst, // Keep current codigoConvenio
        institucionAsociada: "",
        institucionMultilateral: null,
        idPaisInstitucionAsociada: "",
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };

  const removeRegistroInstitucion = (id: string) => {
    setRegistrosInstituciones((prev) => prev.filter((reg) => reg.id !== id));
  };
  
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
        if (typeof value === 'boolean') {
          exportedRow[fieldMap[key]] = value ? "S" : "N";
        } else if (key === 'fechaInicio' || key === 'fechaTerminacion') {
          exportedRow[fieldMap[key]] = formatDateForSnies(value as Date | null);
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
  
  const renderBooleanField = (formInstance: any, name: keyof ConvenioInternacionalSnies, label: string) => (
    <FormField
        control={formInstance.control}
        name={name as any}
        render={({ field }) => (
        <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 md:col-span-1 justify-center">
            <FormControl>
            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <div className="space-y-1 leading-none">
            <FormLabel>{label}</FormLabel>
            </div>
        </FormItem>
        )}
    />
  );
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
        <Link href="/soporte-externo/snies/internacionalizacion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Internacionalización
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: CONVENIOS_INTERNACIONALES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Convenios Internacionales para el SNIES.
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={form.control} name="ano" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="semestre" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="codigoConvenio" render={({ field }) => (<FormItem><FormLabel>Código Convenio*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="idTipoConvenio" render={({ field }) => (<FormItem><FormLabel>ID Tipo Convenio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Actividades del Convenio (Marcar S/N)</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {renderBooleanField(form, "actividadFormacion", "Formación")}
                {renderBooleanField(form, "actividadInvestigacion", "Investigación")}
                {renderBooleanField(form, "actividadExtension", "Extensión")}
                {renderBooleanField(form, "actividadAdministrativa", "Administrativa")}
                {renderBooleanField(form, "otrasActividadesCooperacion", "Otras Coop.")}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="fechaInicio" render={({ field }) => (
                    <FormItem className="flex flex-col"><FormLabel>Fecha Inicio*</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="fechaTerminacion" render={({ field }) => (
                     <FormItem className="flex flex-col"><FormLabel>Fecha Terminación*</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                           <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Convenio a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Convenios Internacionales a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allConvenioFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[100px]">{SNIES_CONVENIOS_INTERNACIONALES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allConvenioFieldKeys.map(key => (
                      <TableCell key={`cell-convint-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        { (typeof reg[key] === 'boolean') ? (reg[key] ? "S" : "N") : (key === 'fechaInicio' || key === 'fechaTerminacion') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key])) }
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allConvenioFieldKeys.length + 1} className="text-center text-muted-foreground">No hay convenios añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registros, SNIES_CONVENIOS_INTERNACIONALES_HEADERS, allConvenioFieldKeys, "CONVENIOS_INTERNACIONALES.csv", setIsGenerating)} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Convenios Int.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para CONVENIOS_INTERNAC_INSTITUCIONES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: CONVENIOS_INTERNAC_INSTITUCIONES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Instituciones Asociadas a Convenios Internacionales.
            El "Código Convenio" debe coincidir con un convenio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...institucionForm}>
            <form onSubmit={institucionForm.handleSubmit(onInstitucionSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={institucionForm.control} name="anoInst" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={institucionForm.control} name="semestreInst" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={institucionForm.control} name="codigoConvenioInst" render={({ field }) => (<FormItem><FormLabel>Código Convenio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un convenio arriba.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={institucionForm.control} name="institucionAsociada" render={({ field }) => (<FormItem><FormLabel>Institución Asociada*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={institucionForm.control} name="institucionMultilateral" render={({ field }) => (<FormItem><FormLabel>Institución Multilateral</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={institucionForm.control} name="idPaisInstitucionAsociada" render={({ field }) => (<FormItem><FormLabel>ID País Institución Asociada*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Institución Asociada
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Instituciones Asociadas a Convenios a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allConvenioInstitucionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_CONVENIOS_INTERNAC_INSTITUCIONES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosInstituciones.map((reg) => (
                  <TableRow key={reg.id}>
                    {allConvenioInstitucionFieldKeys.map(key => (
                      <TableCell key={`cell-convinst-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroInstitucion(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosInstituciones.length === 0 && (<TableRow><TableCell colSpan={allConvenioInstitucionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay instituciones asociadas añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosInstituciones, SNIES_CONVENIOS_INTERNAC_INSTITUCIONES_HEADERS, allConvenioInstitucionFieldKeys, "CONVENIOS_INTERNAC_INSTITUCIONES.csv", setIsGeneratingInstituciones)} disabled={isGeneratingInstituciones || registrosInstituciones.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingInstituciones ? "Generando..." : "Generar CSV (Instituciones Conv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesConveniosInternacionalesPage;

