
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Papa from "papaparse";

// Esquema Zod para PROGRAMA_SER_PILO_PAGA (11 campos)
const programaSerPiloPagaSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional().nullable(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional().nullable(),
  proConsecutivo: z.string().min(1, "PRO_CONSECUTIVO es requerido."),
  idMunicipioPrograma: z.string().min(1, "ID Municipio Programa es requerido."),
  apoyoAcademicoIesTutor: z.boolean().default(false).optional(),
  apoyoAcademicoIesMonitor: z.boolean().default(false).optional(),
  apoyoAcadTutoriaPersonaliz: z.boolean().default(false).optional(),
  apoyoAcademicoTutoriaGrupal: z.boolean().default(false).optional(),
  apoyoAcademicoPreventivo: z.boolean().default(false).optional(),
  apoyoAcademicoMetodoEstudio: z.boolean().default(false).optional(),
  apoyoAcademicoRemedial: z.boolean().default(false).optional(),
});
type ProgramaSerPiloPagaSnies = z.infer<typeof programaSerPiloPagaSniesSchema> & { id: string };

const SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS: Record<keyof Omit<ProgramaSerPiloPagaSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    proConsecutivo: "PRO_CONSECUTIVO",
    idMunicipioPrograma: "ID_MUNICIPIO_PROGRAMA",
    apoyoAcademicoIesTutor: "APOYO_ACADEMICO_IES_TUTOR",
    apoyoAcademicoIesMonitor: "APOYO_ACADEMICO_IES_MONITOR",
    apoyoAcadTutoriaPersonaliz: "APOYO_ACAD_TUTORIA_PERSONALIZ",
    apoyoAcademicoTutoriaGrupal: "APOYO_ACADEMICO_TUTORIA_GRUPAL",
    apoyoAcademicoPreventivo: "APOYO_ACADEMICO_PREVENTIVO",
    apoyoAcademicoMetodoEstudio: "APOYO_ACADEMICO_METODO_ESTUDIO",
    apoyoAcademicoRemedial: "APOYO_ACADEMICO_REMEDIAL",
};
const allProgramaSerPiloPagaFieldKeys = Object.keys(SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS) as (keyof Omit<ProgramaSerPiloPagaSnies, 'id'>)[];
const definedFieldKeys = allProgramaSerPiloPagaFieldKeys; // All 11 fields are now defined

const SniesProgramasSerPiloPagaPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<ProgramaSerPiloPagaSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof programaSerPiloPagaSniesSchema>>({
    resolver: zodResolver(programaSerPiloPagaSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      proConsecutivo: "",
      idMunicipioPrograma: "",
      apoyoAcademicoIesTutor: false,
      apoyoAcademicoIesMonitor: false,
      apoyoAcadTutoriaPersonaliz: false,
      apoyoAcademicoTutoriaGrupal: false,
      apoyoAcademicoPreventivo: false,
      apoyoAcademicoMetodoEstudio: false,
      apoyoAcademicoRemedial: false,
    },
  });

  function onSubmit(values: z.infer<typeof programaSerPiloPagaSniesSchema>) {
    const newRegistro: ProgramaSerPiloPagaSnies = { id: `progspp-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({
        ...form.getValues(),
        proConsecutivo: "",
        idMunicipioPrograma: "",
        apoyoAcademicoIesTutor: false,
        apoyoAcademicoIesMonitor: false,
        apoyoAcadTutoriaPersonaliz: false,
        apoyoAcademicoTutoriaGrupal: false,
        apoyoAcademicoPreventivo: false,
        apoyoAcademicoMetodoEstudio: false,
        apoyoAcademicoRemedial: false,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = definedFieldKeys.map(key => SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      definedFieldKeys.forEach(key => {
        const value = reg[key];
        if (typeof value === 'boolean') { // Todos los campos de apoyo son booleanos
          exportedRow[SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS[key]] = value ? "S" : "N";
        } else {
          exportedRow[SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "PROGRAMA_SER_PILO_PAGA.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<ProgramaSerPiloPagaSnies, 'id' | 'apoyoAcademicoIesTutor' | 'apoyoAcademicoIesMonitor' | 'apoyoAcadTutoriaPersonaliz' | 'apoyoAcademicoTutoriaGrupal' | 'apoyoAcademicoPreventivo' | 'apoyoAcademicoMetodoEstudio' | 'apoyoAcademicoRemedial'>, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string) => (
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

  const renderCheckboxFormField = (name: "apoyoAcademicoIesTutor" | "apoyoAcademicoIesMonitor" | "apoyoAcadTutoriaPersonaliz" | "apoyoAcademicoTutoriaGrupal" | "apoyoAcademicoPreventivo" | "apoyoAcademicoMetodoEstudio" | "apoyoAcademicoRemedial", label: string) => (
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
        <Link href="/soporte-externo/snies/ser-pilo-paga" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas Ser Pilo Paga
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROGRAMA_SER_PILO_PAGA</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Programas Ser Pilo Paga (11 campos en total).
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
                {renderFormField("proConsecutivo", "PRO_CONSECUTIVO*", "text", true, "Código SNIES del programa.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                {renderFormField("idMunicipioPrograma", "ID Municipio Programa*", "text", true, "Consultar tabla SNIES.")}
                {renderCheckboxFormField("apoyoAcademicoIesTutor", SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS["apoyoAcademicoIesTutor"])}
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Otros Apoyos Académicos (Marcar si aplica S/N)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                {renderCheckboxFormField("apoyoAcademicoIesMonitor", SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS["apoyoAcademicoIesMonitor"])}
                {renderCheckboxFormField("apoyoAcadTutoriaPersonaliz", SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS["apoyoAcadTutoriaPersonaliz"])}
                {renderCheckboxFormField("apoyoAcademicoTutoriaGrupal", SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS["apoyoAcademicoTutoriaGrupal"])}
                {renderCheckboxFormField("apoyoAcademicoPreventivo", SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS["apoyoAcademicoPreventivo"])}
                {renderCheckboxFormField("apoyoAcademicoMetodoEstudio", SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS["apoyoAcademicoMetodoEstudio"])}
                {renderCheckboxFormField("apoyoAcademicoRemedial", SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS["apoyoAcademicoRemedial"])}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Programa a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Programas Ser Pilo Paga a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {definedFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROGRAMA_SER_PILO_PAGA_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {definedFieldKeys.map(key => (
                      <TableCell key={`cell-progspp-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {typeof reg[key] === 'boolean' ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={definedFieldKeys.length + 1} className="text-center text-muted-foreground">No hay programas añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Programa SPP)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesProgramasSerPiloPagaPage;
    
