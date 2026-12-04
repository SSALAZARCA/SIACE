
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

// Esquema Zod para INVERSIONES_OTROS (Universidades)
const inversionesOtrosUniversidadesSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido"),
  idCuentaInversionesOtrosUniv: z.string().min(1, "ID Cuenta Inversiones/Otros UNIV es requerido."),
  vlrRecursosPropiosApropiado: z.coerce.number().min(0).optional().nullable(),
  vlrRecursosPropiosEjecutado: z.coerce.number().min(0).optional().nullable(),
  vlrTransfLey30Apropiado: z.coerce.number().min(0).optional().nullable(),
  vlrTransfLey30Ejecutado: z.coerce.number().min(0).optional().nullable(),
  vlrTransfLey1374Apropiado: z.coerce.number().min(0).optional().nullable(),
  vlrTransfLey1374Ejecutado: z.coerce.number().min(0).optional().nullable(),
  vlrAportEstampillasApropiado: z.coerce.number().min(0).optional().nullable(),
  vlrAportEstampillasEjecutado: z.coerce.number().min(0).optional().nullable(),
  vlrTransferenciasCreeApropiado: z.coerce.number().min(0).optional().nullable(),
  vlrTransferenciasCreeEjecutado: z.coerce.number().min(0).optional().nullable(),
  vlrOtrasTransfAportesApropiado: z.coerce.number().min(0).optional().nullable(),
  vlrOtrasTransfAportesEjecutado: z.coerce.number().min(0).optional().nullable(),
  vlrRecursosCapitalApropiados: z.coerce.number().min(0).optional().nullable(),
  vlrRecursosCapitalEjecutados: z.coerce.number().min(0).optional().nullable(),
  vlrAdicionesTraslados: z.coerce.number().optional().nullable(),
  observaciones: z.string().optional().nullable(),
});
type InversionesOtrosUniversidadesSnies = z.infer<typeof inversionesOtrosUniversidadesSniesSchema> & { id: string };

const SNIES_INVERSIONES_OTROS_UNIVERSIDADES_HEADERS: Record<keyof Omit<InversionesOtrosUniversidadesSnies, 'id'>, string> = {
    ano: "AÑO",
    idCuentaInversionesOtrosUniv: "ID_CUENTA_INVERSIONES_OTROS_UNIV", // Específico para universidades
    vlrRecursosPropiosApropiado: "RECURSOS_PROPIOS_APROPIADO",
    vlrRecursosPropiosEjecutado: "RECURSOS_PROPIOS_EJECUTADO",
    vlrTransfLey30Apropiado: "TRANSF_LEY_30_1992_APROPIADO",
    vlrTransfLey30Ejecutado: "TRANSF_LEY_30_1992_EJECUTADO",
    vlrTransfLey1374Apropiado: "TRANSF_LEY_1374_APROPIADO",
    vlrTransfLey1374Ejecutado: "TRANSF_LEY_1374_EJECUTADO",
    vlrAportEstampillasApropiado: "APORT_ESTAMPILLAS_APROPIADO",
    vlrAportEstampillasEjecutado: "APORT_ESTAMPILLAS_EJECUTADO",
    vlrTransferenciasCreeApropiado: "TRANSFERENCIAS_CREE_APROPIADO",
    vlrTransferenciasCreeEjecutado: "TRANSFERENCIAS_CREE_EJECUTADO",
    vlrOtrasTransfAportesApropiado: "OTRAS_TRANSF_APORTES_APROPIADO",
    vlrOtrasTransfAportesEjecutado: "OTRAS_TRANSF_APORTES_EJECUTADO",
    vlrRecursosCapitalApropiados: "RECURSOS_CAPITAL_APROPIADOS",
    vlrRecursosCapitalEjecutados: "RECURSOS_CAPITAL_EJECUTADOS",
    vlrAdicionesTraslados: "ADICIONES_O_TRASLADOS",
    observaciones: "OBSERVACIONES",
};
const allInversionesOtrosUniversidadesFieldKeys = Object.keys(SNIES_INVERSIONES_OTROS_UNIVERSIDADES_HEADERS) as (keyof Omit<InversionesOtrosUniversidadesSnies, 'id'>)[];

const SniesInversionesOtrosUniversidadesPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<InversionesOtrosUniversidadesSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof inversionesOtrosUniversidadesSniesSchema>>({
    resolver: zodResolver(inversionesOtrosUniversidadesSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      idCuentaInversionesOtrosUniv: "",
      vlrRecursosPropiosApropiado: null,
      vlrRecursosPropiosEjecutado: null,
      vlrTransfLey30Apropiado: null,
      vlrTransfLey30Ejecutado: null,
      vlrTransfLey1374Apropiado: null,
      vlrTransfLey1374Ejecutado: null,
      vlrAportEstampillasApropiado: null,
      vlrAportEstampillasEjecutado: null,
      vlrTransferenciasCreeApropiado: null,
      vlrTransferenciasCreeEjecutado: null,
      vlrOtrasTransfAportesApropiado: null,
      vlrOtrasTransfAportesEjecutado: null,
      vlrRecursosCapitalApropiados: null,
      vlrRecursosCapitalEjecutados: null,
      vlrAdicionesTraslados: null,
      observaciones: null,
    },
  });

  function onSubmit(values: z.infer<typeof inversionesOtrosUniversidadesSniesSchema>) {
    const newRegistro: InversionesOtrosUniversidadesSnies = { id: `invotro-univ-${Date.now()}`, ...values };
    setRegistros((prev) => [newRegistro, ...prev].sort((a, b) => b.ano - a.ano));
    form.reset({
      ...form.getValues(), 
      idCuentaInversionesOtrosUniv: "",
      vlrRecursosPropiosApropiado: null,
      vlrRecursosPropiosEjecutado: null,
      vlrTransfLey30Apropiado: null,
      vlrTransfLey30Ejecutado: null,
      vlrTransfLey1374Apropiado: null,
      vlrTransfLey1374Ejecutado: null,
      vlrAportEstampillasApropiado: null,
      vlrAportEstampillasEjecutado: null,
      vlrTransferenciasCreeApropiado: null,
      vlrTransferenciasCreeEjecutado: null,
      vlrOtrasTransfAportesApropiado: null,
      vlrOtrasTransfAportesEjecutado: null,
      vlrRecursosCapitalApropiados: null,
      vlrRecursosCapitalEjecutados: null,
      vlrAdicionesTraslados: null,
      observaciones: null,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allInversionesOtrosUniversidadesFieldKeys.map(key => SNIES_INVERSIONES_OTROS_UNIVERSIDADES_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allInversionesOtrosUniversidadesFieldKeys.forEach(key => {
        const value = reg[key];
        if (value === null || value === undefined) {
            exportedRow[SNIES_INVERSIONES_OTROS_UNIVERSIDADES_HEADERS[key]] = ""; 
        } else {
            exportedRow[SNIES_INVERSIONES_OTROS_UNIVERSIDADES_HEADERS[key]] = String(value);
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
    link.setAttribute("download", "INVERSIONES_OTROS_UNIVERSIDADES.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<InversionesOtrosUniversidadesSnies, 'id'>, label: string, type: "number" | "text" = "number", isRequired?: boolean, isTextArea?: boolean) => (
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
          <CardTitle>Plantilla SNIES: INVERSIONES Y OTROS (Universidades)</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Inversiones y Otros para Universidades del SNIES.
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("ano", "Año*", "number", true)}
                {renderFormField("idCuentaInversionesOtrosUniv", "ID Cuenta Inversiones/Otros UNIV*", "text", true)}
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Valores</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("vlrRecursosPropiosApropiado", "Rec. Propios Apropiado")}
                {renderFormField("vlrRecursosPropiosEjecutado", "Rec. Propios Ejecutado")}
                {renderFormField("vlrTransfLey30Apropiado", "Transf. Ley 30 Aprop.")}
                {renderFormField("vlrTransfLey30Ejecutado", "Transf. Ley 30 Ejec.")}
                {renderFormField("vlrTransfLey1374Apropiado", "Transf. Ley 1374 Aprop.")}
                {renderFormField("vlrTransfLey1374Ejecutado", "Transf. Ley 1374 Ejec.")}
                {renderFormField("vlrAportEstampillasApropiado", "Aport. Estampillas Aprop.")}
                {renderFormField("vlrAportEstampillasEjecutado", "Aport. Estampillas Ejec.")}
                {renderFormField("vlrTransferenciasCreeApropiado", "Transf. CREE Aprop.")}
                {renderFormField("vlrTransferenciasCreeEjecutado", "Transf. CREE Ejec.")}
                {renderFormField("vlrOtrasTransfAportesApropiado", "Otras Transf./Aportes Aprop.")}
                {renderFormField("vlrOtrasTransfAportesEjecutado", "Otras Transf./Aportes Ejec.")}
                {renderFormField("vlrRecursosCapitalApropiados", "Rec. Capital Aprop.")}
                {renderFormField("vlrRecursosCapitalEjecutados", "Rec. Capital Ejec.")}
                {renderFormField("vlrAdicionesTraslados", "Adiciones o Traslados")}
              </div>
              {renderFormField("observaciones", "Observaciones", "text", false, true)}
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Registros de Inversiones y Otros (Universidades) a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {allInversionesOtrosUniversidadesFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_INVERSIONES_OTROS_UNIVERSIDADES_HEADERS[key]}</TableHead>)}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allInversionesOtrosUniversidadesFieldKeys.map(key => (
                      <TableCell key={`cell-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allInversionesOtrosUniversidadesFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Inversiones Otros Univ.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesInversionesOtrosUniversidadesPage;
