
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"; // Import Textarea
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Papa from "papaparse";

// Esquema Zod para INGRESOS_ESTABL_PUBLICOS
const ingresosEstablPublicosSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido"),
  idCuentaIngresosEp: z.string().min(1, "ID Cuenta Ingresos EP es requerido."),
  totalApropiado: z.coerce.number().min(0, "Debe ser >= 0").optional().nullable(),
  totalEjecutado: z.coerce.number().min(0, "Debe ser >= 0").optional().nullable(),
  observaciones: z.string().optional().nullable(),
});
type IngresosEstablPublicosSnies = z.infer<typeof ingresosEstablPublicosSniesSchema> & { id: string };

const SNIES_INGRESOS_ESTABL_PUBLICOS_HEADERS: Record<keyof Omit<IngresosEstablPublicosSnies, 'id'>, string> = {
    ano: "AÑO",
    idCuentaIngresosEp: "ID_CUENTA_INGRESOS_EP",
    totalApropiado: "TOTAL_APROPIADO",
    totalEjecutado: "TOTAL_EJECUTADO",
    observaciones: "OBSERVACIONES",
};
const allIngresosEstablPublicosFieldKeys = Object.keys(SNIES_INGRESOS_ESTABL_PUBLICOS_HEADERS) as (keyof Omit<IngresosEstablPublicosSnies, 'id'>)[];

const SniesIngresosEstablPublicosPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<IngresosEstablPublicosSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof ingresosEstablPublicosSniesSchema>>({
    resolver: zodResolver(ingresosEstablPublicosSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      idCuentaIngresosEp: "",
      totalApropiado: null,
      totalEjecutado: null,
      observaciones: null,
    },
  });

  function onSubmit(values: z.infer<typeof ingresosEstablPublicosSniesSchema>) {
    const newRegistro: IngresosEstablPublicosSnies = { id: `ingep-${Date.now()}`, ...values };
    setRegistros((prev) => [newRegistro, ...prev].sort((a, b) => b.ano - a.ano)); // Ordenar por año descendente
    form.reset({ ano: form.getValues("ano") }); // Mantener el año para facilitar la entrada de múltiples cuentas
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allIngresosEstablPublicosFieldKeys.map(key => SNIES_INGRESOS_ESTABL_PUBLICOS_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allIngresosEstablPublicosFieldKeys.forEach(key => {
        const value = reg[key];
        if (value === null || value === undefined) {
            exportedRow[SNIES_INGRESOS_ESTABL_PUBLICOS_HEADERS[key]] = ""; 
        } else {
            exportedRow[SNIES_INGRESOS_ESTABL_PUBLICOS_HEADERS[key]] = String(value);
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
    link.setAttribute("download", "INGRESOS_ESTABL_PUBLICOS.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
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
        <Link href="/soporte-externo/snies/informacion-financiera" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Información Financiera (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: INGRESOS_ESTABL_PUBLICOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Ingresos para Establecimientos Públicos del SNIES.
            Los campos marcados con * son obligatorios según el formato SNIES. Ingrese 0 si un valor no aplica.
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
                <FormField control={form.control} name="ano" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="idCuentaIngresosEp" render={({ field }) => (<FormItem><FormLabel>ID Cuenta Ingresos EP*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={form.control} name="totalApropiado" render={({ field }) => (<FormItem><FormLabel>Total Apropiado</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={form.control} name="totalEjecutado" render={({ field }) => (<FormItem><FormLabel>Total Ejecutado</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="observaciones" render={({ field }) => (<FormItem className="md:col-span-2 lg:col-span-3"><FormLabel>Observaciones</FormLabel><FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Ingresos de Establecimientos Públicos a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allIngresosEstablPublicosFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_INGRESOS_ESTABL_PUBLICOS_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allIngresosEstablPublicosFieldKeys.map(key => (
                      <TableCell key={`cell-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allIngresosEstablPublicosFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Ingresos Est. Públicos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesIngresosEstablPublicosPage;
