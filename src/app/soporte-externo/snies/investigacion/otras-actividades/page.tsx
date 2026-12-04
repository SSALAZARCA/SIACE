
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2 , Database, Sparkles, Loader2} from "lucide-react";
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
import Papa from "papaparse";

// Esquema Zod para OTRAS_ACTIV_FTE_NACIONAL
const otrasActivFteNacionalSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  idTipoActividadInvestig: z.string().min(1, "ID Tipo Actividad Investigación es requerido."),
  idFuenteNacionalInvestig: z.string().min(1, "ID Fuente Nacional Investigación es requerido."),
  valorFinanciacion: z.coerce.number().min(0, "Valor debe ser >= 0").optional().nullable(),
});
type OtrasActivFteNacionalSnies = z.infer<typeof otrasActivFteNacionalSniesSchema> & { id: string };

const SNIES_OTRAS_ACTIV_FTE_NACIONAL_HEADERS: Record<keyof Omit<OtrasActivFteNacionalSnies, 'id'>, string> = {
    ano: "AÑO",
    semestre: "SEMESTRE",
    idTipoActividadInvestig: "ID_TIPO_ACTIVIDAD_INVESTIG",
    idFuenteNacionalInvestig: "ID_FUENTE_NACIONAL_INVESTIG",
    valorFinanciacion: "VALOR_FINANCIACION",
};
const allOtrasActivFteNacionalFieldKeys = Object.keys(SNIES_OTRAS_ACTIV_FTE_NACIONAL_HEADERS) as (keyof Omit<OtrasActivFteNacionalSnies, 'id'>)[];

// Esquema Zod para OTRAS_ACTIV_FTE_INTERNACIONAL
const otrasActivFteInternacionalSniesSchema = z.object({
  anoFteInt: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido").optional(),
  semestreFteInt: z.coerce.number().int().min(1, "Semestre debe ser 1 o 2").max(2, "Semestre debe ser 1 o 2").optional(),
  idTipoActividadInvestigFteInt: z.string().min(1, "ID Tipo Actividad Investigación es requerido."),
  nombreInstitucionFteInt: z.string().min(1, "Nombre de la Institución es requerido."),
  idPaisFinanciadorFteInt: z.string().min(1, "ID País Financiador es requerido."),
  idFuenteInternacional: z.string().min(1, "ID Fuente Internacional es requerido."),
  valorFinanciacionInternacional: z.coerce.number().min(0, "Valor debe ser >= 0").optional().nullable(),
});
type OtrasActivFteInternacionalSnies = z.infer<typeof otrasActivFteInternacionalSniesSchema> & { id: string };

const SNIES_OTRAS_ACTIV_FTE_INTERNACIONAL_HEADERS: Record<keyof Omit<OtrasActivFteInternacionalSnies, 'id'>, string> = {
    anoFteInt: "AÑO",
    semestreFteInt: "SEMESTRE",
    idTipoActividadInvestigFteInt: "ID_TIPO_ACTIVIDAD_INVESTIG",
    nombreInstitucionFteInt: "NOMBRE_INSTITUCION",
    idPaisFinanciadorFteInt: "ID_PAIS_FINANCIADOR",
    idFuenteInternacional: "ID_FUENTE_INTERNACIONAL",
    valorFinanciacionInternacional: "VALOR_FINANCIACION",
};
const allOtrasActivFteInternacionalFieldKeys = Object.keys(SNIES_OTRAS_ACTIV_FTE_INTERNACIONAL_HEADERS) as (keyof Omit<OtrasActivFteInternacionalSnies, 'id'>)[];

// Esquema Zod para OTRAS_ACTIV_GASTOS
const otrasActivGastosSniesSchema = z.object({
  anoGastos: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreGastos: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  idTipoActividadInvestigGastos: z.string().min(1, "ID Tipo Actividad Investigación es requerido."),
  idTipoGasto: z.string().min(1, "ID Tipo Gasto es requerido."),
  valorGasto: z.coerce.number().min(0, "Valor Gasto debe ser >= 0").optional().nullable(),
});
type OtrasActivGastosSnies = z.infer<typeof otrasActivGastosSniesSchema> & { id: string };

const SNIES_OTRAS_ACTIV_GASTOS_HEADERS: Record<keyof Omit<OtrasActivGastosSnies, 'id'>, string> = {
    anoGastos: "AÑO",
    semestreGastos: "SEMESTRE",
    idTipoActividadInvestigGastos: "ID_TIPO_ACTIVIDAD_INVESTIG",
    idTipoGasto: "ID_TIPO_GASTO",
    valorGasto: "VALOR_GASTO",
};
const allOtrasActivGastosFieldKeys = Object.keys(SNIES_OTRAS_ACTIV_GASTOS_HEADERS) as (keyof Omit<OtrasActivGastosSnies, 'id'>)[];


const SniesOtrasActividadesInvestigacionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registrosFteNacional, setRegistrosFteNacional] = useState<OtrasActivFteNacionalSnies[]>([]);
  const [isGeneratingFteNacional, setIsGeneratingFteNacional] = useState(false);

  const [registrosFteInternacional, setRegistrosFteInternacional] = useState<OtrasActivFteInternacionalSnies[]>([]);
  const [isGeneratingFteInternacional, setIsGeneratingFteInternacional] = useState(false);

  const [registrosGastos, setRegistrosGastos] = useState<OtrasActivGastosSnies[]>([]);
  const [isGeneratingGastos, setIsGeneratingGastos] = useState(false);

  const fteNacionalForm = useForm<z.infer<typeof otrasActivFteNacionalSniesSchema>>({
    resolver: zodResolver(otrasActivFteNacionalSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoActividadInvestig: "",
      idFuenteNacionalInvestig: "",
      valorFinanciacion: null,
    },
  });

  const fteInternacionalForm = useForm<z.infer<typeof otrasActivFteInternacionalSniesSchema>>({
    resolver: zodResolver(otrasActivFteInternacionalSniesSchema),
    defaultValues: {
      anoFteInt: new Date().getFullYear(),
      semestreFteInt: 1,
      idTipoActividadInvestigFteInt: "",
      nombreInstitucionFteInt: "",
      idPaisFinanciadorFteInt: "",
      idFuenteInternacional: "",
      valorFinanciacionInternacional: null,
    },
  });

  const gastosForm = useForm<z.infer<typeof otrasActivGastosSniesSchema>>({
    resolver: zodResolver(otrasActivGastosSniesSchema),
    defaultValues: {
      anoGastos: new Date().getFullYear(),
      semestreGastos: 1,
      idTipoActividadInvestigGastos: "",
      idTipoGasto: "",
      valorGasto: null,
    },
  });


  function onFteNacionalSubmit(values: z.infer<typeof otrasActivFteNacionalSniesSchema>) {
    const newRegistro: OtrasActivFteNacionalSnies = { id: `oafn-${Date.now()}`, ...values };
    setRegistrosFteNacional((prev) => [...prev, newRegistro]);
    fteNacionalForm.reset({
        ano: fteNacionalForm.getValues("ano"),
        semestre: fteNacionalForm.getValues("semestre"),
        idTipoActividadInvestig: "",
        idFuenteNacionalInvestig: "",
        valorFinanciacion: null,
    });
  }

  function onFteInternacionalSubmit(values: z.infer<typeof otrasActivFteInternacionalSniesSchema>) {
    const newRegistro: OtrasActivFteInternacionalSnies = { id: `oafi-${Date.now()}`, ...values };
    setRegistrosFteInternacional((prev) => [...prev, newRegistro]);
    fteInternacionalForm.reset({
      anoFteInt: fteInternacionalForm.getValues("anoFteInt"),
      semestreFteInt: fteInternacionalForm.getValues("semestreFteInt"),
      idTipoActividadInvestigFteInt: "",
      nombreInstitucionFteInt: "",
      idPaisFinanciadorFteInt: "",
      idFuenteInternacional: "",
      valorFinanciacionInternacional: null,
    });
  }

  function onGastosSubmit(values: z.infer<typeof otrasActivGastosSniesSchema>) {
    const newRegistro: OtrasActivGastosSnies = { id: `oag-${Date.now()}`, ...values };
    setRegistrosGastos((prev) => [...prev, newRegistro]);
    gastosForm.reset({
      anoGastos: gastosForm.getValues("anoGastos"),
      semestreGastos: gastosForm.getValues("semestreGastos"),
      idTipoActividadInvestigGastos: "",
      idTipoGasto: "",
      valorGasto: null,
    });
  }

  const removeRegistroFteNacional = (id: string) => setRegistrosFteNacional((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroFteInternacional = (id: string) => setRegistrosFteInternacional((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroGasto = (id: string) => setRegistrosGastos((prev) => prev.filter((reg) => reg.id !== id));
  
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
        exportedRow[fieldMap[key]] = value === null || value === undefined ? "" : String(value);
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
  
  const renderFormField = (formInstance: any, name: string, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string) => (
    <FormField
      control={formInstance.control}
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
                      field.onChange(val === '' ? (name.toLowerCase().includes('valor') || name.toLowerCase().includes('cantidad') ? null : undefined) : Number(val));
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
          datosExistentes: registrosFteNacional,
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
          datosExistentes: registrosFteNacional,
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
          <CardTitle>Plantilla SNIES: OTRAS_ACTIV_FTE_NACIONAL</CardTitle>
          <CardDescription>
            Otras Actividades de Investigación con Fuente Nacional.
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
          <Form {...fteNacionalForm}>
            <form onSubmit={fteNacionalForm.handleSubmit(onFteNacionalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(fteNacionalForm, "ano", "Año", "number")}
                {renderFormField(fteNacionalForm, "semestre", "Semestre", "number")}
                {renderFormField(fteNacionalForm, "idTipoActividadInvestig", "ID Tipo Actividad Investigación*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderFormField(fteNacionalForm, "idFuenteNacionalInvestig", "ID Fuente Nacional Investigación*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(fteNacionalForm, "valorFinanciacion", "Valor Financiación", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro (Fte. Nacional)
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Registros (Fuente Nacional) a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allOtrasActivFteNacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_OTRAS_ACTIV_FTE_NACIONAL_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrosFteNacional.map((reg) => (
                  <TableRow key={reg.id}>
                    {allOtrasActivFteNacionalFieldKeys.map(key => (
                      <TableCell key={`cell-fnac-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroFteNacional(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosFteNacional.length === 0 && (<TableRow><TableCell colSpan={allOtrasActivFteNacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosFteNacional, SNIES_OTRAS_ACTIV_FTE_NACIONAL_HEADERS, allOtrasActivFteNacionalFieldKeys, "OTRAS_ACTIV_FTE_NACIONAL.csv", setIsGeneratingFteNacional)} disabled={isGeneratingFteNacional || registrosFteNacional.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingFteNacional ? "Generando..." : "Generar CSV (Otras Activ. Fte. Nac.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: OTRAS_ACTIV_FTE_INTERNACIONAL</CardTitle>
          <CardDescription>
            Otras Actividades de Investigación con Fuente Internacional.
            Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...fteInternacionalForm}>
            <form onSubmit={fteInternacionalForm.handleSubmit(onFteInternacionalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(fteInternacionalForm, "anoFteInt", "Año", "number")}
                {renderFormField(fteInternacionalForm, "semestreFteInt", "Semestre", "number")}
                {renderFormField(fteInternacionalForm, "idTipoActividadInvestigFteInt", "ID Tipo Actividad Investigación*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(fteInternacionalForm, "nombreInstitucionFteInt", "Nombre Institución*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField(fteInternacionalForm, "idPaisFinanciadorFteInt", "ID País Financiador*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(fteInternacionalForm, "idFuenteInternacional", "ID Fuente Internacional*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(fteInternacionalForm, "valorFinanciacionInternacional", "Valor Financiación", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro (Fte. Internacional)
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Registros (Fuente Internacional) a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allOtrasActivFteInternacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_OTRAS_ACTIV_FTE_INTERNACIONAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosFteInternacional.map((reg) => (
                  <TableRow key={reg.id}>
                    {allOtrasActivFteInternacionalFieldKeys.map(key => (
                      <TableCell key={`cell-int-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroFteInternacional(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosFteInternacional.length === 0 && (<TableRow><TableCell colSpan={allOtrasActivFteInternacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosFteInternacional, SNIES_OTRAS_ACTIV_FTE_INTERNACIONAL_HEADERS, allOtrasActivFteInternacionalFieldKeys, "OTRAS_ACTIV_FTE_INTERNACIONAL.csv", setIsGeneratingFteInternacional)} disabled={isGeneratingFteInternacional || registrosFteInternacional.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingFteInternacional ? "Generando..." : "Generar CSV (Otras Activ. Fte. Int.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para OTRAS_ACTIV_GASTOS */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: OTRAS_ACTIV_GASTOS</CardTitle>
          <CardDescription>
            Gastos Asociados a Otras Actividades de Investigación.
            Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...gastosForm}>
            <form onSubmit={gastosForm.handleSubmit(onGastosSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(gastosForm, "anoGastos", "Año", "number")}
                {renderFormField(gastosForm, "semestreGastos", "Semestre", "number")}
                {renderFormField(gastosForm, "idTipoActividadInvestigGastos", "ID Tipo Actividad Investigación*", "text", true, "Debe coincidir con una actividad reportada.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderFormField(gastosForm, "idTipoGasto", "ID Tipo Gasto*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(gastosForm, "valorGasto", "Valor Gasto", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro de Gasto
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Gastos de Otras Actividades a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allOtrasActivGastosFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_OTRAS_ACTIV_GASTOS_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosGastos.map((reg) => (
                  <TableRow key={reg.id}>
                    {allOtrasActivGastosFieldKeys.map(key => (
                      <TableCell key={`cell-gasto-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroGasto(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosGastos.length === 0 && (<TableRow><TableCell colSpan={allOtrasActivGastosFieldKeys.length + 1} className="text-center text-muted-foreground">No hay gastos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosGastos, SNIES_OTRAS_ACTIV_GASTOS_HEADERS, allOtrasActivGastosFieldKeys, "OTRAS_ACTIV_GASTOS.csv", setIsGeneratingGastos)} disabled={isGeneratingGastos || registrosGastos.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingGastos ? "Generando..." : "Generar CSV (Gastos Otras Activ.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesOtrasActividadesInvestigacionPage;
