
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

// Esquema Zod para CENTRO_INVESTIGACION
const centroInvestigacionSniesSchema = z.object({
  codigoCentro: z.string().min(1, "CODIGO_CENTRO es requerido."),
  nombreCentro: z.string().min(1, "NOMBRE_CENTRO es requerido."),
  idMunicipio: z.string().min(1, "ID_MUNICIPIO es requerido."),
  fechaCreacion: z.date({ required_error: "FECHA_CREACION es requerida." }),
});
type CentroInvestigacionSnies = z.infer<typeof centroInvestigacionSniesSchema> & { id: string };

const SNIES_CENTRO_INVESTIGACION_HEADERS: Record<keyof Omit<CentroInvestigacionSnies, 'id'>, string> = {
    codigoCentro: "CODIGO_CENTRO",
    nombreCentro: "NOMBRE_CENTRO",
    idMunicipio: "ID_MUNICIPIO",
    fechaCreacion: "FECHA_CREACION",
};
const allCentroInvestigacionFieldKeys = Object.keys(SNIES_CENTRO_INVESTIGACION_HEADERS) as (keyof Omit<CentroInvestigacionSnies, 'id'>)[];

// Esquema Zod para CENTRO_GRUPO
const centroGrupoSniesSchema = z.object({
  codigoCentroGrupo: z.string().min(1, "CODIGO_CENTRO es requerido."),
  codigoGrupo: z.string().min(1, "CODIGO_GRUPO es requerido."),
  fechaAdmision: z.date({ required_error: "FECHA_ADMISION es requerida." }),
  fechaRetiro: z.date().optional().nullable(),
});
type CentroGrupoSnies = z.infer<typeof centroGrupoSniesSchema> & { id: string };

const SNIES_CENTRO_GRUPO_HEADERS: Record<keyof Omit<CentroGrupoSnies, 'id'>, string> = {
    codigoCentroGrupo: "CODIGO_CENTRO",
    codigoGrupo: "CODIGO_GRUPO",
    fechaAdmision: "FECHA_ADMISION",
    fechaRetiro: "FECHA_RETIRO",
};
const allCentroGrupoFieldKeys = Object.keys(SNIES_CENTRO_GRUPO_HEADERS) as (keyof Omit<CentroGrupoSnies, 'id'>)[];


const SniesCentrosInvestigacionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registrosCentro, setRegistrosCentro] = useState<CentroInvestigacionSnies[]>([]);
  const [isGeneratingCentro, setIsGeneratingCentro] = useState(false);

  const [registrosCentroGrupo, setRegistrosCentroGrupo] = useState<CentroGrupoSnies[]>([]);
  const [isGeneratingCentroGrupo, setIsGeneratingCentroGrupo] = useState(false);

  const centroForm = useForm<z.infer<typeof centroInvestigacionSniesSchema>>({
    resolver: zodResolver(centroInvestigacionSniesSchema),
    defaultValues: {
      codigoCentro: "",
      nombreCentro: "",
      idMunicipio: "",
      fechaCreacion: undefined,
    },
  });

  const centroGrupoForm = useForm<z.infer<typeof centroGrupoSniesSchema>>({
    resolver: zodResolver(centroGrupoSniesSchema),
    defaultValues: {
      codigoCentroGrupo: "",
      codigoGrupo: "",
      fechaAdmision: undefined,
      fechaRetiro: null,
    },
  });

  function onCentroSubmit(values: z.infer<typeof centroInvestigacionSniesSchema>) {
    const newRegistro: CentroInvestigacionSnies = { id: `centro-${Date.now()}`, ...values };
    setRegistrosCentro((prev) => [...prev, newRegistro]);
    centroForm.reset();
    // Pre-fill codigoCentro in centroGrupoForm if desired
    centroGrupoForm.setValue("codigoCentroGrupo", newRegistro.codigoCentro);
  }

  const removeRegistroCentro = (id: string) => {
    setRegistrosCentro((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  function onCentroGrupoSubmit(values: z.infer<typeof centroGrupoSniesSchema>) {
    const newRegistro: CentroGrupoSnies = { id: `cg-${Date.now()}`, ...values };
    setRegistrosCentroGrupo((prev) => [...prev, newRegistro]);
    centroGrupoForm.reset({
        ...centroGrupoForm.getValues(), // Mantener año y semestre si se desea
        codigoCentroGrupo: values.codigoCentroGrupo, // Mantener el código del centro
        codigoGrupo: "",
        fechaAdmision: undefined,
        fechaRetiro: null,
    });
  }

  const removeRegistroCentroGrupo = (id: string) => {
    setRegistrosCentroGrupo((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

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
        const value = reg[key];
        if (key === 'fechaCreacion' || key === 'fechaAdmision' || key === 'fechaRetiro') {
          exportedRow[fieldMap[key]] = formatDateForSnies(value as Date | null);
        } else if (value === null || value === undefined) {
            exportedRow[fieldMap[key]] = ""; 
        } else {
            exportedRow[fieldMap[key]] = String(value);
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
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGeneratingState(false);
  };
  
  const renderFormField = (formInstance: any, name: string, label: string, type: "text" | "number" = "text", isRequired?: boolean, description?: string) => (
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
  
  const renderDateField = (formInstance: any, name: string, label: string, isRequired?: boolean) => (
    <FormField
      control={formInstance.control}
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
              <Calendar
                mode="single"
                selected={field.value}
                onSelect={field.onChange}
                initialFocus
                locale={es}
              />
            </PopoverContent>
          </Popover>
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
          datosExistentes: registrosCentro,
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
          datosExistentes: registrosCentro,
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
          <CardTitle>Plantilla SNIES: CENTRO_INVESTIGACION</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Centros de Investigación para el SNIES.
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
          <Form {...centroForm}>
            <form onSubmit={centroForm.handleSubmit(onCentroSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(centroForm, "codigoCentro", "Código Centro*", "text", true)}
                {renderFormField(centroForm, "nombreCentro", "Nombre Centro*", "text", true)}
                {renderFormField(centroForm, "idMunicipio", "ID Municipio*", "text", true, "Consultar tabla SNIES.")}
                {renderDateField(centroForm, "fechaCreacion", "Fecha Creación*", true)}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Centro a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Centros de Investigación a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allCentroInvestigacionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_CENTRO_INVESTIGACION_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosCentro.map((reg) => (
                  <TableRow key={reg.id}>
                    {allCentroInvestigacionFieldKeys.map(key => (
                      <TableCell key={`cell-centro-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {key === 'fechaCreacion' ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroCentro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosCentro.length === 0 && (<TableRow><TableCell colSpan={allCentroInvestigacionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay centros de investigación añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosCentro, SNIES_CENTRO_INVESTIGACION_HEADERS, allCentroInvestigacionFieldKeys, "CENTRO_INVESTIGACION.csv", setIsGeneratingCentro)} disabled={isGeneratingCentro || registrosCentro.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingCentro ? "Generando..." : "Generar CSV (Centros Investigación)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para CENTRO_GRUPO */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: CENTRO_GRUPO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de vinculación de Grupos a Centros de Investigación.
            El "Código Centro" debe coincidir con un centro registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...centroGrupoForm}>
            <form onSubmit={centroGrupoForm.handleSubmit(onCentroGrupoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(centroGrupoForm, "codigoCentroGrupo", "Código Centro*", "text", true)}
                {renderFormField(centroGrupoForm, "codigoGrupo", "Código Grupo*", "text", true)}
                {renderDateField(centroGrupoForm, "fechaAdmision", "Fecha Admisión*", true)}
                {renderDateField(centroGrupoForm, "fechaRetiro", "Fecha Retiro")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Vinculación Centro-Grupo
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Vinculaciones Centro-Grupo a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allCentroGrupoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_CENTRO_GRUPO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosCentroGrupo.map((reg) => (
                  <TableRow key={reg.id}>
                    {allCentroGrupoFieldKeys.map(key => (
                      <TableCell key={`cell-cg-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaAdmision' || key === 'fechaRetiro') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroCentroGrupo(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosCentroGrupo.length === 0 && (<TableRow><TableCell colSpan={allCentroGrupoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay vinculaciones Centro-Grupo añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosCentroGrupo, SNIES_CENTRO_GRUPO_HEADERS, allCentroGrupoFieldKeys, "CENTRO_GRUPO.csv", setIsGeneratingCentroGrupo)} disabled={isGeneratingCentroGrupo || registrosCentroGrupo.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingCentroGrupo ? "Generando..." : "Generar CSV (Centro-Grupo)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesCentrosInvestigacionPage;
    