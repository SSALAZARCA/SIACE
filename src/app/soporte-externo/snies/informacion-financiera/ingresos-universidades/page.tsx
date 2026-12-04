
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

const ingresosUniversidadesSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido"),
  idCuentaIngresosUniv: z.string().min(1, "ID Cuenta Ingresos UNIV es requerido."),
  totalApropiado: z.coerce.number().min(0, "Debe ser >= 0").optional().nullable(),
  totalEjecutado: z.coerce.number().min(0, "Debe ser >= 0").optional().nullable(),
  observaciones: z.string().optional().nullable(),
});
type IngresosUniversidadesSnies = z.infer<typeof ingresosUniversidadesSniesSchema> & { id: string };

const SNIES_INGRESOS_UNIVERSIDADES_HEADERS: Record<keyof Omit<IngresosUniversidadesSnies, 'id'>, string> = {
    ano: "AÑO",
    idCuentaIngresosUniv: "ID_CUENTA_INGRESOS_UNIV",
    totalApropiado: "TOTAL_APROPIADO",
    totalEjecutado: "TOTAL_EJECUTADO",
    observaciones: "OBSERVACIONES",
};
const allIngresosUniversidadesFieldKeys = Object.keys(SNIES_INGRESOS_UNIVERSIDADES_HEADERS) as (keyof Omit<IngresosUniversidadesSnies, 'id'>)[];

const SniesIngresosUniversidadesPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<IngresosUniversidadesSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof ingresosUniversidadesSniesSchema>>({
    resolver: zodResolver(ingresosUniversidadesSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      idCuentaIngresosUniv: "",
      totalApropiado: null,
      totalEjecutado: null,
      observaciones: null,
    },
  });

  function onSubmit(values: z.infer<typeof ingresosUniversidadesSniesSchema>) {
    const newRegistro: IngresosUniversidadesSnies = { id: `inguniv-${Date.now()}`, ...values };
    setRegistros((prev) => [newRegistro, ...prev].sort((a, b) => b.ano - a.ano));
    form.reset({ ano: form.getValues("ano") }); 
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allIngresosUniversidadesFieldKeys.map(key => SNIES_INGRESOS_UNIVERSIDADES_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allIngresosUniversidadesFieldKeys.forEach(key => {
        const value = reg[key];
        if (value === null || value === undefined) {
            exportedRow[SNIES_INGRESOS_UNIVERSIDADES_HEADERS[key]] = ""; 
        } else {
            exportedRow[SNIES_INGRESOS_UNIVERSIDADES_HEADERS[key]] = String(value);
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
    link.setAttribute("download", "INGRESOS_UNIVERSIDADES.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<IngresosUniversidadesSnies, 'id'>, label: string, type: "number" | "text" = "number", isRequired?: boolean, isTextArea?: boolean) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
             {isTextArea ? (
                <Textarea {...field} value={field.value ?? ""} />
             ) : (
                <Input 
                    type={type}
                    placeholder={type === "number" ? "0" : ""}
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
             )}
          </FormControl>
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
        <Link href="/soporte-externo/snies/informacion-financiera" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Información Financiera (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: INGRESOS_UNIVERSIDADES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Ingresos para Universidades del SNIES.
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField("ano", "Año*", "number", true)}
                {renderFormField("idCuentaIngresosUniv", "ID Cuenta Ingresos UNIV*", "text", true)}
                {renderFormField("totalApropiado", "Total Apropiado")}
                {renderFormField("totalEjecutado", "Total Ejecutado")}
              </div>
              <div className="grid grid-cols-1">
                {renderFormField("observaciones", "Observaciones", "text", false, true)}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Ingresos de Universidades a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allIngresosUniversidadesFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_INGRESOS_UNIVERSIDADES_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allIngresosUniversidadesFieldKeys.map(key => (
                      <TableCell key={`cell-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allIngresosUniversidadesFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Ingresos Universidades)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesIngresosUniversidadesPage;
