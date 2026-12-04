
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

// Esquema Zod para ESTUDIANTE_PRIMER_CURSO (14 campos)
const estudiantePrimerCursoSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  idTipoDocumento: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumento: z.string().min(1, "Número de Documento es requerido."),
  proConsecutivo: z.string().min(1, "PRO_CONSECUTIVO es requerido."),
  idMunicipioPrograma: z.string().min(1, "ID Municipio Programa es requerido."),
  idTipoVinculacion: z.string().min(1, "ID Tipo Vinculación es requerido."),
  idGrupoEtnico: z.string().optional().nullable(),
  idPuebloIndigena: z.string().optional().nullable(),
  idComunidadNegra: z.string().optional().nullable(),
  personaConDiscapacidad: z.boolean().default(false).optional(),
  idTipoDiscapacidad: z.string().optional().nullable(),
  idCapacidadExcepcional: z.string().optional().nullable(),
  codPruebaSaber11: z.string().optional().nullable(),
});
type EstudiantePrimerCursoSnies = z.infer<typeof estudiantePrimerCursoSniesSchema> & { id: string };

const SNIES_ESTUDIANTE_PRIMER_CURSO_HEADERS: Record<keyof Omit<EstudiantePrimerCursoSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    proConsecutivo: "PRO_CONSECUTIVO",
    idMunicipioPrograma: "ID_MUNICIPIO_PROGRAMA",
    idTipoVinculacion: "ID_TIPO_VINCULACION",
    idGrupoEtnico: "ID_GRUPO_ETNICO",
    idPuebloIndigena: "ID_PUEBLO_INDIGENA",
    idComunidadNegra: "ID_COMUNIDAD_NEGRA",
    personaConDiscapacidad: "PERSONA_CON_DISCAPACIDAD",
    idTipoDiscapacidad: "ID_TIPO_DISCAPACIDAD",
    idCapacidadExcepcional: "ID_CAPACIDAD_EXCEPCIONAL",
    codPruebaSaber11: "COD_PRUEBA_SABER_11",
};
const allEstudiantePrimerCursoFieldKeys = Object.keys(SNIES_ESTUDIANTE_PRIMER_CURSO_HEADERS) as (keyof Omit<EstudiantePrimerCursoSnies, 'id'>)[];


const SniesEstudiantesPrimerCursoPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<EstudiantePrimerCursoSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof estudiantePrimerCursoSniesSchema>>({
    resolver: zodResolver(estudiantePrimerCursoSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumento: "",
      numDocumento: "",
      proConsecutivo: "",
      idMunicipioPrograma: "",
      idTipoVinculacion: "",
      idGrupoEtnico: null,
      idPuebloIndigena: null,
      idComunidadNegra: null,
      personaConDiscapacidad: false,
      idTipoDiscapacidad: null,
      idCapacidadExcepcional: null,
      codPruebaSaber11: null,
    },
  });

  function onSubmit(values: z.infer<typeof estudiantePrimerCursoSniesSchema>) {
    const newRegistro: EstudiantePrimerCursoSnies = { id: `estpc-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({
        ...form.getValues(), 
        idTipoDocumento: "",
        numDocumento: "",
        proConsecutivo: "",
        idMunicipioPrograma: "",
        idTipoVinculacion: "",
        idGrupoEtnico: null,
        idPuebloIndigena: null,
        idComunidadNegra: null,
        personaConDiscapacidad: false,
        idTipoDiscapacidad: null,
        idCapacidadExcepcional: null,
        codPruebaSaber11: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allEstudiantePrimerCursoFieldKeys.map(key => SNIES_ESTUDIANTE_PRIMER_CURSO_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allEstudiantePrimerCursoFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'personaConDiscapacidad') {
            exportedRow[SNIES_ESTUDIANTE_PRIMER_CURSO_HEADERS[key]] = value ? "S" : "N";
        } else {
          exportedRow[SNIES_ESTUDIANTE_PRIMER_CURSO_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "ESTUDIANTE_PRIMER_CURSO.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<EstudiantePrimerCursoSnies, 'id' | 'personaConDiscapacidad'>, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string) => (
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
                    field.onChange(val === '' ? undefined : Number(val));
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
          <CardTitle>Plantilla SNIES: ESTUDIANTE_PRIMER_CURSO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Estudiantes de Primer Curso para el SNIES (14 campos).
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("proConsecutivo", "PRO_CONSECUTIVO*", "text", true, "Código SNIES del programa.")}
                {renderFormField("idMunicipioPrograma", "ID Municipio Programa*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idTipoVinculacion", "ID Tipo Vinculación*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("idGrupoEtnico", "ID Grupo Étnico", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("idPuebloIndigena", "ID Pueblo Indígena", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("idComunidadNegra", "ID Comunidad Negra", "text", false, "Consultar tabla SNIES.")}
                <FormField
                  control={form.control}
                  name="personaConDiscapacidad"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 justify-start mt-auto h-[72px]">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Persona con Discapacidad?</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("idTipoDiscapacidad", "ID Tipo Discapacidad", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("idCapacidadExcepcional", "ID Capacidad Excepcional", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("codPruebaSaber11", "Cód. Prueba Saber 11", "text", false)}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Estudiante a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Estudiantes de Primer Curso a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allEstudiantePrimerCursoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_ESTUDIANTE_PRIMER_CURSO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEstudiantePrimerCursoFieldKeys.map(key => (
                      <TableCell key={`cell-estpc-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {key === 'personaConDiscapacidad' ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allEstudiantePrimerCursoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay estudiantes añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Estudiante Primer Curso)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesEstudiantesPrimerCursoPage;

