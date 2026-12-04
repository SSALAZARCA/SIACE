
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2, CalendarIcon , Database, Sparkles, Loader2} from "lucide-react";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

// Esquema Zod para ADMITIDO (11 campos)
const admitidoSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  idTipoDocumento: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumento: z.string().min(1, "Número de Documento es requerido."),
  proConsecutivo: z.string().min(1, "PRO_CONSECUTIVO es requerido."),
  idMunicipioResidencia: z.string().min(1, "ID Municipio Residencia es requerido."),
  telefonoContacto: z.string().optional().nullable(),
  emailPersonal: z.string().email({ message: "Email inválido" }).optional().nullable().or(z.literal('')),
  fechaNacimiento: z.date({ required_error: "Fecha de Nacimiento es requerida." }),
  idEstrato: z.string().min(1, "ID Estrato es requerido."),
  idBeneficiarioLeyVeteranos: z.boolean().default(false).optional(),
});
type AdmitidoSnies = z.infer<typeof admitidoSniesSchema> & { id: string };

const SNIES_ADMITIDO_HEADERS: Record<keyof Omit<AdmitidoSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumento: "ID_TIPO_DOCUMENTO",
    numDocumento: "NUM_DOCUMENTO",
    proConsecutivo: "PRO_CONSECUTIVO",
    idMunicipioResidencia: "ID_MUNICIPIO_RESIDENCIA",
    telefonoContacto: "TELEFONO_CONTACTO",
    emailPersonal: "EMAIL_PERSONAL",
    fechaNacimiento: "FECHA_NACIMIENTO",
    idEstrato: "ID_ESTRATO",
    idBeneficiarioLeyVeteranos: "ID_BENEFICIARIO_LEY_VETERANOS",
};
const allAdmitidoFieldKeys = Object.keys(SNIES_ADMITIDO_HEADERS) as (keyof Omit<AdmitidoSnies, 'id'>)[];


const SniesAdmitidosPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<AdmitidoSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof admitidoSniesSchema>>({
    resolver: zodResolver(admitidoSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumento: "",
      numDocumento: "",
      proConsecutivo: "",
      idMunicipioResidencia: "",
      telefonoContacto: null,
      emailPersonal: null,
      fechaNacimiento: undefined,
      idEstrato: "",
      idBeneficiarioLeyVeteranos: false,
    },
  });

  function onSubmit(values: z.infer<typeof admitidoSniesSchema>) {
    const newRegistro: AdmitidoSnies = { id: `admitido-${Date.now()}`, ...values };
    setRegistros((prev) => [newRegistro, ...prev]);
    form.reset({
        ...form.getValues(), // Mantiene año y semestre si se desea
        idTipoDocumento: "",
        numDocumento: "",
        proConsecutivo: "",
        idMunicipioResidencia: "",
        telefonoContacto: null,
        emailPersonal: null,
        fechaNacimiento: undefined,
        idEstrato: "",
        idBeneficiarioLeyVeteranos: false,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allAdmitidoFieldKeys.map(key => SNIES_ADMITIDO_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allAdmitidoFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaNacimiento') {
          exportedRow[SNIES_ADMITIDO_HEADERS[key]] = formatDateForSnies(value as Date | null);
        } else if (key === 'idBeneficiarioLeyVeteranos') {
            exportedRow[SNIES_ADMITIDO_HEADERS[key]] = value ? "S" : "N";
        }
         else {
          exportedRow[SNIES_ADMITIDO_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "ADMITIDO.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<AdmitidoSnies, 'id' | 'fechaNacimiento' | 'idBeneficiarioLeyVeteranos'>, label: string, type: "number" | "text" | "email" = "text", isRequired?: boolean, description?: string) => (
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
        <Link href="/soporte-externo/snies/poblacion-estudiantil" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Población Estudiantil (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: ADMITIDO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Admitidos para el SNIES (11 campos).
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("ano", "Año*", "number", true)}
                {renderFormField("semestre", "Semestre*", "number", true)}
                {renderFormField("idTipoDocumento", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("numDocumento", "Número de Documento*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("proConsecutivo", "PRO_CONSECUTIVO*", "text", true, "Código SNIES del programa.")}
                {renderFormField("idMunicipioResidencia", "ID Municipio Residencia*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("telefonoContacto", "Teléfono Contacto", "text", false)}
                {renderFormField("emailPersonal", "Email Personal", "email", false)}
              </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField
                    control={form.control}
                    name="fechaNacimiento"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Fecha Nacimiento*</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} captionLayout="dropdown-buttons" fromYear={1900} toYear={new Date().getFullYear()}/>
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                {renderFormField("idEstrato", "ID Estrato*", "text", true, "Consultar tabla SNIES.")}
                <FormField
                  control={form.control}
                  name="idBeneficiarioLeyVeteranos"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 justify-start mt-auto h-[72px]">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Beneficiario Ley Veteranos?</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Admitido a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Admitidos a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allAdmitidoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_ADMITIDO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allAdmitidoFieldKeys.map(key => (
                      <TableCell key={`cell-admitido-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {key === 'fechaNacimiento' ? formatDateForSnies(reg[key] as Date | null) : (key === 'idBeneficiarioLeyVeteranos') ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allAdmitidoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay admitidos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Admitido)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesAdmitidosPage;

