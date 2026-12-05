
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2 , Database, Sparkles, Loader2} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Papa from "papaparse";

// Esquema Zod para IES_INF_COMPLEMENTARIA (21 campos)
const iesInfComplementariaSniesSchema = z.object({
  nombreEstatutoGeneral: z.string().optional().nullable(),
  urlEstatutoGeneral: z.string().url({ message: "URL inválida para Estatuto General" }).optional().nullable().or(z.literal('')),
  nombreEstatutoDocente: z.string().optional().nullable(),
  urlEstatutoDocente: z.string().url({ message: "URL inválida para Estatuto Docente" }).optional().nullable().or(z.literal('')),
  nombreReglamentoAdministrativo: z.string().optional().nullable(),
  urlReglamentoAdministrativo: z.string().url({ message: "URL inválida para Reglamento Administrativo" }).optional().nullable().or(z.literal('')),
  nombreReglamentoEstudiantil: z.string().optional().nullable(),
  urlReglamentoEstudiantil: z.string().url({ message: "URL inválida para Reglamento Estudiantil" }).optional().nullable().or(z.literal('')),
  urlRequisitosAdmision: z.string().url({ message: "URL inválida para Requisitos de Admisión" }).optional().nullable().or(z.literal('')),
  urlProcesoAutoevaluacion: z.string().url({ message: "URL inválida para Proceso de Autoevaluación" }).optional().nullable().or(z.literal('')),
  urlActividadesCulturales: z.string().url({ message: "URL inválida para Actividades Culturales" }).optional().nullable().or(z.literal('')),
  urlActividadesDeportivas: z.string().url({ message: "URL inválida para Actividades Deportivas" }).optional().nullable().or(z.literal('')),
  urlAreasSalud: z.string().url({ message: "URL inválida para Áreas de Salud" }).optional().nullable().or(z.literal('')),
  urlAreasSociales: z.string().url({ message: "URL inválida para Áreas Sociales" }).optional().nullable().or(z.literal('')),
  urlProyeccionComunitaria: z.string().url({ message: "URL inválida para Proyección Comunitaria" }).optional().nullable().or(z.literal('')),
  urlFinanciamientoEstudiantes: z.string().url({ message: "URL inválida para Financiamiento Estudiantes" }).optional().nullable().or(z.literal('')),
  urlDirectorioAutoridades: z.string().url({ message: "URL inválida para Directorio de Autoridades" }).optional().nullable().or(z.literal('')),
  nombreMaximoOrganoGobierno: z.string().optional().nullable(),
  urlEleccionOrganoGobierno: z.string().url({ message: "URL inválida para Elección Órgano Gobierno" }).optional().nullable().or(z.literal('')),
  urlParticipacionEstudiantil: z.string().url({ message: "URL inválida para Participación Estudiantil" }).optional().nullable().or(z.literal('')),
  urlParticipacionDocente: z.string().url({ message: "URL inválida para Participación Docente" }).optional().nullable().or(z.literal('')),
});

type IesInfComplementariaSniesData = z.infer<typeof iesInfComplementariaSniesSchema>;

const SNIES_IES_INF_COMPLEMENTARIA_HEADERS: Record<keyof IesInfComplementariaSniesData, string> = {
    nombreEstatutoGeneral: "NOMBRE_ESTATUTO_GENERAL",
    urlEstatutoGeneral: "URL_ESTATUTO_GENERAL",
    nombreEstatutoDocente: "NOMBRE_ESTATUTO_DOCENTE",
    urlEstatutoDocente: "URL_ESTATUTO_DOCENTE",
    nombreReglamentoAdministrativo: "NOMBRE_REGLAMENTO_ADMINISTRATIVO",
    urlReglamentoAdministrativo: "URL_REGLAMENTO_ADMINISTRATIVO",
    nombreReglamentoEstudiantil: "NOMBRE_REGLAMENTO_ESTUDIANTIL",
    urlReglamentoEstudiantil: "URL_REGLAMENTO_ESTUDIANTIL",
    urlRequisitosAdmision: "URL_REQUISITOS_ADMISION",
    urlProcesoAutoevaluacion: "URL_PROCESO_AUTOEVALUACION",
    urlActividadesCulturales: "URL_ACTIVIDADES_CULTURALES",
    urlActividadesDeportivas: "URL_ACTIVIDADES_DEPORTIVAS",
    urlAreasSalud: "URL_AREAS_SALUD",
    urlAreasSociales: "URL_AREAS_SOCIALES",
    urlProyeccionComunitaria: "URL_PROYECCION_COMUNITARIA",
    urlFinanciamientoEstudiantes: "URL_FINANCIAMIENTO_ESTUDIANTES",
    urlDirectorioAutoridades: "URL_DIRECTORIO_AUTORIDADES",
    nombreMaximoOrganoGobierno: "NOMBRE_MAXIMO_ORGANO_GOBIERNO",
    urlEleccionOrganoGobierno: "URL_ELECCION_ORGANO_GOBIERNO",
    urlParticipacionEstudiantil: "URL_PARTICIPACION_ESTUDIANTIL",
    urlParticipacionDocente: "URL_PARTICIPACION_DOCENTE",
};
const allIesInfComplementariaFieldKeys = Object.keys(SNIES_IES_INF_COMPLEMENTARIA_HEADERS) as (keyof IesInfComplementariaSniesData)[];

// Esquema Zod para IES_REGLAMENTOS
const iesReglamentoSniesSchema = z.object({
  idTipoReglamento: z.string().min(1, "ID Tipo Reglamento es requerido."),
  nombreReglamento: z.string().min(1, "Nombre del reglamento es requerido."),
  urlContenidoReglamento: z.string().url({ message: "URL inválida para Contenido Reglamento" }).optional().nullable().or(z.literal('')),
});
type IesReglamentoSniesData = z.infer<typeof iesReglamentoSniesSchema> & { id: string };

const SNIES_IES_REGLAMENTOS_HEADERS: Record<keyof Omit<IesReglamentoSniesData, 'id'>, string> = {
    idTipoReglamento: "ID_TIPO_REGLAMENTO",
    nombreReglamento: "NOMBRE_REGLAMENTO",
    urlContenidoReglamento: "URL_CONTENIDO_REGLAMENTO",
};
const allIesReglamentosFieldKeys = Object.keys(SNIES_IES_REGLAMENTOS_HEADERS) as (keyof Omit<IesReglamentoSniesData, 'id'>)[];


const SniesComplementariaIESPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [isGeneratingComplementaria, setIsGeneratingComplementaria] = useState(false);
  const [isGeneratingReglamentos, setIsGeneratingReglamentos] = useState(false);
  const [registrosReglamentos, setRegistrosReglamentos] = useState<IesReglamentoSniesData[]>([]);

  const complementariaForm = useForm<IesInfComplementariaSniesData>({
    resolver: zodResolver(iesInfComplementariaSniesSchema),
    defaultValues: {
      nombreEstatutoGeneral: "", urlEstatutoGeneral: "",
      nombreEstatutoDocente: "", urlEstatutoDocente: "",
      nombreReglamentoAdministrativo: "", urlReglamentoAdministrativo: "",
      nombreReglamentoEstudiantil: "", urlReglamentoEstudiantil: "",
      urlRequisitosAdmision: "", urlProcesoAutoevaluacion: "",
      urlActividadesCulturales: "", urlActividadesDeportivas: "",
      urlAreasSalud: "", urlAreasSociales: "",
      urlProyeccionComunitaria: "", urlFinanciamientoEstudiantes: "",
      urlDirectorioAutoridades: "", nombreMaximoOrganoGobierno: "",
      urlEleccionOrganoGobierno: "", urlParticipacionEstudiantil: "",
      urlParticipacionDocente: "",
    },
  });

  const reglamentoForm = useForm<z.infer<typeof iesReglamentoSniesSchema>>({
    resolver: zodResolver(iesReglamentoSniesSchema),
    defaultValues: {
      idTipoReglamento: "",
      nombreReglamento: "",
      urlContenidoReglamento: "",
    },
  });

  function onComplementariaSubmit(values: IesInfComplementariaSniesData) {
    setIsGeneratingComplementaria(true);
    console.log("Datos del formulario IES_INF_COMPLEMENTARIA:", values);

    const headers = allIesInfComplementariaFieldKeys.map(key => SNIES_IES_INF_COMPLEMENTARIA_HEADERS[key]);
    const dataToExport = [values].map((reg) => { 
      const exportedRow: any = {};
      allIesInfComplementariaFieldKeys.forEach(key => {
        const value = reg[key];
        exportedRow[SNIES_IES_INF_COMPLEMENTARIA_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "IES_INF_COMPLEMENTARIA.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGeneratingComplementaria(false);
  }

  function onReglamentoSubmit(values: z.infer<typeof iesReglamentoSniesSchema>) {
    const newRegistro: IesReglamentoSniesData = { id: `reg-${Date.now()}`, ...values };
    setRegistrosReglamentos((prev) => [...prev, newRegistro]);
    reglamentoForm.reset();
  }

  const removeRegistroReglamento = (id: string) => {
    setRegistrosReglamentos((prev) => prev.filter((reg) => reg.id !== id));
  };

  const handleGenerateCsvReglamentos = () => {
    setIsGeneratingReglamentos(true);
    const headers = allIesReglamentosFieldKeys.map(key => SNIES_IES_REGLAMENTOS_HEADERS[key]);
    const dataToExport = registrosReglamentos.map((reg) => {
      const exportedRow: any = {};
      allIesReglamentosFieldKeys.forEach(key => {
        const value = reg[key];
        exportedRow[SNIES_IES_REGLAMENTOS_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
      });
      return exportedRow;
    });
    const csv = Papa.unparse({fields: headers, data: dataToExport.map(row => headers.map(header => row[header])) }, { quotes: false, delimiter: ";", header: true });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "IES_REGLAMENTOS.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGeneratingReglamentos(false);
  };
  
  const renderFormField = (formInstance: any, name: string, label: string, type: "text" | "url" = "text", isRequired?: boolean, description?: string, isTextArea?: boolean) => (
    <FormField
      control={formInstance.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
             {isTextArea ? (
                <Textarea placeholder={label.replace("*","").trim()} {...field} value={field.value ?? ""} />
             ) : (
                <Input 
                    type={type}
                    placeholder={label.replace("*","").trim()}
                    {...field} 
                    value={field.value ?? ""}
                    onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
                />
             )}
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
          datosExistentes: isGeneratingComplementaria,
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
          datosExistentes: isGeneratingComplementaria,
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
        <Link href="/soporte-externo/snies/informacion-institucional" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Información Institucional (SNIES)
          </Button>
        </Link>
      </div>
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: IES_INF_COMPLEMENTARIA</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Información Complementaria de la IES para el SNIES.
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
          <Form {...complementariaForm}>
            <form onSubmit={complementariaForm.handleSubmit(onComplementariaSubmit)} className="space-y-8 p-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderFormField(complementariaForm, "nombreEstatutoGeneral", "Nombre Estatuto General")}
                {renderFormField(complementariaForm, "urlEstatutoGeneral", "URL Estatuto General", "url")}
                {renderFormField(complementariaForm, "nombreEstatutoDocente", "Nombre Estatuto Docente")}
                {renderFormField(complementariaForm, "urlEstatutoDocente", "URL Estatuto Docente", "url")}
                {renderFormField(complementariaForm, "nombreReglamentoAdministrativo", "Nombre Reglamento Administrativo")}
                {renderFormField(complementariaForm, "urlReglamentoAdministrativo", "URL Reglamento Administrativo", "url")}
                {renderFormField(complementariaForm, "nombreReglamentoEstudiantil", "Nombre Reglamento Estudiantil")}
                {renderFormField(complementariaForm, "urlReglamentoEstudiantil", "URL Reglamento Estudiantil", "url")}
                {renderFormField(complementariaForm, "urlRequisitosAdmision", "URL Requisitos Admisión", "url")}
                {renderFormField(complementariaForm, "urlProcesoAutoevaluacion", "URL Proceso Autoevaluación", "url")}
                {renderFormField(complementariaForm, "urlActividadesCulturales", "URL Actividades Culturales", "url")}
                {renderFormField(complementariaForm, "urlActividadesDeportivas", "URL Actividades Deportivas", "url")}
                {renderFormField(complementariaForm, "urlAreasSalud", "URL Áreas de Salud", "url")}
                {renderFormField(complementariaForm, "urlAreasSociales", "URL Áreas Sociales", "url")}
                {renderFormField(complementariaForm, "urlProyeccionComunitaria", "URL Proyección Comunitaria", "url")}
                {renderFormField(complementariaForm, "urlFinanciamientoEstudiantes", "URL Financiamiento Estudiantes", "url")}
                {renderFormField(complementariaForm, "urlDirectorioAutoridades", "URL Directorio de Autoridades", "url")}
                {renderFormField(complementariaForm, "nombreMaximoOrganoGobierno", "Nombre Máximo Órgano de Gobierno")}
                {renderFormField(complementariaForm, "urlEleccionOrganoGobierno", "URL Elección Órgano de Gobierno", "url")}
                {renderFormField(complementariaForm, "urlParticipacionEstudiantil", "URL Participación Estudiantil", "url")}
                {renderFormField(complementariaForm, "urlParticipacionDocente", "URL Participación Docente", "url")}
              </div>
              
              <CardFooter className="px-0 pt-8 flex justify-end">
                <Button type="submit" disabled={isGeneratingComplementaria}>
                  <Download className="mr-2 h-4 w-4" />
                  {isGeneratingComplementaria ? "Generando..." : "Guardar y Generar CSV (Info Complementaria)"}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Card para IES_REGLAMENTOS */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: IES_REGLAMENTOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Reglamentos de la IES para el SNIES.
            Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...reglamentoForm}>
            <form onSubmit={reglamentoForm.handleSubmit(onReglamentoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField(reglamentoForm, "idTipoReglamento", "ID Tipo Reglamento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(reglamentoForm, "nombreReglamento", "Nombre Reglamento*", "text", true)}
                {renderFormField(reglamentoForm, "urlContenidoReglamento", "URL Contenido Reglamento", "url")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Reglamento a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Reglamentos a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allIesReglamentosFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_IES_REGLAMENTOS_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosReglamentos.map((reg) => (
                  <TableRow key={reg.id}>
                    {allIesReglamentosFieldKeys.map(key => (
                      <TableCell key={`cell-reg-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroReglamento(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosReglamentos.length === 0 && (<TableRow><TableCell colSpan={allIesReglamentosFieldKeys.length + 1} className="text-center text-muted-foreground">No hay reglamentos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsvReglamentos} disabled={isGeneratingReglamentos || registrosReglamentos.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingReglamentos ? "Generando..." : "Generar CSV (Reglamentos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesComplementariaIESPage;
    
    
