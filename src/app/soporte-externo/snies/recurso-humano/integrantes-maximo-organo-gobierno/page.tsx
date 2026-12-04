
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2, CalendarIcon , Database, Sparkles, Loader2} from "lucide-react";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

const integranteOrganoGobiernoSniesSchema = z.object({
  idTipoDocumento: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumento: z.string().min(1, "Número de Documento es requerido."),
  idCargo: z.string().min(1, "Cargo (ID) es requerido."), // Asumiendo que 'CARGO' se refiere a un ID de cargo
  fechaIngreso: z.date({ required_error: "Fecha de Ingreso es requerida." }),
  fechaFinal: z.date().optional().nullable(),
  idTipoNorma: z.string().min(1, "ID Tipo Norma es requerido."),
  numeroDenominacionNorma: z.string().min(1, "Número/Denominación Norma es requerido."),
  fechaExpiracionNorma: z.date().optional().nullable(),
  idOrganoGobierno: z.string().min(1, "ID Órgano de Gobierno es requerido."),
});
type IntegranteOrganoGobiernoSnies = z.infer<typeof integranteOrganoGobiernoSniesSchema> & { id: string };

const SNIES_INTEGRANTES_ORGANO_GOBIERNO_HEADERS: Record<keyof Omit<IntegranteOrganoGobiernoSnies, 'id'>, string> = {
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    idCargo: "CARGO", // Mapeado como 'CARGO' según imagen
    fechaIngreso: "FECHA_INGRESO",
    fechaFinal: "FECHA_FINAL",
    idTipoNorma: "ID_TIPO_NORMA",
    numeroDenominacionNorma: "NUMERO_DENOMINACION_NORMA", // Asumiendo que 'NUMERO_DENOMINACION' se refiere a esto
    fechaExpiracionNorma: "FECHA_EXPIRACION_NORMA", // Asumiendo que 'FECHA_EXPIRACION' se refiere a esto
    idOrganoGobierno: "ID_ORGANO_GOBIERNO",
};
const allIntegranteOrganoGobiernoFieldKeys = Object.keys(SNIES_INTEGRANTES_ORGANO_GOBIERNO_HEADERS) as (keyof Omit<IntegranteOrganoGobiernoSnies, 'id'>)[];


const SniesIntegrantesMaximoOrganoGobiernoPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<IntegranteOrganoGobiernoSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof integranteOrganoGobiernoSniesSchema>>({
    resolver: zodResolver(integranteOrganoGobiernoSniesSchema),
    defaultValues: {
      idTipoDocumento: "",
      numDocumento: "",
      idCargo: "",
      fechaIngreso: undefined,
      fechaFinal: null,
      idTipoNorma: "",
      numeroDenominacionNorma: "",
      fechaExpiracionNorma: null,
      idOrganoGobierno: "",
    },
  });

  function onSubmit(values: z.infer<typeof integranteOrganoGobiernoSniesSchema>) {
    const newRegistro: IntegranteOrganoGobiernoSnies = { id: `integorgano-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset();
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allIntegranteOrganoGobiernoFieldKeys.map(key => SNIES_INTEGRANTES_ORGANO_GOBIERNO_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allIntegranteOrganoGobiernoFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaIngreso' || key === 'fechaFinal' || key === 'fechaExpiracionNorma') {
          exportedRow[SNIES_INTEGRANTES_ORGANO_GOBIERNO_HEADERS[key]] = formatDateForSnies(value as Date | null);
        } else {
          exportedRow[SNIES_INTEGRANTES_ORGANO_GOBIERNO_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "INTEGRANTES_ORGANO_GOBIERNO.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<IntegranteOrganoGobiernoSnies, 'id' | 'fechaIngreso' | 'fechaFinal' | 'fechaExpiracionNorma'>, label: string, type: "text" | "number" = "text", isRequired?: boolean, description?: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
            <Input 
                type={type}
                placeholder={label.replace("*","").trim()}
                {...field} 
                value={field.value === null || field.value === undefined ? "" : String(field.value)}
                onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
  
  const renderDateField = (name: "fechaIngreso" | "fechaFinal" | "fechaExpiracionNorma", label: string, isRequired?: boolean) => (
    <FormField
      control={form.control}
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
              <Calendar mode="single" selected={field.value ?? undefined} onSelect={field.onChange} initialFocus locale={es} captionLayout="dropdown-buttons" fromYear={1900} toYear={new Date().getFullYear() + 20}/>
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
        <Link href="/soporte-externo/snies/recurso-humano" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Recurso Humano (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: INTEGRANTES_ORGANO_GOBIERNO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Integrantes del Máximo Órgano de Gobierno para el SNIES.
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
                {renderFormField("idTipoDocumento", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDocumento", "Número de Documento*", "text", true)}
                {renderFormField("idCargo", "Cargo (ID)*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderDateField("fechaIngreso", "Fecha Ingreso*", true)}
                {renderDateField("fechaFinal", "Fecha Final (Opcional)")}
                {renderFormField("idTipoNorma", "ID Tipo Norma*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("numeroDenominacionNorma", "Número/Denom. Norma*", "text", true)}
                {renderDateField("fechaExpiracionNorma", "Fecha Expiración Norma (Opcional)")}
                {renderFormField("idOrganoGobierno", "ID Órgano de Gobierno*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Integrante a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Integrantes a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allIntegranteOrganoGobiernoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_INTEGRANTES_ORGANO_GOBIERNO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allIntegranteOrganoGobiernoFieldKeys.map(key => (
                      <TableCell key={`cell-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaIngreso' || key === 'fechaFinal' || key === 'fechaExpiracionNorma') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allIntegranteOrganoGobiernoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay integrantes añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Integrantes Órgano Gobierno)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesIntegrantesMaximoOrganoGobiernoPage;
