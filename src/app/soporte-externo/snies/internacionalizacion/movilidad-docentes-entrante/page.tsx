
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

// Esquema Zod para MOV_DOCENTE_HACIA_COLOMBIA (19 campos)
const movilidadDocenteEntranteSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  idTipoDocumento: z.string().min(1, "ID Tipo Documento requerido."),
  numDocumento: z.string().min(1, "Número de Documento requerido."),
  primerNombre: z.string().min(1, "Primer nombre requerido."),
  segundoNombre: z.string().optional().nullable(),
  primerApellido: z.string().min(1, "Primer apellido requerido."),
  segundoApellido: z.string().optional().nullable(),
  idPaisExtranjero: z.string().min(1, "ID País Origen requerido."),
  institucionExtranjera: z.string().min(1, "Institución de Origen requerida."),
  idTipoMovDocExtran: z.string().optional().nullable(),
  numDiasMovilidad: z.coerce.number().int().min(0).optional().nullable(),
  movilidadPorConvenio: z.boolean().default(false),
  codigoConvenio: z.string().optional().nullable(),
  idFuenteNacionalInvestig: z.string().optional().nullable(), // Ajustado el nombre para posible consistencia
  valorFinanciacionNacional: z.coerce.number().min(0).optional().nullable(),
  idFuenteInternacional: z.string().optional().nullable(),
  idPaisFinanciador: z.string().optional().nullable(),
  valorFinanciacionInternac: z.coerce.number().min(0).optional().nullable(),
});
type MovilidadDocenteEntranteSnies = z.infer<typeof movilidadDocenteEntranteSniesSchema> & { id: string };

const SNIES_MOV_DOCENTE_HACIA_COLOMBIA_HEADERS: Record<keyof Omit<MovilidadDocenteEntranteSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    primerNombre: "PRIMER_NOMBRE",
    segundoNombre: "SEGUNDO_NOMBRE",
    primerApellido: "PRIMER_APELLIDO",
    segundoApellido: "SEGUNDO_APELLIDO",
    idPaisExtranjero: "ID_PAIS_EXTRANJERO_DOCENTE", // Específico para entrante
    institucionExtranjera: "INSTITUCION_EXTRANJERA_DOCENTE", // Específico para entrante
    idTipoMovDocExtran: "ID_TIPO_MOV_DOC_EXTRAN",
    numDiasMovilidad: "NUM_DIAS_MOVILIDAD",
    movilidadPorConvenio: "MOVILIDAD_POR_CONVENIO",
    codigoConvenio: "CODIGO_CONVENIO",
    idFuenteNacionalInvestig: "ID_FUENTE_NACIONAL_INVESTIG", // Revisar si el nombre es exacto para SNIES
    valorFinanciacionNacional: "VALOR_FINANCIACION_NACIONAL",
    idFuenteInternacional: "ID_FUENTE_INTERNACIONAL",
    idPaisFinanciador: "ID_PAIS_FINANCIADOR",
    valorFinanciacionInternac: "VALOR_FINANCIACION_INTERNAC",
};
const allMovilidadDocenteEntranteFieldKeys = Object.keys(SNIES_MOV_DOCENTE_HACIA_COLOMBIA_HEADERS) as (keyof Omit<MovilidadDocenteEntranteSnies, 'id'>)[];


const SniesMovilidadDocentesEntrantePage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<MovilidadDocenteEntranteSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof movilidadDocenteEntranteSniesSchema>>({
    resolver: zodResolver(movilidadDocenteEntranteSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumento: "",
      numDocumento: "",
      primerNombre: "",
      segundoNombre: null,
      primerApellido: "",
      segundoApellido: null,
      idPaisExtranjero: "",
      institucionExtranjera: "",
      idTipoMovDocExtran: null,
      numDiasMovilidad: null,
      movilidadPorConvenio: false,
      codigoConvenio: null,
      idFuenteNacionalInvestig: null,
      valorFinanciacionNacional: null,
      idFuenteInternacional: null,
      idPaisFinanciador: null,
      valorFinanciacionInternac: null,
    },
  });

  function onSubmit(values: z.infer<typeof movilidadDocenteEntranteSniesSchema>) {
    const newRegistro: MovilidadDocenteEntranteSnies = { id: `movde-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({
        ...form.getValues(), 
        idTipoDocumento: "",
        numDocumento: "",
        primerNombre: "",
        segundoNombre: null,
        primerApellido: "",
        segundoApellido: null,
        idPaisExtranjero: "",
        institucionExtranjera: "",
        idTipoMovDocExtran: null,
        numDiasMovilidad: null,
        movilidadPorConvenio: false,
        codigoConvenio: null,
        idFuenteNacionalInvestig: null,
        valorFinanciacionNacional: null,
        idFuenteInternacional: null,
        idPaisFinanciador: null,
        valorFinanciacionInternac: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allMovilidadDocenteEntranteFieldKeys.map(key => SNIES_MOV_DOCENTE_HACIA_COLOMBIA_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allMovilidadDocenteEntranteFieldKeys.forEach(key => {
        const value = reg[key];
         if (key === 'movilidadPorConvenio') {
          exportedRow[SNIES_MOV_DOCENTE_HACIA_COLOMBIA_HEADERS[key]] = value ? "S" : "N";
        } else if (value === null || value === undefined) {
            exportedRow[SNIES_MOV_DOCENTE_HACIA_COLOMBIA_HEADERS[key]] = ""; 
        } else {
            exportedRow[SNIES_MOV_DOCENTE_HACIA_COLOMBIA_HEADERS[key]] = String(value);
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
    link.setAttribute("download", "MOV_DOCENTE_HACIA_COLOMBIA.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof MovilidadDocenteEntranteSnies, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string) => (
    <FormField
      control={form.control}
      name={name as any}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
            <Input 
                type={type}
                placeholder={label.replace("*","").trim()}
                {...field} 
                value={field.value === null || field.value === undefined ? "" : String(field.value)}
                onChange={e => {
                  const val = e.target.value;
                  if (type === "number") {
                    field.onChange(val === '' ? null : Number(val));
                  } else {
                    field.onChange(val === '' ? null : val);
                  }
                }}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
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
        <Link href="/soporte-externo/snies/internacionalizacion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Internacionalización
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: MOV_DOCENTE_HACIA_COLOMBIA</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Movilidad de Docentes Entrante para el SNIES.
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
                {renderFormField("ano", "Año*", "number", true)}
                {renderFormField("semestre", "Semestre*", "number", true)}
                {renderFormField("idTipoDocumento", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDocumento", "Número de Documento*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("primerNombre", "Primer Nombre*", "text", true)}
                {renderFormField("segundoNombre", "Segundo Nombre", "text", false)}
                {renderFormField("primerApellido", "Primer Apellido*", "text", true)}
                {renderFormField("segundoApellido", "Segundo Apellido", "text", false)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderFormField("idPaisExtranjero", "ID País Origen*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("institucionExtranjera", "Institución de Origen*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("idTipoMovDocExtran", "ID Tipo Movilidad Docente", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("numDiasMovilidad", "Número Días Movilidad", "number", false)}
                 <FormField
                  control={form.control}
                  name="movilidadPorConvenio"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 md:col-span-1 justify-start">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Movilidad por Convenio?</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                {renderFormField("codigoConvenio", "Código Convenio", "text", false, "Si aplica.")}
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Financiación (Opcional)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("idFuenteNacionalInvestig", "ID Fuente Nacional", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("valorFinanciacionNacional", "Valor Financiación Nacional", "number", false)}
                {renderFormField("idFuenteInternacional", "ID Fuente Internacional", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("idPaisFinanciador", "ID País Financiador", "text", false, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderFormField("valorFinanciacionInternac", "Valor Financiación Internacional", "number", false)}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro de Movilidad
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Movilidad de Docentes Entrante a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allMovilidadDocenteEntranteFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_MOV_DOCENTE_HACIA_COLOMBIA_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allMovilidadDocenteEntranteFieldKeys.map(key => (
                      <TableCell key={`cell-movde-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'movilidadPorConvenio') ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allMovilidadDocenteEntranteFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Mov. Docentes Entrante)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesMovilidadDocentesEntrantePage;
    