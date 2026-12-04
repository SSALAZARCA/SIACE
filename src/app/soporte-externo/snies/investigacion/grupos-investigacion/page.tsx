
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

// Esquema para GRUPO_INVESTIGACION
const grupoInvestigacionSniesSchema = z.object({
  codigoGrupo: z.string().min(1, "CODIGO_GRUPO es requerido."),
  nombreGrupo: z.string().min(1, "NOMBRE_GRUPO es requerido."),
  idCineCampoDetallado: z.string().min(1, "ID_CINE_CAMPO_DETALLADO es requerido."),
  fechaInicio: z.date({ required_error: "FECHA_INICIO es requerida." }),
  fechaVigencia: z.date().optional().nullable(),
});
type GrupoInvestigacionSnies = z.infer<typeof grupoInvestigacionSniesSchema> & { id: string };

const SNIES_GRUPO_INVESTIGACION_HEADERS: Record<keyof Omit<GrupoInvestigacionSnies, 'id'>, string> = {
    codigoGrupo: "CODIGO_GRUPO",
    nombreGrupo: "NOMBRE_GRUPO",
    idCineCampoDetallado: "ID_CINE_CAMPO_DETALLADO",
    fechaInicio: "FECHA_INICIO",
    fechaVigencia: "FECHA_VIGENCIA",
};
const allGrupoInvestigacionFieldKeys = Object.keys(SNIES_GRUPO_INVESTIGACION_HEADERS) as (keyof Omit<GrupoInvestigacionSnies, 'id'>)[];

// Esquema para GRUPO_INVESTIGAD_INTERNOS_IES (8 campos según imagen)
const grupoInvestigadorInternoSniesSchema = z.object({
  codigoGrupoInv: z.string().min(1, "Código del Grupo es requerido."),
  idTipoDocumentoInv: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumentoInv: z.string().min(1, "Número de Documento es requerido."),
  idTipoParticipacionInv: z.string().min(1, "ID Tipo Participación es requerido."),
  idCineCampoDetalladoInv: z.string().min(1, "ID CINE Campo Detallado del Investigador es requerido."),
  idMaximoNivelEstudioInv: z.string().min(1, "ID Máximo Nivel Estudio es requerido."),
  fechaIngresoInv: z.date({ required_error: "Fecha de Ingreso es requerida." }),
  fechaRetiroInv: z.date().optional().nullable(),
});
type GrupoInvestigadorInternoSnies = z.infer<typeof grupoInvestigadorInternoSniesSchema> & { id: string };

const SNIES_GRUPO_INVESTIGAD_INTERNOS_IES_HEADERS: Record<keyof Omit<GrupoInvestigadorInternoSnies, 'id'>, string> = {
    codigoGrupoInv: "CODIGO_GRUPO",
    idTipoDocumentoInv: "ID_TIPO_DOCUMENTO",
    numDocumentoInv: "NUM_DOCUMENTO",
    idTipoParticipacionInv: "ID_TIPO_PARTICIPACION",
    idCineCampoDetalladoInv: "ID_CINE_CAMPO_DETALLADO",
    idMaximoNivelEstudioInv: "ID_MAXIMO_NIVEL_ESTUDIO",
    fechaIngresoInv: "FECHA_INGRESO",
    fechaRetiroInv: "FECHA_RETIRO",
};
const allGrupoInvestigadorInternoFieldKeys = Object.keys(SNIES_GRUPO_INVESTIGAD_INTERNOS_IES_HEADERS) as (keyof Omit<GrupoInvestigadorInternoSnies, 'id'>)[];


// Esquema para GRUPO_INVESTIGAD_EXTERNOS_IES (7 campos según imagen)
const grupoInvestigadorExternoSniesSchema = z.object({
  codigoGrupoExt: z.string().min(1, "Código del Grupo es requerido."),
  idTipoDocumentoExt: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumentoExt: z.string().min(1, "Número de Documento es requerido."),
  idTipoParticipacionExt: z.string().min(1, "ID Tipo Participación es requerido."),
  idCineCampoDetalladoExt: z.string().min(1, "ID CINE Campo Detallado del Investigador es requerido."),
  fechaIngresoExt: z.date({ required_error: "Fecha de Ingreso es requerida." }),
  fechaRetiroExt: z.date().optional().nullable(),
});
type GrupoInvestigadorExternoSnies = z.infer<typeof grupoInvestigadorExternoSniesSchema> & { id: string };

const SNIES_GRUPO_INVESTIGAD_EXTERNOS_IES_HEADERS: Record<keyof Omit<GrupoInvestigadorExternoSnies, 'id'>, string> = {
    codigoGrupoExt: "CODIGO_GRUPO",
    idTipoDocumentoExt: "ID_TIPO_DOCUMENTO",
    numDocumentoExt: "NUM_DOCUMENTO",
    idTipoParticipacionExt: "ID_TIPO_PARTICIPACION",
    idCineCampoDetalladoExt: "ID_CINE_CAMPO_DETALLADO",
    fechaIngresoExt: "FECHA_INGRESO",
    fechaRetiroExt: "FECHA_RETIRO",
};
const allGrupoInvestigadorExternoFieldKeys = Object.keys(SNIES_GRUPO_INVESTIGAD_EXTERNOS_IES_HEADERS) as (keyof Omit<GrupoInvestigadorExternoSnies, 'id'>)[];


const SniesGruposInvestigacionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<GrupoInvestigacionSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [registrosInvestigadoresInternos, setRegistrosInvestigadoresInternos] = useState<GrupoInvestigadorInternoSnies[]>([]);
  const [isGeneratingInvestigadoresInternos, setIsGeneratingInvestigadoresInternos] = useState(false);

  const [registrosInvestigadoresExternos, setRegistrosInvestigadoresExternos] = useState<GrupoInvestigadorExternoSnies[]>([]);
  const [isGeneratingInvestigadoresExternos, setIsGeneratingInvestigadoresExternos] = useState(false);

  const form = useForm<z.infer<typeof grupoInvestigacionSniesSchema>>({
    resolver: zodResolver(grupoInvestigacionSniesSchema),
    defaultValues: {
      codigoGrupo: "",
      nombreGrupo: "",
      idCineCampoDetallado: "",
      fechaInicio: undefined,
      fechaVigencia: null,
    },
  });

  const investigadorInternoForm = useForm<z.infer<typeof grupoInvestigadorInternoSniesSchema>>({
    resolver: zodResolver(grupoInvestigadorInternoSniesSchema),
    defaultValues: {
      codigoGrupoInv: "",
      idTipoDocumentoInv: "",
      numDocumentoInv: "",
      idTipoParticipacionInv: "",
      idCineCampoDetalladoInv: "",
      idMaximoNivelEstudioInv: "",
      fechaIngresoInv: undefined,
      fechaRetiroInv: null,
    },
  });

  const investigadorExternoForm = useForm<z.infer<typeof grupoInvestigadorExternoSniesSchema>>({
    resolver: zodResolver(grupoInvestigadorExternoSniesSchema),
    defaultValues: {
      codigoGrupoExt: "",
      idTipoDocumentoExt: "",
      numDocumentoExt: "",
      idTipoParticipacionExt: "",
      idCineCampoDetalladoExt: "",
      fechaIngresoExt: undefined,
      fechaRetiroExt: null,
    },
  });


  function onSubmit(values: z.infer<typeof grupoInvestigacionSniesSchema>) {
    const newRegistro: GrupoInvestigacionSnies = { id: `grupo-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset();
    investigadorInternoForm.setValue("codigoGrupoInv", newRegistro.codigoGrupo);
    investigadorExternoForm.setValue("codigoGrupoExt", newRegistro.codigoGrupo);
  }
  const removeRegistro = (id: string) => setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  
  function onInvestigadorInternoSubmit(values: z.infer<typeof grupoInvestigadorInternoSniesSchema>) {
    const newRegistro: GrupoInvestigadorInternoSnies = { id: `ginv-${Date.now()}`, ...values };
    setRegistrosInvestigadoresInternos((prev) => [...prev, newRegistro]);
    investigadorInternoForm.reset({
        codigoGrupoInv: values.codigoGrupoInv,
        idTipoDocumentoInv: "",
        numDocumentoInv: "",
        idTipoParticipacionInv: "",
        idCineCampoDetalladoInv: "",
        idMaximoNivelEstudioInv: "",
        fechaIngresoInv: undefined,
        fechaRetiroInv: null,
    });
  }
  const removeRegistroInvestigadorInterno = (id: string) => setRegistrosInvestigadoresInternos((prev) => prev.filter((reg) => reg.id !== id));

  function onInvestigadorExternoSubmit(values: z.infer<typeof grupoInvestigadorExternoSniesSchema>) {
    const newRegistro: GrupoInvestigadorExternoSnies = { id: `gext-${Date.now()}`, ...values };
    setRegistrosInvestigadoresExternos((prev) => [...prev, newRegistro]);
    investigadorExternoForm.reset({
        codigoGrupoExt: values.codigoGrupoExt,
        idTipoDocumentoExt: "",
        numDocumentoExt: "",
        idTipoParticipacionExt: "",
        idCineCampoDetalladoExt: "",
        fechaIngresoExt: undefined,
        fechaRetiroExt: null,
    });
  }
  const removeRegistroInvestigadorExterno = (id: string) => setRegistrosInvestigadoresExternos((prev) => prev.filter((reg) => reg.id !== id));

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
        const value = reg[key as keyof typeof reg]; 
        if (['fechaInicio', 'fechaVigencia', 'fechaIngresoInv', 'fechaRetiroInv', 'fechaIngresoExt', 'fechaRetiroExt'].includes(key)) {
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
  
  const renderFormField = (formInstance: any, name: string, label: string, isRequired?: boolean, description?: string) => (
    <FormField
      control={formInstance.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
            <Input 
                placeholder={label.replace("*","").trim()}
                {...field} 
                value={field.value === null || field.value === undefined ? "" : String(field.value)}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
  
  const renderDateField = (formInstance: any, name: string, label: string, isRequired?: boolean) => (
    <FormField
      control={formInstance.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant={"outline"}
                  className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={field.value}
                onSelect={field.onChange}
                initialFocus
                locale={es}
              />
            </PopoverContent>
          </Popover>
          <FormMessage />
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
        <Link href="/soporte-externo/snies/investigacion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Investigación (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: GRUPO_INVESTIGACION</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Grupos de Investigación para el SNIES.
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
                {renderFormField(form, "codigoGrupo", "Código Grupo*", true)}
                {renderFormField(form, "nombreGrupo", "Nombre Grupo*", true)}
                {renderFormField(form, "idCineCampoDetallado", "ID CINE Campo Detallado*", true, "Consultar tabla SNIES.")}
              </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderDateField(form, "fechaInicio", "Fecha Inicio*", true)}
                {renderDateField(form, "fechaVigencia", "Fecha Vigencia (Opcional)")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Grupo a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Grupos de Investigación a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allGrupoInvestigacionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_GRUPO_INVESTIGACION_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allGrupoInvestigacionFieldKeys.map(key => (
                      <TableCell key={`cell-grupo-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaInicio' || key === 'fechaVigencia') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allGrupoInvestigacionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay grupos de investigación añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registros, SNIES_GRUPO_INVESTIGACION_HEADERS, allGrupoInvestigacionFieldKeys, "GRUPO_INVESTIGACION.csv", setIsGenerating)} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Grupos Investigación)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para GRUPO_INVESTIGAD_INTERNOS_IES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: GRUPO_INVESTIGAD_INTERNOS_IES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Investigadores Internos por Grupo.
            El "Código Grupo" debe coincidir con un grupo registrado arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...investigadorInternoForm}>
            <form onSubmit={investigadorInternoForm.handleSubmit(onInvestigadorInternoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(investigadorInternoForm, "codigoGrupoInv", "Código Grupo*", true, "Debe coincidir con un grupo.")}
                {renderFormField(investigadorInternoForm, "idTipoDocumentoInv", "ID Tipo Documento*", true, "Consultar tabla SNIES.")}
                {renderFormField(investigadorInternoForm, "numDocumentoInv", "Número Documento*", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(investigadorInternoForm, "idTipoParticipacionInv", "ID Tipo Participación*", true, "Consultar tabla SNIES.")}
                {renderFormField(investigadorInternoForm, "idCineCampoDetalladoInv", "ID CINE Campo Detallado Inv.*", true, "Consultar tabla SNIES.")}
                {renderFormField(investigadorInternoForm, "idMaximoNivelEstudioInv", "ID Máximo Nivel Estudio*", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderDateField(investigadorInternoForm, "fechaIngresoInv", "Fecha Ingreso*", true)}
                {renderDateField(investigadorInternoForm, "fechaRetiroInv", "Fecha Retiro (Opcional)")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Investigador Interno al Grupo
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Investigadores Internos por Grupo a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allGrupoInvestigadorInternoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_GRUPO_INVESTIGAD_INTERNOS_IES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosInvestigadoresInternos.map((reg) => (
                  <TableRow key={reg.id}>
                    {allGrupoInvestigadorInternoFieldKeys.map(key => (
                      <TableCell key={`cell-ginv-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaIngresoInv' || key === 'fechaRetiroInv') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroInvestigadorInterno(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosInvestigadoresInternos.length === 0 && (<TableRow><TableCell colSpan={allGrupoInvestigadorInternoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay investigadores internos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosInvestigadoresInternos, SNIES_GRUPO_INVESTIGAD_INTERNOS_IES_HEADERS, allGrupoInvestigadorInternoFieldKeys, "GRUPO_INVESTIGAD_INTERNOS_IES.csv", setIsGeneratingInvestigadoresInternos)} disabled={isGeneratingInvestigadoresInternos || registrosInvestigadoresInternos.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingInvestigadoresInternos ? "Generando..." : "Generar CSV (Investigadores Internos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para GRUPO_INVESTIGAD_EXTERNOS_IES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: GRUPO_INVESTIGAD_EXTERNOS_IES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Investigadores Externos por Grupo.
            El "Código Grupo" debe coincidir con un grupo registrado en la primera tabla. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...investigadorExternoForm}>
            <form onSubmit={investigadorExternoForm.handleSubmit(onInvestigadorExternoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(investigadorExternoForm, "codigoGrupoExt", "Código Grupo*", true, "Debe coincidir con un grupo.")}
                {renderFormField(investigadorExternoForm, "idTipoDocumentoExt", "ID Tipo Documento*", true, "Consultar tabla SNIES.")}
                {renderFormField(investigadorExternoForm, "numDocumentoExt", "Número Documento*", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(investigadorExternoForm, "idTipoParticipacionExt", "ID Tipo Participación*", true, "Consultar tabla SNIES.")}
                {renderFormField(investigadorExternoForm, "idCineCampoDetalladoExt", "ID CINE Campo Detallado Inv.*", true, "Consultar tabla SNIES.")}
                {renderDateField(investigadorExternoForm, "fechaIngresoExt", "Fecha Ingreso*", true)}
                {renderDateField(investigadorExternoForm, "fechaRetiroExt", "Fecha Retiro (Opcional)")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Investigador Externo al Grupo
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Investigadores Externos por Grupo a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allGrupoInvestigadorExternoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_GRUPO_INVESTIGAD_EXTERNOS_IES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosInvestigadoresExternos.map((reg) => (
                  <TableRow key={reg.id}>
                    {allGrupoInvestigadorExternoFieldKeys.map(key => (
                      <TableCell key={`cell-gext-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaIngresoExt' || key === 'fechaRetiroExt') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroInvestigadorExterno(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosInvestigadoresExternos.length === 0 && (<TableRow><TableCell colSpan={allGrupoInvestigadorExternoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay investigadores externos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosInvestigadoresExternos, SNIES_GRUPO_INVESTIGAD_EXTERNOS_IES_HEADERS, allGrupoInvestigadorExternoFieldKeys, "GRUPO_INVESTIGAD_EXTERNOS_IES.csv", setIsGeneratingInvestigadoresExternos)} disabled={isGeneratingInvestigadoresExternos || registrosInvestigadoresExternos.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingInvestigadoresExternos ? "Generando..." : "Generar CSV (Investigadores Externos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesGruposInvestigacionPage;
    
    
    