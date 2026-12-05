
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

// Esquema Zod para REDES
const redInvestigacionSniesSchema = z.object({
  codigoRed: z.string().min(1, "CODIGO_RED es requerido."),
  nombreRed: z.string().min(1, "NOMBRE_RED es requerido."),
  idCineCampoDetallado: z.string().min(1, "ID_CINE_CAMPO_DETALLADO es requerido."),
  fechaCreacion: z.date({ required_error: "FECHA_CREACION es requerida." }),
});
type RedInvestigacionSnies = z.infer<typeof redInvestigacionSniesSchema> & { id: string };

const SNIES_REDES_HEADERS: Record<keyof Omit<RedInvestigacionSnies, 'id'>, string> = {
    codigoRed: "CODIGO_RED",
    nombreRed: "NOMBRE_RED",
    idCineCampoDetallado: "ID_CINE_CAMPO_DETALLADO",
    fechaCreacion: "FECHA_CREACION",
};
const allRedInvestigacionFieldKeys = Object.keys(SNIES_REDES_HEADERS) as (keyof Omit<RedInvestigacionSnies, 'id'>)[];

// Esquema Zod para RED_IES
const redIesSniesSchema = z.object({
  codigoRedIes: z.string().min(1, "CODIGO_RED es requerido."),
  codigoIes: z.string().min(1, "CODIGO_IES es requerido."),
  fechaIngresoIes: z.date({ required_error: "FECHA_INGRESO es requerida." }),
  fechaRetiroIes: z.date().optional().nullable(),
});
type RedIesSnies = z.infer<typeof redIesSniesSchema> & { id: string };

const SNIES_RED_IES_HEADERS: Record<keyof Omit<RedIesSnies, 'id'>, string> = {
    codigoRedIes: "CODIGO_RED",
    codigoIes: "CODIGO_IES",
    fechaIngresoIes: "FECHA_INGRESO",
    fechaRetiroIes: "FECHA_RETIRO",
};
const allRedIesFieldKeys = Object.keys(SNIES_RED_IES_HEADERS) as (keyof Omit<RedIesSnies, 'id'>)[];

// Esquema Zod para RED_INTEGRANTES
const redIntegrantesSniesSchema = z.object({
  codigoRedIntegrante: z.string().min(1, "CODIGO_RED es requerido."),
  nombreEntidadIntegrante: z.string().min(1, "NOMBRE_ENTIDAD es requerido."),
  idSectorIntegrante: z.string().min(1, "ID_SECTOR es requerido."),
  idPaisEntidadIntegrante: z.string().min(1, "ID_PAIS_ENTIDAD es requerido."),
  fechaIngresoIntegrante: z.date({ required_error: "FECHA_INGRESO es requerida." }),
  fechaRetiroIntegrante: z.date().optional().nullable(),
});
type RedIntegrantesSnies = z.infer<typeof redIntegrantesSniesSchema> & { id: string };

const SNIES_RED_INTEGRANTES_HEADERS: Record<keyof Omit<RedIntegrantesSnies, 'id'>, string> = {
    codigoRedIntegrante: "CODIGO_RED",
    nombreEntidadIntegrante: "NOMBRE_ENTIDAD",
    idSectorIntegrante: "ID_SECTOR",
    idPaisEntidadIntegrante: "ID_PAIS_ENTIDAD",
    fechaIngresoIntegrante: "FECHA_INGRESO",
    fechaRetiroIntegrante: "FECHA_RETIRO",
};
const allRedIntegrantesFieldKeys = Object.keys(SNIES_RED_INTEGRANTES_HEADERS) as (keyof Omit<RedIntegrantesSnies, 'id'>)[];


const SniesRedesInvestigacionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<RedInvestigacionSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [registrosRedIes, setRegistrosRedIes] = useState<RedIesSnies[]>([]);
  const [isGeneratingRedIes, setIsGeneratingRedIes] = useState(false);

  const [registrosRedIntegrantes, setRegistrosRedIntegrantes] = useState<RedIntegrantesSnies[]>([]);
  const [isGeneratingRedIntegrantes, setIsGeneratingRedIntegrantes] = useState(false);

  const form = useForm<z.infer<typeof redInvestigacionSniesSchema>>({
    resolver: zodResolver(redInvestigacionSniesSchema),
    defaultValues: {
      codigoRed: "",
      nombreRed: "",
      idCineCampoDetallado: "",
      fechaCreacion: undefined,
    },
  });

  const redIesForm = useForm<z.infer<typeof redIesSniesSchema>>({
    resolver: zodResolver(redIesSniesSchema),
    defaultValues: {
      codigoRedIes: "",
      codigoIes: "",
      fechaIngresoIes: undefined,
      fechaRetiroIes: null,
    },
  });

  const redIntegrantesForm = useForm<z.infer<typeof redIntegrantesSniesSchema>>({
    resolver: zodResolver(redIntegrantesSniesSchema),
    defaultValues: {
      codigoRedIntegrante: "",
      nombreEntidadIntegrante: "",
      idSectorIntegrante: "",
      idPaisEntidadIntegrante: "",
      fechaIngresoIntegrante: undefined,
      fechaRetiroIntegrante: null,
    },
  });

  function onSubmit(values: z.infer<typeof redInvestigacionSniesSchema>) {
    const newRegistro: RedInvestigacionSnies = { id: `red-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset();
    redIesForm.setValue("codigoRedIes", newRegistro.codigoRed);
    redIntegrantesForm.setValue("codigoRedIntegrante", newRegistro.codigoRed);
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  function onRedIesSubmit(values: z.infer<typeof redIesSniesSchema>) {
    const newRegistro: RedIesSnies = { id: `redies-${Date.now()}`, ...values };
    setRegistrosRedIes((prev) => [...prev, newRegistro]);
    redIesForm.reset({
        ...redIesForm.getValues(),
        codigoIes: "",
        fechaIngresoIes: undefined,
        fechaRetiroIes: null,
    });
  }
  const removeRegistroRedIes = (id: string) => setRegistrosRedIes((prev) => prev.filter((reg) => reg.id !== id));

  function onRedIntegrantesSubmit(values: z.infer<typeof redIntegrantesSniesSchema>) {
    const newRegistro: RedIntegrantesSnies = { id: `redint-${Date.now()}`, ...values };
    setRegistrosRedIntegrantes((prev) => [...prev, newRegistro]);
    redIntegrantesForm.reset({
        ...redIntegrantesForm.getValues(), 
        nombreEntidadIntegrante: "",
        idSectorIntegrante: "",
        idPaisEntidadIntegrante: "",
        fechaIngresoIntegrante: undefined,
        fechaRetiroIntegrante: null,
    });
  }
  const removeRegistroRedIntegrantes = (id: string) => setRegistrosRedIntegrantes((prev) => prev.filter((reg) => reg.id !== id));
  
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
        if (['fechaCreacion', 'fechaIngresoIes', 'fechaRetiroIes', 'fechaIngresoIntegrante', 'fechaRetiroIntegrante'].includes(key)) {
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
  
  const renderDateField = (formInstance: any, name: "fechaCreacion" | "fechaIngresoIes" | "fechaRetiroIes" | "fechaIngresoIntegrante" | "fechaRetiroIntegrante", label: string, isRequired?: boolean) => (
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
          <CardTitle>Plantilla SNIES: REDES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Redes de Investigación para el SNIES.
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
                {renderFormField(form, "codigoRed", "Código Red*", true)}
                {renderFormField(form, "nombreRed", "Nombre Red*", true)}
                {renderFormField(form, "idCineCampoDetallado", "ID CINE Campo Detallado*", true, "Consultar tabla SNIES.")}
                {renderDateField(form, "fechaCreacion", "Fecha Creación*", true)}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Red a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Redes de Investigación a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allRedInvestigacionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_REDES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allRedInvestigacionFieldKeys.map(key => (
                      <TableCell key={`cell-red-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {key === 'fechaCreacion' ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allRedInvestigacionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay redes de investigación añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registros, SNIES_REDES_HEADERS, allRedInvestigacionFieldKeys, "REDES.csv", setIsGenerating)} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Redes)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para RED_IES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: RED_IES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de vinculación de IES a Redes de Investigación.
            El "Código Red" debe coincidir con una red registrada arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...redIesForm}>
            <form onSubmit={redIesForm.handleSubmit(onRedIesSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(redIesForm, "codigoRedIes", "Código Red*", true, "Debe coincidir con una red de arriba.")}
                {renderFormField(redIesForm, "codigoIes", "Código IES*", true, "Código SNIES de la IES vinculada.")}
                {renderDateField(redIesForm, "fechaIngresoIes", "Fecha Ingreso*", true)}
                {renderDateField(redIesForm, "fechaRetiroIes", "Fecha Retiro (Opcional)")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Vinculación IES-Red
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Vinculaciones IES-Red a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allRedIesFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_RED_IES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosRedIes.map((reg) => (
                  <TableRow key={reg.id}>
                    {allRedIesFieldKeys.map(key => (
                      <TableCell key={`cell-redies-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaIngresoIes' || key === 'fechaRetiroIes') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroRedIes(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosRedIes.length === 0 && (<TableRow><TableCell colSpan={allRedIesFieldKeys.length + 1} className="text-center text-muted-foreground">No hay vinculaciones IES-Red añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosRedIes, SNIES_RED_IES_HEADERS, allRedIesFieldKeys, "RED_IES.csv", setIsGeneratingRedIes)} disabled={isGeneratingRedIes || registrosRedIes.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingRedIes ? "Generando..." : "Generar CSV (Red-IES)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para RED_INTEGRANTES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: RED_INTEGRANTES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Integrantes de Redes de Investigación.
            El "Código Red" debe coincidir con una red registrada arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...redIntegrantesForm}>
            <form onSubmit={redIntegrantesForm.handleSubmit(onRedIntegrantesSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(redIntegrantesForm, "codigoRedIntegrante", "Código Red*", true, "Debe coincidir con una red de arriba.")}
                {renderFormField(redIntegrantesForm, "nombreEntidadIntegrante", "Nombre Entidad*", true)}
                {renderFormField(redIntegrantesForm, "idSectorIntegrante", "ID Sector*", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField(redIntegrantesForm, "idPaisEntidadIntegrante", "ID País Entidad*", true, "Consultar tabla SNIES.")}
                {renderDateField(redIntegrantesForm, "fechaIngresoIntegrante", "Fecha Ingreso*", true)}
                {renderDateField(redIntegrantesForm, "fechaRetiroIntegrante", "Fecha Retiro (Opcional)")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Integrante a Red
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Integrantes de Redes a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allRedIntegrantesFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_RED_INTEGRANTES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosRedIntegrantes.map((reg) => (
                  <TableRow key={reg.id}>
                    {allRedIntegrantesFieldKeys.map(key => (
                      <TableCell key={`cell-redint-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaIngresoIntegrante' || key === 'fechaRetiroIntegrante') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroRedIntegrantes(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosRedIntegrantes.length === 0 && (<TableRow><TableCell colSpan={allRedIntegrantesFieldKeys.length + 1} className="text-center text-muted-foreground">No hay integrantes de redes añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosRedIntegrantes, SNIES_RED_INTEGRANTES_HEADERS, allRedIntegrantesFieldKeys, "RED_INTEGRANTES.csv", setIsGeneratingRedIntegrantes)} disabled={isGeneratingRedIntegrantes || registrosRedIntegrantes.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingRedIntegrantes ? "Generando..." : "Generar CSV (Red Integrantes)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesRedesInvestigacionPage;
