
"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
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
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState, useMemo } from "react";
import { useForm, useFieldArray } from "react-hook-form"; 
import * as z from "zod";
import { FileEdit, Trash2, CalendarIcon, PlusCircle, Upload, File as FileIcon, ArrowLeft, Download, Info, ClipboardSignature , Database, Sparkles, Loader2} from "lucide-react"; // Added more icons
import { useToast } from "@/hooks/use-toast";
import { format, isValid, parseISO } from "date-fns";
import { es as esLocale } from "date-fns/locale"; 
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import Papa from "papaparse";
import Link from "next/link";


// Mock data
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog3", nombre: "Trabajo Social" },
];
const usuariosMock = [ 
    { id: "usr1", nombre: "Juan Pérez" },
    { id: "usr6", nombre: "Maria Rojas" },
];


const proyectoExtensionSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacional: z.string().optional().nullable(),
  codigoProyecto: z.string().min(1, "Código de proyecto requerido"),
  nombreProyecto: z.string().min(1, "Nombre del proyecto requerido"),
  descripcionProyecto: z.string().optional().nullable(),
  valorProyecto: z.coerce.number().min(0).optional().nullable(),
  idAreaExtension: z.string().optional().nullable(),
  fechaInicio: z.date().optional().nullable(),
  fechaFinal: z.date().optional().nullable(),
  nombreContacto: z.string().optional().nullable(),
  apellidoContacto: z.string().optional().nullable(),
  telefonoContacto: z.string().optional().nullable(),
  emailContacto: z.string().email({ message: "Email inválido" }).optional().nullable().or(z.literal('')),
});
type ProyectoExtensionSnies = z.infer<typeof proyectoExtensionSniesSchema> & { id: string };

const SNIES_PROYECTOS_EXTENSION_HEADERS: Record<keyof Omit<ProyectoExtensionSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    codigoUnidadOrganizacional: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoProyecto: "CODIGO_PROYECTO",
    nombreProyecto: "NOMBRE_PROYECTO",
    descripcionProyecto: "DESCRIPCION_PROYECTO",
    valorProyecto: "VALOR_PROYECTO",
    idAreaExtension: "ID_AREA_EXTENSION",
    fechaInicio: "FECHA_INICIO",
    fechaFinal: "FECHA_FINAL",
    nombreContacto: "NOMBRE_CONTACTO",
    apellidoContacto: "APELLIDO_CONTACTO",
    telefonoContacto: "TELEFONO_CONTACTO",
    emailContacto: "EMAIL_CONTACTO",
};
const allProyectoExtensionFieldKeys = Object.keys(SNIES_PROYECTOS_EXTENSION_HEADERS) as (keyof Omit<ProyectoExtensionSnies, 'id'>)[];

const SniesProyectoExtensionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<ProyectoExtensionSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    setClientReady(true);
  }, []);

  const form = useForm<z.infer<typeof proyectoExtensionSniesSchema>>({
    resolver: zodResolver(proyectoExtensionSniesSchema),
    defaultValues: {
      ano: clientReady ? new Date().getFullYear() : undefined,
      semestre: 1,
      codigoUnidadOrganizacional: null,
      codigoProyecto: "",
      nombreProyecto: "",
      descripcionProyecto: null,
      valorProyecto: null,
      idAreaExtension: null,
      fechaInicio: null,
      fechaFinal: null,
      nombreContacto: null,
      apellidoContacto: null,
      telefonoContacto: null,
      emailContacto: null,
    },
  });
  
  useEffect(() => { // To set year once client is ready
    if (clientReady && form.getValues("ano") === undefined) {
      form.setValue("ano", new Date().getFullYear());
    }
  }, [clientReady, form]);


  function onSubmit(values: z.infer<typeof proyectoExtensionSniesSchema>) {
    const newRegistro: ProyectoExtensionSnies = { id: `proyext-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({
      ano: form.getValues("ano"), 
      semestre: form.getValues("semestre"),
      codigoUnidadOrganizacional: null,
      codigoProyecto: "",
      nombreProyecto: "",
      descripcionProyecto: null,
      valorProyecto: null,
      idAreaExtension: null,
      fechaInicio: null,
      fechaFinal: null,
      nombreContacto: null,
      apellidoContacto: null,
      telefonoContacto: null,
      emailContacto: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allProyectoExtensionFieldKeys.map(key => SNIES_PROYECTOS_EXTENSION_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allProyectoExtensionFieldKeys.forEach(key => {
        const value = reg[key as keyof ProyectoExtensionSnies]; 
        if (key === 'fechaInicio' || key === 'fechaFinal') {
          exportedRow[SNIES_PROYECTOS_EXTENSION_HEADERS[key]] = formatDateForSnies(value as Date | null);
        } else {
          exportedRow[SNIES_PROYECTOS_EXTENSION_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "PROYECTOS_EXTENSION.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<ProyectoExtensionSnies, 'id' | 'fechaInicio' | 'fechaFinal'>, label: string, type: "number" | "text" | "email" = "text", isRequired?: boolean, description?: string, isTextArea?: boolean) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
            {isTextArea ? (
              <Textarea 
                placeholder={label.replace("*","").trim()}
                {...field} 
                value={field.value === null || field.value === undefined ? "" : String(field.value)}
                onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
              />
            ) : (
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
            )}
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const renderDateField = (name: "fechaInicio" | "fechaFinal", label: string, isRequired?: boolean) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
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
              <Calendar mode="single" selected={field.value ?? undefined} onSelect={field.onChange} initialFocus locale={esLocale} />
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  );
  
  if (!clientReady) {
    return <div className="container pt-20"><p>Cargando...</p></div>;
  }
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
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROYECTOS_EXTENSION</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Proyectos de Extensión para el SNIES.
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
                {renderFormField("codigoUnidadOrganizacional", "Código Unidad Organizacional", "text")}
                {renderFormField("codigoProyecto", "Código Proyecto*", "text", true)}
              </div>
              {renderFormField("nombreProyecto", "Nombre Proyecto*", "text", true)}
              {renderFormField("descripcionProyecto", "Descripción Proyecto", "text", false, "Breve descripción", true)}
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("valorProyecto", "Valor Proyecto", "number")}
                {renderFormField("idAreaExtension", "ID Área Extensión", "text", false, "Consultar tabla SNIES.")}
                {renderDateField("fechaInicio", "Fecha Inicio*", true)}
                {renderDateField("fechaFinal", "Fecha Final")}
              </div>
               <h4 className="text-md font-semibold border-t pt-4 mt-4">Información de Contacto (Opcional)</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {renderFormField("nombreContacto", "Nombre Contacto", "text")}
                    {renderFormField("apellidoContacto", "Apellido Contacto", "text")}
                    {renderFormField("telefonoContacto", "Teléfono Contacto", "text")}
                    {renderFormField("emailContacto", "Email Contacto", "email")}
               </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Proyecto a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Proyectos de Extensión a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyectoExtensionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROYECTOS_EXTENSION_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyectoExtensionFieldKeys.map(key => (
                      <TableCell key={`cell-proyext-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaInicio' || key === 'fechaFinal') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allProyectoExtensionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay proyectos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            {/* @ts-expect-error pre-existing */}
            <Button onClick={() => handleGenerateCsv(registros, SNIES_PROYECTOS_EXTENSION_HEADERS, allProyectoExtensionFieldKeys, "PROYECTOS_EXTENSION.csv", setIsGenerating)} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Proyectos Extensión)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesProyectoExtensionPage;


    