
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Papa from "papaparse";

// Esquema Zod para DOCENTE_CONTRATO (15 campos)
const docenteContratoSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional().nullable(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional().nullable(),
  idTipoDocumento: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumento: z.string().min(1, "Número de Documento es requerido."),
  idTipoContrato: z.string().min(1, "ID Tipo Contrato es requerido."),
  idDedicacion: z.string().min(1, "ID Dedicación es requerido."),
  idMetodologia: z.string().min(1, "ID Metodología es requerido."),
  idNivel: z.string().min(1, "ID Nivel es requerido."),
  horasDedicacionSemestre: z.coerce.number().int().min(0).optional().nullable(),
  asignacionBasicaMensual: z.coerce.number().min(0).optional().nullable(),
  porcentajeDocencia: z.coerce.number().min(0).max(100).optional().nullable(),
  porcentajeInvestigacion: z.coerce.number().min(0).max(100).optional().nullable(),
  porcentajeAdministrativa: z.coerce.number().min(0).max(100).optional().nullable(),
  porcentajeExtension: z.coerce.number().min(0).max(100).optional().nullable(),
  porcentajeOtrasActividades: z.coerce.number().min(0).max(100).optional().nullable(),
});
type DocenteContratoSnies = z.infer<typeof docenteContratoSniesSchema> & { id: string };

const SNIES_DOCENTE_CONTRATO_HEADERS: Record<keyof Omit<DocenteContratoSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    idTipoContrato: "ID_TIPO_CONTRATO",
    idDedicacion: "ID_DEDICACION",
    idMetodologia: "ID_METODOLOGIA",
    idNivel: "ID_NIVEL",
    horasDedicacionSemestre: "HORAS_DEDICACION_SEMESTRE",
    asignacionBasicaMensual: "ASIGNACION_BASICA_MENSUAL",
    porcentajeDocencia: "PORCENTAJE_DOCENCIA",
    porcentajeInvestigacion: "PORCENTAJE_INVESTIGACION",
    porcentajeAdministrativa: "PORCENTAJE_ADMINISTRATIVA",
    porcentajeExtension: "PORCENTAJE_EXTENSION",
    porcentajeOtrasActividades: "PORCENTAJE_OTRAS_ACTIVIDADES",
};
const allDocenteContratoFieldKeys = Object.keys(SNIES_DOCENTE_CONTRATO_HEADERS) as (keyof Omit<DocenteContratoSnies, 'id'>)[];

const SniesDocenteContratoPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<DocenteContratoSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof docenteContratoSniesSchema>>({
    resolver: zodResolver(docenteContratoSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumento: "",
      numDocumento: "",
      idTipoContrato: "",
      idDedicacion: "",
      idMetodologia: "",
      idNivel: "",
      horasDedicacionSemestre: null,
      asignacionBasicaMensual: null,
      porcentajeDocencia: null,
      porcentajeInvestigacion: null,
      porcentajeAdministrativa: null,
      porcentajeExtension: null,
      porcentajeOtrasActividades: null,
    },
  });

  function onSubmit(values: z.infer<typeof docenteContratoSniesSchema>) {
    const newRegistro: DocenteContratoSnies = { id: `doccontrato-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({ 
      ano: values.ano, 
      semestre: values.semestre,
      idTipoDocumento: "",
      numDocumento: "",
      idTipoContrato: "",
      idDedicacion: "",
      idMetodologia: "",
      idNivel: "",
      horasDedicacionSemestre: null,
      asignacionBasicaMensual: null,
      porcentajeDocencia: null,
      porcentajeInvestigacion: null,
      porcentajeAdministrativa: null,
      porcentajeExtension: null,
      porcentajeOtrasActividades: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allDocenteContratoFieldKeys.map(key => SNIES_DOCENTE_CONTRATO_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allDocenteContratoFieldKeys.forEach(key => {
        const value = reg[key];
        exportedRow[SNIES_DOCENTE_CONTRATO_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "DOCENTE_CONTRATO.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<DocenteContratoSnies, 'id'>, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string) => (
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
        <Link href="/soporte-externo/snies/recurso-humano/docentes-universidad-publica" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Docentes Universidad Pública (Menú)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: DOCENTE_CONTRATO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Contrato de Docentes para el SNIES (15 campos).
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
                {renderFormField("idTipoContrato", "ID Tipo Contrato*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idDedicacion", "ID Dedicación*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idMetodologia", "ID Metodología*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idNivel", "ID Nivel*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("horasDedicacionSemestre", "Horas Dedicación Semestre", "number")}
                {renderFormField("asignacionBasicaMensual", "Asignación Básica Mensual", "number")}
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Porcentajes de Dedicación (Suma debe ser &lt;= 100)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {renderFormField("porcentajeDocencia", "% Docencia", "number")}
                {renderFormField("porcentajeInvestigacion", "% Investigación", "number")}
                {renderFormField("porcentajeAdministrativa", "% Administrativa", "number")}
                {renderFormField("porcentajeExtension", "% Extensión", "number")}
                {renderFormField("porcentajeOtrasActividades", "% Otras Actividades", "number")}
              </div>

              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Contrato de Docente
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Contratos de Docentes a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allDocenteContratoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_DOCENTE_CONTRATO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allDocenteContratoFieldKeys.map(key => (
                      <TableCell key={`cell-doccontrato-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allDocenteContratoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay contratos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Docente Contrato)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesDocenteContratoPage;
