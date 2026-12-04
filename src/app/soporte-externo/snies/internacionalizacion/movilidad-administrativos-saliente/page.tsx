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
import { Checkbox } from "@/components/ui/checkbox"; // Added Checkbox import
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Papa from "papaparse";

// Esquema Zod para MOV_ADMITIVO_HACIA_EL_EXTERIOR (primeros 8 campos)
const movilidadAdminSalienteSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  idTipoDocumento: z.string().min(1, "ID Tipo Documento requerido."),
  numDocumento: z.string().min(1, "Número de Documento requerido."),
  idPaisDestino: z.string().min(1, "ID País Destino requerido."),
  institucionDestino: z.string().min(1, "Institución de Destino requerida."),
  idTipoMovAdmonExterior: z.string().optional().nullable(),
  numDiasMovilidad: z.coerce.number().int().min(0).optional().nullable(),
  // Campos para la segunda imagen (7 campos)
  movilidadPorConvenio: z.boolean().default(false).optional(),
  codigoConvenio: z.string().optional().nullable(),
  idFuenteNacional: z.string().optional().nullable(),
  valorFinanciacionNacional: z.coerce.number().min(0).optional().nullable(),
  idFuenteInternacional: z.string().optional().nullable(),
  idPaisFinanciador: z.string().optional().nullable(),
  valorFinanciacionInternac: z.coerce.number().min(0).optional().nullable(),
});
type MovilidadAdminSalienteSnies = z.infer<typeof movilidadAdminSalienteSniesSchema> & { id: string };

const SNIES_MOV_ADMITIVO_HACIA_EXTERIOR_HEADERS: Record<keyof Omit<MovilidadAdminSalienteSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    idPaisDestino: "ID_PAIS_EXTRANJERO_ADMVO", // Corregido para que coincida con la plantilla entrante si es similar
    institucionDestino: "INSTITUCION_EXTRANJERA_ADMVO", // Corregido para que coincida con la plantilla entrante si es similar
    idTipoMovAdmonExterior: "ID_TIPO_MOV_ADM_EXTERIOR",
    numDiasMovilidad: "NUM_DIAS_MOVILIDAD",
    movilidadPorConvenio: "MOVILIDAD_POR_CONVENIO",
    codigoConvenio: "CODIGO_CONVENIO",
    idFuenteNacional: "ID_FUENTE_NACIONAL_INVESTIG",
    valorFinanciacionNacional: "VALOR_FINANCIACION_NACIONAL",
    idFuenteInternacional: "ID_FUENTE_INTERNACIONAL",
    idPaisFinanciador: "ID_PAIS_FINANCIADOR",
    valorFinanciacionInternac: "VALOR_FINANCIACION_INTERNAC",
};
const allMovilidadAdminSalienteFieldKeys = Object.keys(SNIES_MOV_ADMITIVO_HACIA_EXTERIOR_HEADERS) as (keyof Omit<MovilidadAdminSalienteSnies, 'id'>)[];


const SniesMovilidadAdministrativosSalientePage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<MovilidadAdminSalienteSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof movilidadAdminSalienteSniesSchema>>({
    resolver: zodResolver(movilidadAdminSalienteSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumento: "",
      numDocumento: "",
      idPaisDestino: "",
      institucionDestino: "",
      idTipoMovAdmonExterior: null,
      numDiasMovilidad: null,
      movilidadPorConvenio: false,
      codigoConvenio: null,
      idFuenteNacional: null,
      valorFinanciacionNacional: null,
      idFuenteInternacional: null,
      idPaisFinanciador: null,
      valorFinanciacionInternac: null,
    },
  });

  function onSubmit(values: z.infer<typeof movilidadAdminSalienteSniesSchema>) {
    const newRegistro: MovilidadAdminSalienteSnies = { id: `movadmsal-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({ // Resetear a valores por defecto manteniendo año y semestre
      ano: values.ano,
      semestre: values.semestre,
      idTipoDocumento: "",
      numDocumento: "",
      idPaisDestino: "",
      institucionDestino: "",
      idTipoMovAdmonExterior: null,
      numDiasMovilidad: null,
      movilidadPorConvenio: false,
      codigoConvenio: null,
      idFuenteNacional: null,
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
    const headers = allMovilidadAdminSalienteFieldKeys.map(key => SNIES_MOV_ADMITIVO_HACIA_EXTERIOR_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allMovilidadAdminSalienteFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'movilidadPorConvenio') {
          exportedRow[SNIES_MOV_ADMITIVO_HACIA_EXTERIOR_HEADERS[key]] = value ? "S" : "N";
        } else if (value === null || value === undefined) {
            exportedRow[SNIES_MOV_ADMITIVO_HACIA_EXTERIOR_HEADERS[key]] = ""; 
        } else {
            exportedRow[SNIES_MOV_ADMITIVO_HACIA_EXTERIOR_HEADERS[key]] = String(value);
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
    link.setAttribute("download", "MOV_ADMITIVO_HACIA_EL_EXTERIOR.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof MovilidadAdminSalienteSnies, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string) => (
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
                    field.onChange(val === '' ? null : val); // Permite strings vacíos que se convertirán a null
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
          <CardTitle>Plantilla SNIES: MOVILIDAD DE PERSONAL ADMINISTRATIVO DE COLOMBIA HACIA EL EXTERIOR</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Movilidad de Personal Administrativo Saliente para el SNIES (15 campos).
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
              {/* Primeros 8 campos */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("ano", "AÑO*", "number", true)}
                {renderFormField("semestre", "SEMESTRE*", "number", true)}
                {renderFormField("idTipoDocumento", "ID_TIPO_DOCUMENTO*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDocumento", "NUM_DOCUMENTO*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("idPaisDestino", "ID País Destino*", "text", true, "ID del País de Destino (SNIES).")}
                {renderFormField("institucionDestino", "Institución Destino*", "text", true, "Nombre Institución de Destino.")}
                {renderFormField("idTipoMovAdmonExterior", "ID Tipo Movilidad Admón. Ext.*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDiasMovilidad", "Número Días Movilidad", "number", false)}
              </div>
              
              {/* Campos restantes (9-15) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField
                  control={form.control}
                  name="movilidadPorConvenio"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 md:col-span-1 justify-start mt-4 h-[72px]">
                      <FormControl>
                        <Checkbox checked={field.value ?? false} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Movilidad por Convenio?</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                {renderFormField("codigoConvenio", "Código Convenio", "text", false, "Si aplica.")}
                {renderFormField("idFuenteNacional", "ID Fuente Nacional", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("valorFinanciacionNacional", "Valor Financiación Nacional", "number", false)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("idFuenteInternacional", "ID Fuente Internacional", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("idPaisFinanciador", "ID País Financiador", "text", false, "Consultar tabla SNIES.")}
                {renderFormField("valorFinanciacionInternac", "Valor Financiación Internacional", "number", false)}
              </div>


              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro de Movilidad
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Movilidad de Personal Administrativo Saliente a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allMovilidadAdminSalienteFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_MOV_ADMITIVO_HACIA_EXTERIOR_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allMovilidadAdminSalienteFieldKeys.map(key => (
                      <TableCell key={`cell-movadmsal-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'movilidadPorConvenio') ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allMovilidadAdminSalienteFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Mov. Admin. Saliente)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesMovilidadAdministrativosSalientePage;

    
