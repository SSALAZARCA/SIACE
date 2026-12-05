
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

// Esquema Zod para DOCENTE_UNIVERSIDAD_PUBLICA (42 campos)
const docenteUniversidadPublicaSniesSchema = z.object({
  // Primeros 11 campos (Información Básica y de Formación)
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional().nullable(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional().nullable(),
  idTipoDocumento: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumento: z.string().min(1, "Número de Documento es requerido."),
  fechaNacimiento: z.date({ required_error: "Fecha de Nacimiento es requerida." }),
  idPaisNacimiento: z.string().min(1, "ID País Nacimiento es requerido."),
  idMunicipioNacimiento: z.string().min(1, "ID Municipio Nacimiento es requerido."),
  emailInstitucional: z.string().email({ message: "Email institucional inválido." }).optional().nullable().or(z.literal('')),
  idNivelMaxEstudio: z.string().min(1, "ID Nivel Máximo Estudio es requerido."),
  tituloRecibido: z.string().min(1, "Título Recibido es requerido."),
  fechaGrado: z.date({ required_error: "Fecha de Grado es requerida." }),
  // Campos 12-22 (Información Académica y Laboral)
  idPaisInstitucionEstudio: z.string().optional().nullable(),
  tituloConvalidado: z.boolean().default(false).optional(),
  idIesEstudio: z.string().optional().nullable(),
  nombreInstitucionEstudio: z.string().optional().nullable(),
  idMetodologiaPrograma: z.string().optional().nullable(),
  fechaIngresoDocente: z.date({ required_error: "Fecha de Ingreso Docente es requerida." }),
  aplicaDecreto1279: z.boolean().default(false).optional(),
  idCategoriaDocente: z.string().optional().nullable(),
  anosExperienciaProfesional: z.coerce.number().int().min(0).optional().nullable(),
  anosExperienciaDocenteIes: z.coerce.number().int().min(0).optional().nullable(),
  anosExperienciaInvestigacionIes: z.coerce.number().int().min(0).optional().nullable(),
  // Campos 23-32 (Puntos Salariales)
  puntosEspecializacionMedicaDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosMaestriaDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosDoctoradoDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosExpCalificadaDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosExpAdtivaDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosArticulosRevistaDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosLibrosDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosCapLibroDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosObraArtisticaDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosPremiosDUP: z.coerce.number().int().min(0).optional().nullable(),
  // Campos 33-42 (Puntos Salariales Continuación y Bonificación)
  puntosPatentesDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosProduccionTecnicaDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosSoftwareDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosTraduccionesDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosVideosDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosOtrasSalarialesDUP: z.coerce.number().int().min(0).optional().nullable(),
  totalPuntosSalarialesDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosBonificXProduccionDUP: z.coerce.number().int().min(0).optional().nullable(),
  puntosBonificXExpDUP: z.coerce.number().int().min(0).optional().nullable(),
  totalPuntosBonificacionDUP: z.coerce.number().int().min(0).optional().nullable(),
});
type DocenteUniversidadPublicaSnies = z.infer<typeof docenteUniversidadPublicaSniesSchema> & { id: string };

const SNIES_DOCENTE_UNIVERSIDAD_PUBLICA_HEADERS: Record<keyof Omit<DocenteUniversidadPublicaSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    fechaNacimiento: "FECHA_NACIMIENTO",
    idPaisNacimiento: "ID_PAIS_NACIMIENTO",
    idMunicipioNacimiento: "ID_MUNICIPIO_NACIMIENTO",
    emailInstitucional: "EMAIL_INSTITUCIONAL",
    idNivelMaxEstudio: "ID_NIVEL_MAX_ESTUDIO",
    tituloRecibido: "TITULO_RECIBIDO",
    fechaGrado: "FECHA_GRADO",
    idPaisInstitucionEstudio: "ID_PAIS_INSTITUCION_ESTUDIO",
    tituloConvalidado: "TITULO_CONVALIDADO",
    idIesEstudio: "ID_IES_ESTUDIO",
    nombreInstitucionEstudio: "NOMBRE_INSTITUCION_ESTUDIO",
    idMetodologiaPrograma: "ID_METODOLOGIA_PROGRAMA",
    fechaIngresoDocente: "FECHA_INGRESO_DOCENTE", 
    aplicaDecreto1279: "APLICA_DECRETO_1279",
    idCategoriaDocente: "ID_CATEGORIA_DOCENTE", 
    anosExperienciaProfesional: "ANOS_EXPERIENCIA_PROFESIONAL",
    anosExperienciaDocenteIes: "ANOS_EXPERIENCIA_DOCENTE_IES",
    anosExperienciaInvestigacionIes: "ANOS_EXPERIENCIA_INVESTIGACION_IES",
    puntosEspecializacionMedicaDUP: "PUNTOS_ESPECIALIZACION_MEDICA",
    puntosMaestriaDUP: "PUNTOS_MAESTRIA",
    puntosDoctoradoDUP: "PUNTOS_DOCTORADO",
    puntosExpCalificadaDUP: "PUNTOS_EXP_CALIFICADA",
    puntosExpAdtivaDUP: "PUNTOS_EXP_ADTIVA",
    puntosArticulosRevistaDUP: "PUNTOS_ARTICULOS_REVISTA",
    puntosLibrosDUP: "PUNTOS_LIBROS",
    puntosCapLibroDUP: "PUNTOS_CAP_LIBRO",
    puntosObraArtisticaDUP: "PUNTOS_OBRA_ARTISTICA",
    puntosPremiosDUP: "PUNTOS_PREMIOS",
    puntosPatentesDUP: "PUNTOS_PATENTES",
    puntosProduccionTecnicaDUP: "PUNTOS_PRODUCCION_TECNICA",
    puntosSoftwareDUP: "PUNTOS_SOFTWARE",
    puntosTraduccionesDUP: "PUNTOS_TRADUCCIONES",
    puntosVideosDUP: "PUNTOS_VIDEOS",
    puntosOtrasSalarialesDUP: "PUNTOS_OTRAS_SALARIALES",
    totalPuntosSalarialesDUP: "TOTAL_PUNTOS_SALARIALES",
    puntosBonificXProduccionDUP: "PUNTOS_BONIFIC_X_PRODUCCION",
    puntosBonificXExpDUP: "PUNTOS_BONIFIC_X_EXP",
    totalPuntosBonificacionDUP: "TOTAL_PUNTOS_BONIFICACION",
};
const allDocenteUniversidadPublicaFieldKeys = Object.keys(SNIES_DOCENTE_UNIVERSIDAD_PUBLICA_HEADERS) as (keyof Omit<DocenteUniversidadPublicaSnies, 'id'>)[];

const SniesDocentesUniversidadPublicaDetalleGeneralPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<DocenteUniversidadPublicaSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof docenteUniversidadPublicaSniesSchema>>({
    resolver: zodResolver(docenteUniversidadPublicaSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumento: "",
      numDocumento: "",
      fechaNacimiento: undefined,
      idPaisNacimiento: "",
      idMunicipioNacimiento: "",
      emailInstitucional: null,
      idNivelMaxEstudio: "",
      tituloRecibido: "",
      fechaGrado: undefined,
      idPaisInstitucionEstudio: null,
      tituloConvalidado: false,
      idIesEstudio: null,
      nombreInstitucionEstudio: null,
      idMetodologiaPrograma: null,
      fechaIngresoDocente: undefined,
      aplicaDecreto1279: false,
      idCategoriaDocente: null,
      anosExperienciaProfesional: null,
      anosExperienciaDocenteIes: null,
      anosExperienciaInvestigacionIes: null,
      puntosEspecializacionMedicaDUP: null,
      puntosMaestriaDUP: null,
      puntosDoctoradoDUP: null,
      puntosExpCalificadaDUP: null,
      puntosExpAdtivaDUP: null,
      puntosArticulosRevistaDUP: null,
      puntosLibrosDUP: null,
      puntosCapLibroDUP: null,
      puntosObraArtisticaDUP: null,
      puntosPremiosDUP: null,
      puntosPatentesDUP: null,
      puntosProduccionTecnicaDUP: null,
      puntosSoftwareDUP: null,
      puntosTraduccionesDUP: null,
      puntosVideosDUP: null,
      puntosOtrasSalarialesDUP: null,
      totalPuntosSalarialesDUP: null,
      puntosBonificXProduccionDUP: null,
      puntosBonificXExpDUP: null,
      totalPuntosBonificacionDUP: null,
    },
  });

  function onSubmit(values: z.infer<typeof docenteUniversidadPublicaSniesSchema>) {
    const newRegistro: DocenteUniversidadPublicaSnies = { id: `docunivpub-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({ 
      ano: form.getValues("ano"), // Mantener año y semestre
      semestre: form.getValues("semestre"),
      // Resetear el resto
      idTipoDocumento: "", numDocumento: "", fechaNacimiento: undefined, idPaisNacimiento: "", idMunicipioNacimiento: "",
      emailInstitucional: null, idNivelMaxEstudio: "", tituloRecibido: "", fechaGrado: undefined,
      idPaisInstitucionEstudio: null, tituloConvalidado: false, idIesEstudio: null, nombreInstitucionEstudio: null,
      idMetodologiaPrograma: null, fechaIngresoDocente: undefined, aplicaDecreto1279: false, idCategoriaDocente: null,
      anosExperienciaProfesional: null, anosExperienciaDocenteIes: null, anosExperienciaInvestigacionIes: null,
      puntosEspecializacionMedicaDUP: null, puntosMaestriaDUP: null, puntosDoctoradoDUP: null,
      puntosExpCalificadaDUP: null, puntosExpAdtivaDUP: null, puntosArticulosRevistaDUP: null,
      puntosLibrosDUP: null, puntosCapLibroDUP: null, puntosObraArtisticaDUP: null, puntosPremiosDUP: null,
      puntosPatentesDUP: null, puntosProduccionTecnicaDUP: null, puntosSoftwareDUP: null,
      puntosTraduccionesDUP: null, puntosVideosDUP: null, puntosOtrasSalarialesDUP: null,
      totalPuntosSalarialesDUP: null, puntosBonificXProduccionDUP: null, puntosBonificXExpDUP: null,
      totalPuntosBonificacionDUP: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allDocenteUniversidadPublicaFieldKeys.map(key => SNIES_DOCENTE_UNIVERSIDAD_PUBLICA_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allDocenteUniversidadPublicaFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaNacimiento' || key === 'fechaGrado' || key === 'fechaIngresoDocente') {
          exportedRow[SNIES_DOCENTE_UNIVERSIDAD_PUBLICA_HEADERS[key]] = formatDateForSnies(value as Date | null);
        } else if (key === 'tituloConvalidado' || key === 'aplicaDecreto1279') {
            exportedRow[SNIES_DOCENTE_UNIVERSIDAD_PUBLICA_HEADERS[key]] = value ? "S" : "N";
        } else {
          exportedRow[SNIES_DOCENTE_UNIVERSIDAD_PUBLICA_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "DOCENTE_UNIVERSIDAD_PUBLICA.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<DocenteUniversidadPublicaSnies, 'id' | 'fechaNacimiento' | 'fechaGrado' | 'tituloConvalidado' | 'fechaIngresoDocente' | 'aplicaDecreto1279'>, label: string, type: "number" | "text" | "email" = "text", isRequired?: boolean, description?: string) => (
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

  const renderDateField = (name: "fechaNacimiento" | "fechaGrado" | "fechaIngresoDocente", label: string, isRequired?: boolean) => (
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
              <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} captionLayout="dropdown-buttons" fromYear={1900} toYear={new Date().getFullYear()} />
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const renderCheckboxFormField = (name: "tituloConvalidado" | "aplicaDecreto1279", label: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 justify-start h-[72px] mt-auto">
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
        <Link href="/soporte-externo/snies/recurso-humano/docentes-universidad-publica" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Docentes Universidad Pública (Menú)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: DOCENTE_UNIVERSIDAD_PUBLICA (Detalle General)</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Docentes de Universidad Pública para el SNIES (42 campos).
            Los campos marcados con * son obligatorios. Ingrese 0 si un valor numérico no aplica.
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
                {renderFormField("ano", "Año", "number")}
                {renderFormField("semestre", "Semestre", "number")}
                {renderFormField("idTipoDocumento", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDocumento", "Número de Documento*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderDateField("fechaNacimiento", "Fecha Nacimiento*", true)}
                {renderFormField("idPaisNacimiento", "ID País Nacimiento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idMunicipioNacimiento", "ID Municipio Nacimiento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("emailInstitucional", "Email Institucional", "email")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("idNivelMaxEstudio", "ID Nivel Máximo Estudio*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("tituloRecibido", "Título Recibido*", "text", true)}
                {renderDateField("fechaGrado", "Fecha Grado*", true)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("idPaisInstitucionEstudio", "ID País Institución Estudio", "text", false, "Consultar tabla SNIES.")}
                {renderCheckboxFormField("tituloConvalidado", "¿Título Convalidado?")}
                {renderFormField("idIesEstudio", "ID IES Estudio", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("nombreInstitucionEstudio", "Nombre Institución Estudio", "text", false)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {renderFormField("idMetodologiaPrograma", "ID Metodología Programa", "text", false, "Consultar tabla SNIES.")}
                {renderDateField("fechaIngresoDocente", "Fecha Ingreso Docente*", true)}
                {renderCheckboxFormField("aplicaDecreto1279", "¿Aplica Decreto 1279?")}
                {renderFormField("idCategoriaDocente", "ID Categoría Docente", "text", false, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("anosExperienciaProfesional", "Años Exp. Profesional", "number")}
                {renderFormField("anosExperienciaDocenteIes", "Años Exp. Docente IES", "number")}
                {renderFormField("anosExperienciaInvestigacionIes", "Años Exp. Investigación IES", "number")}
              </div>
              
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Puntos Salariales y Bonificación</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("puntosEspecializacionMedicaDUP", "Puntos Especialización Médica", "number")}
                {renderFormField("puntosMaestriaDUP", "Puntos Maestría", "number")}
                {renderFormField("puntosDoctoradoDUP", "Puntos Doctorado", "number")}
                {renderFormField("puntosExpCalificadaDUP", "Puntos Exp. Calificada", "number")}
                {renderFormField("puntosExpAdtivaDUP", "Puntos Exp. Administrativa", "number")}
                {renderFormField("puntosArticulosRevistaDUP", "Puntos Artículos Revista", "number")}
                {renderFormField("puntosLibrosDUP", "Puntos Libros", "number")}
                {renderFormField("puntosCapLibroDUP", "Puntos Capítulos de Libro", "number")}
                {renderFormField("puntosObraArtisticaDUP", "Puntos Obra Artística", "number")}
                {renderFormField("puntosPremiosDUP", "Puntos Premios", "number")}
                {renderFormField("puntosPatentesDUP", "Puntos Patentes", "number")}
                {renderFormField("puntosProduccionTecnicaDUP", "Puntos Producción Técnica", "number")}
                {renderFormField("puntosSoftwareDUP", "Puntos Software", "number")}
                {renderFormField("puntosTraduccionesDUP", "Puntos Traducciones", "number")}
                {renderFormField("puntosVideosDUP", "Puntos Videos", "number")}
                {renderFormField("puntosOtrasSalarialesDUP", "Puntos Otras Salariales", "number")}
                {renderFormField("totalPuntosSalarialesDUP", "Total Puntos Salariales", "number")}
                {renderFormField("puntosBonificXProduccionDUP", "Puntos Bonificación por Producción", "number")}
                {renderFormField("puntosBonificXExpDUP", "Puntos Bonificación por Experiencia", "number")}
                {renderFormField("totalPuntosBonificacionDUP", "Total Puntos Bonificación", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Docente a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Docentes de Universidad Pública a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allDocenteUniversidadPublicaFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_DOCENTE_UNIVERSIDAD_PUBLICA_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allDocenteUniversidadPublicaFieldKeys.map(key => (
                      <TableCell key={`cell-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaNacimiento' || key === 'fechaGrado' || key === 'fechaIngresoDocente') ? formatDateForSnies(reg[key] as Date | null) : (key === 'tituloConvalidado' || key === 'aplicaDecreto1279') ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allDocenteUniversidadPublicaFieldKeys.length + 1} className="text-center text-muted-foreground">No hay docentes añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Docentes Univ. Pública)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesDocentesUniversidadPublicaDetalleGeneralPage;
