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

// Esquema Zod para MATRICULADO (18 campos)
const matriculadoSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  idTipoDocumento: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumento: z.string().min(1, "Número de Documento es requerido."),
  codigoEstudiante: z.string().min(1, "Código Estudiante es requerido."),
  proConsecutivo: z.string().min(1, "PRO_CONSECUTIVO es requerido."),
  idMunicipioPrograma: z.string().min(1, "ID Municipio Programa es requerido."), // ID_MUNICIPIO de la imagen
  fechaNacimiento: z.date({ required_error: "Fecha de Nacimiento es requerida." }),
  idPaisNacimiento: z.string().min(1, "ID País Nacimiento es requerido."),
  // Campos 10-18
  idMunicipioNacimiento: z.string().min(1, "ID Municipio Nacimiento es requerido."),
  idZonaResidencia: z.string().min(1, "ID Zona Residencia es requerido."),
  idEstrato: z.string().min(1, "ID Estrato es requerido."),
  esReintegroAntes1998: z.boolean().default(false).optional(),
  anoPrimerCurso: z.coerce.number().int().min(1900, "Año inválido").max(2099, "Año inválido").optional().nullable(),
  semestrePrimerCurso: z.coerce.number().int().min(1, "Semestre inválido").max(2, "Semestre inválido").optional().nullable(),
  valorNetoMatricula: z.coerce.number().min(0, "Valor debe ser >= 0").optional().nullable(),
  telefonoContacto: z.string().optional().nullable(),
  emailPersonal: z.string().email({ message: "Email personal inválido." }).optional().nullable().or(z.literal('')),
});
type MatriculadoSnies = z.infer<typeof matriculadoSniesSchema> & { id: string };

const SNIES_MATRICULADO_HEADERS: Record<keyof Omit<MatriculadoSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    codigoEstudiante: "CODIGO_ESTUDIANTE",
    proConsecutivo: "PRO_CONSECUTIVO",
    idMunicipioPrograma: "ID_MUNICIPIO", 
    fechaNacimiento: "FECHA_NACIMIENTO",
    idPaisNacimiento: "ID_PAIS_NACIMIENTO",
    idMunicipioNacimiento: "ID_MUNICIPIO_NACIMIENTO",
    idZonaResidencia: "ID_ZONA_RESIDENCIA",
    idEstrato: "ID_ESTRATO",
    esReintegroAntes1998: "ES_REINTEGRO_ESTD_ANTES_DE1998",
    anoPrimerCurso: "AÑO_PRIMER_CURSO",
    semestrePrimerCurso: "SEMESTRE_PRIMER_CURSO",
    valorNetoMatricula: "VALOR_NETO_MATRICULA",
    telefonoContacto: "TELEFONO_CONTACTO",
    emailPersonal: "EMAIL_PERSONAL",
};
const allMatriculadoFieldKeys = Object.keys(SNIES_MATRICULADO_HEADERS) as (keyof Omit<MatriculadoSnies, 'id'>)[];


const SniesMatriculadosPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<MatriculadoSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof matriculadoSniesSchema>>({
    resolver: zodResolver(matriculadoSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumento: "",
      numDocumento: "",
      codigoEstudiante: "",
      proConsecutivo: "",
      idMunicipioPrograma: "",
      fechaNacimiento: undefined,
      idPaisNacimiento: "",
      idMunicipioNacimiento: "",
      idZonaResidencia: "",
      idEstrato: "",
      esReintegroAntes1998: false,
      anoPrimerCurso: null,
      semestrePrimerCurso: null,
      valorNetoMatricula: null,
      telefonoContacto: null,
      emailPersonal: null,
    },
  });

  function onSubmit(values: z.infer<typeof matriculadoSniesSchema>) {
    const newRegistro: MatriculadoSnies = { id: `matriculado-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({
      ...form.getValues(), // Mantiene año y semestre si se desea
      idTipoDocumento: "",
      numDocumento: "",
      codigoEstudiante: "",
      proConsecutivo: "",
      idMunicipioPrograma: "",
      fechaNacimiento: undefined,
      idPaisNacimiento: "",
      idMunicipioNacimiento: "",
      idZonaResidencia: "",
      idEstrato: "",
      esReintegroAntes1998: false,
      anoPrimerCurso: null,
      semestrePrimerCurso: null,
      valorNetoMatricula: null,
      telefonoContacto: null,
      emailPersonal: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allMatriculadoFieldKeys.map(key => SNIES_MATRICULADO_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allMatriculadoFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaNacimiento') {
          exportedRow[SNIES_MATRICULADO_HEADERS[key]] = formatDateForSnies(value as Date | null);
        } else if (key === 'esReintegroAntes1998') {
            exportedRow[SNIES_MATRICULADO_HEADERS[key]] = value ? "S" : "N";
        }
         else {
          exportedRow[SNIES_MATRICULADO_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "MATRICULADO.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<MatriculadoSnies, 'id' | 'fechaNacimiento' | 'esReintegroAntes1998'>, label: string, type: "number" | "text" | "email" = "text", isRequired?: boolean, description?: string) => (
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
        <Link href="/soporte-externo/snies/poblacion-estudiantil" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Población Estudiantil (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: MATRICULADO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Matriculados para el SNIES (18 campos).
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
                {renderFormField("ano", "Año*", "number", true)}
                {renderFormField("semestre", "Semestre*", "number", true)}
                {renderFormField("idTipoDocumento", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDocumento", "Número de Documento*", "text", true)}
                {renderFormField("codigoEstudiante", "Código Estudiante*", "text", true)}
                {renderFormField("proConsecutivo", "PRO_CONSECUTIVO*", "text", true, "Código SNIES del programa.")}
                {renderFormField("idMunicipioPrograma", "ID Municipio Programa*", "text", true, "Consultar tabla SNIES.")}
                 <FormField
                    control={form.control}
                    name="fechaNacimiento"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Fecha Nacimiento*</FormLabel>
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
                {renderFormField("idPaisNacimiento", "ID País Nacimiento*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField("idMunicipioNacimiento", "ID Municipio Nacimiento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idZonaResidencia", "ID Zona Residencia*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idEstrato", "ID Estrato*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                <FormField
                  control={form.control}
                  name="esReintegroAntes1998"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 justify-start h-[72px]">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Reintegro Antes 1998?</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                {renderFormField("anoPrimerCurso", "Año Primer Curso", "number", false)}
                {renderFormField("semestrePrimerCurso", "Semestre Primer Curso", "number", false)}
                {renderFormField("valorNetoMatricula", "Valor Neto Matrícula", "number", false)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderFormField("telefonoContacto", "Teléfono Contacto", "text", false)}
                {renderFormField("emailPersonal", "Email Personal", "email", false)}
              </div>
              
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Matriculado a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Matriculados a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allMatriculadoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_MATRICULADO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allMatriculadoFieldKeys.map(key => (
                      <TableCell key={`cell-matriculado-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {key === 'fechaNacimiento' ? formatDateForSnies(reg[key] as Date | null) : (key === 'esReintegroAntes1998') ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allMatriculadoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay matriculados añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Matriculado)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesMatriculadosPage;
