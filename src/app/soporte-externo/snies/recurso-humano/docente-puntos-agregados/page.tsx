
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

const docentePuntosAgregadosSniesSchema = z.object({
  idTipoDocumento: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumento: z.string().min(1, "Número de Documento es requerido."),
  fechaIngreso: z.date({ required_error: "Fecha de Ingreso es requerida." }),
  idCategoria: z.string().min(1, "ID Categoría es requerido."),
  puntosCategoria: z.coerce.number().int().min(0).optional().nullable(),
  puntosPregrado: z.coerce.number().int().min(0).optional().nullable(),
  puntosEspecializacion: z.coerce.number().int().min(0).optional().nullable(),
  puntosEspecializacionMedica: z.coerce.number().int().min(0).optional().nullable(),
  puntosMaestria: z.coerce.number().int().min(0).optional().nullable(),
  puntosDoctorado: z.coerce.number().int().min(0).optional().nullable(),
  puntosExpCalificada: z.coerce.number().int().min(0).optional().nullable(),
  puntosExpAdtiva: z.coerce.number().int().min(0).optional().nullable(),
  puntosArticulosRevista: z.coerce.number().int().min(0).optional().nullable(),
  puntosLibros: z.coerce.number().int().min(0).optional().nullable(),
  puntosCapLibro: z.coerce.number().int().min(0).optional().nullable(),
  puntosObraArtistica: z.coerce.number().int().min(0).optional().nullable(),
  puntosPremios: z.coerce.number().int().min(0).optional().nullable(),
  puntosPatentes: z.coerce.number().int().min(0).optional().nullable(),
  puntosProduccionTecnica: z.coerce.number().int().min(0).optional().nullable(),
  puntosSoftware: z.coerce.number().int().min(0).optional().nullable(),
  puntosTraducciones: z.coerce.number().int().min(0).optional().nullable(),
  puntosVideos: z.coerce.number().int().min(0).optional().nullable(),
  puntosOtrasSalariales: z.coerce.number().int().min(0).optional().nullable(),
  totalPuntosSalariales: z.coerce.number().int().min(0).optional().nullable(),
  puntosBonificXProduccion: z.coerce.number().int().min(0).optional().nullable(),
  puntosBonificXExp: z.coerce.number().int().min(0).optional().nullable(),
  totalPuntosBonificacion: z.coerce.number().int().min(0).optional().nullable(),
});
type DocentePuntosAgregadosSnies = z.infer<typeof docentePuntosAgregadosSniesSchema> & { id: string };

const SNIES_DOCENTE_PUNTOS_AGREGADOS_HEADERS: Record<keyof Omit<DocentePuntosAgregadosSnies, 'id'>, string> = {
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    fechaIngreso: "FECHA_INGRESO",
    idCategoria: "ID_CATEGORIA",
    puntosCategoria: "PUNTOS_CATEGORIA",
    puntosPregrado: "PUNTOS_PREGRADO",
    puntosEspecializacion: "PUNTOS_ESPECIALIZACION",
    puntosEspecializacionMedica: "PUNTOS_ESPECIALIZACION_MEDICA",
    puntosMaestria: "PUNTOS_MAESTRIA",
    puntosDoctorado: "PUNTOS_DOCTORADO",
    puntosExpCalificada: "PUNTOS_EXP_CALIFICADA",
    puntosExpAdtiva: "PUNTOS_EXP_ADTIVA",
    puntosArticulosRevista: "PUNTOS_ARTICULOS_REVISTA",
    puntosLibros: "PUNTOS_LIBROS",
    puntosCapLibro: "PUNTOS_CAP_LIBRO",
    puntosObraArtistica: "PUNTOS_OBRA_ARTISTICA",
    puntosPremios: "PUNTOS_PREMIOS",
    puntosPatentes: "PUNTOS_PATENTES",
    puntosProduccionTecnica: "PUNTOS_PRODUCCION_TECNICA",
    puntosSoftware: "PUNTOS_SOFTWARE",
    puntosTraducciones: "PUNTOS_TRADUCCIONES",
    puntosVideos: "PUNTOS_VIDEOS",
    puntosOtrasSalariales: "PUNTOS_OTRAS_SALARIALES",
    totalPuntosSalariales: "TOTAL_PUNTOS_SALARIALES",
    puntosBonificXProduccion: "PUNTOS_BONIFIC_X_PRODUCCION",
    puntosBonificXExp: "PUNTOS_BONIFIC_X_EXP",
    totalPuntosBonificacion: "TOTAL_PUNTOS_BONIFICACION",
};
const allDocentePuntosAgregadosFieldKeys = Object.keys(SNIES_DOCENTE_PUNTOS_AGREGADOS_HEADERS) as (keyof Omit<DocentePuntosAgregadosSnies, 'id'>)[];

const SniesDocentePuntosAgregadosPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<DocentePuntosAgregadosSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof docentePuntosAgregadosSniesSchema>>({
    resolver: zodResolver(docentePuntosAgregadosSniesSchema),
    defaultValues: {
      idTipoDocumento: "",
      numDocumento: "",
      fechaIngreso: undefined,
      idCategoria: "",
      puntosCategoria: null,
      puntosPregrado: null,
      puntosEspecializacion: null,
      puntosEspecializacionMedica: null,
      puntosMaestria: null,
      puntosDoctorado: null,
      puntosExpCalificada: null,
      puntosExpAdtiva: null,
      puntosArticulosRevista: null,
      puntosLibros: null,
      puntosCapLibro: null,
      puntosObraArtistica: null,
      puntosPremios: null,
      puntosPatentes: null,
      puntosProduccionTecnica: null,
      puntosSoftware: null,
      puntosTraducciones: null,
      puntosVideos: null,
      puntosOtrasSalariales: null,
      totalPuntosSalariales: null,
      puntosBonificXProduccion: null,
      puntosBonificXExp: null,
      totalPuntosBonificacion: null,
    },
  });

  function onSubmit(values: z.infer<typeof docentePuntosAgregadosSniesSchema>) {
    const newRegistro: DocentePuntosAgregadosSnies = { id: `docpuntos-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset(); 
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allDocentePuntosAgregadosFieldKeys.map(key => SNIES_DOCENTE_PUNTOS_AGREGADOS_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allDocentePuntosAgregadosFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaIngreso') {
          exportedRow[SNIES_DOCENTE_PUNTOS_AGREGADOS_HEADERS[key]] = formatDateForSnies(value as Date | null);
        } else {
          exportedRow[SNIES_DOCENTE_PUNTOS_AGREGADOS_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "DOCENTE_PUNTOS_AGREGADOS.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<DocentePuntosAgregadosSnies, 'id' | 'fechaIngreso'>, label: string, type: "text" | "number" = "text", isRequired?: boolean, description?: string) => (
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
                onChange={e => {
                  const val = e.target.value;
                  if (type === "number") {
                    field.onChange(val === '' ? null : Number(val));
                  } else {
                    field.onChange(val);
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
        <Link href="/soporte-externo/snies/recurso-humano" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Recurso Humano (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: DOCENTE_PUNTOS_AGREGADOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Docente Puntos Agregados para el SNIES (27 campos).
            Los campos marcados con * son obligatorios. Ingrese 0 si un valor no aplica.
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
                {renderFormField("idTipoDocumento", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDocumento", "Número de Documento*", "text", true)}
                <FormField
                    control={form.control}
                    name="fechaIngreso"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Fecha Ingreso*</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} captionLayout="dropdown-buttons" fromYear={1900} toYear={new Date().getFullYear()}/>
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                {renderFormField("idCategoria", "ID Categoría*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Puntos Salariales</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("puntosCategoria", "Puntos Categoría", "number")}
                {renderFormField("puntosPregrado", "Puntos Pregrado", "number")}
                {renderFormField("puntosEspecializacion", "Puntos Especialización", "number")}
                {renderFormField("puntosEspecializacionMedica", "Puntos Especialización Médica", "number")}
                {renderFormField("puntosMaestria", "Puntos Maestría", "number")}
                {renderFormField("puntosDoctorado", "Puntos Doctorado", "number")}
                {renderFormField("puntosExpCalificada", "Puntos Experiencia Calificada", "number")}
                {renderFormField("puntosExpAdtiva", "Puntos Experiencia Administrativa", "number")}
                {renderFormField("puntosArticulosRevista", "Puntos Artículos Revista", "number")}
                {renderFormField("puntosLibros", "Puntos Libros", "number")}
                {renderFormField("puntosCapLibro", "Puntos Capítulos de Libro", "number")}
                {renderFormField("puntosObraArtistica", "Puntos Obra Artística", "number")}
                {renderFormField("puntosPremios", "Puntos Premios", "number")}
                {renderFormField("puntosPatentes", "Puntos Patentes", "number")}
                {renderFormField("puntosProduccionTecnica", "Puntos Producción Técnica", "number")}
                {renderFormField("puntosSoftware", "Puntos Software", "number")}
                {renderFormField("puntosTraducciones", "Puntos Traducciones", "number")}
                {renderFormField("puntosVideos", "Puntos Videos", "number")}
                {renderFormField("puntosOtrasSalariales", "Puntos Otras Salariales", "number")}
                {renderFormField("totalPuntosSalariales", "Total Puntos Salariales", "number")}
              </div>
               <h4 className="text-md font-semibold border-t pt-4 mt-4">Puntos Bonificación</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("puntosBonificXProduccion", "Puntos Bonificación por Producción", "number")}
                {renderFormField("puntosBonificXExp", "Puntos Bonificación por Experiencia", "number")}
                {renderFormField("totalPuntosBonificacion", "Total Puntos Bonificación", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Puntos Agregados de Docentes a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allDocentePuntosAgregadosFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_DOCENTE_PUNTOS_AGREGADOS_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allDocentePuntosAgregadosFieldKeys.map(key => (
                      <TableCell key={`cell-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {key === 'fechaIngreso' ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allDocentePuntosAgregadosFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Docente Puntos Agregados)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesDocentePuntosAgregadosPage;
