
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2, CalendarIcon } from "lucide-react";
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

// Esquema Zod para UNIDAD_ORGANIZACIONAL (16 campos)
const unidadOrganizacionalSniesSchema = z.object({
  codigoUnidadOrganizacional: z.string().min(1, "CODIGO_UNIDAD_ORGANIZACIONAL es requerido."),
  idTipoUndOrganizacional: z.string().min(1, "ID_TIPO_UND_ORGANIZACIONAL es requerido."),
  codigoUnidadDependiente: z.string().optional().nullable(),
  nombreUnidad: z.string().min(1, "NOMBRE_UNIDAD es requerido."),
  idPais: z.string().min(1, "ID_PAIS es requerido."),
  idMunicipio: z.string().min(1, "ID_MUNICIPIO es requerido."),
  direccion: z.string().optional().nullable(),
  idCargo: z.string().optional().nullable(),
  idTipoDocumentoDirector: z.string().optional().nullable(),
  numDocumentoDirector: z.string().optional().nullable(),
  fechaCreacionUnidad: z.date({ required_error: "FECHA_CREACION_UND es requerida." }),
  telCodArea: z.string().optional().nullable(),
  telExt: z.string().optional().nullable(),
  telNumero: z.string().optional().nullable(),
  emailUnidad: z.string().email({ message: "Email inválido" }).optional().nullable().or(z.literal('')),
  urlUnidad: z.string().url({ message: "URL inválida" }).optional().nullable().or(z.literal('')),
});

type UnidadOrganizacionalSnies = z.infer<typeof unidadOrganizacionalSniesSchema> & { id: string };

const SNIES_UNIDAD_ORGANIZACIONAL_HEADERS: Record<keyof Omit<UnidadOrganizacionalSnies, 'id'>, string> = {
    codigoUnidadOrganizacional: "CODIGO_UNIDAD_ORGANIZACIONAL",
    idTipoUndOrganizacional: "ID_TIPO_UND_ORGANIZACIONAL",
    codigoUnidadDependiente: "CODIGO_UNIDAD_DEPENDIENTE",
    nombreUnidad: "NOMBRE_UNIDAD",
    idPais: "ID_PAIS",
    idMunicipio: "ID_MUNICIPIO",
    direccion: "DIRECCION",
    idCargo: "ID_CARGO",
    idTipoDocumentoDirector: "ID_TIPO_DOCUMENTO", // Del director
    numDocumentoDirector: "NUM_DOCUMENTO",     // Del director
    fechaCreacionUnidad: "FECHA_CREACION_UND",  // De la unidad
    telCodArea: "TEL_COD_AREA",
    telExt: "TEL_EXT",
    telNumero: "TEL_NUMERO",
    emailUnidad: "EMAIL",
    urlUnidad: "URL",
};
const allUnidadOrganizacionalFieldKeys = Object.keys(SNIES_UNIDAD_ORGANIZACIONAL_HEADERS) as (keyof Omit<UnidadOrganizacionalSnies, 'id'>)[];

const SniesUnidadOrganizacionalPage = () => {
  const [registros, setRegistros] = useState<UnidadOrganizacionalSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof unidadOrganizacionalSniesSchema>>({
    resolver: zodResolver(unidadOrganizacionalSniesSchema),
    defaultValues: {
      codigoUnidadOrganizacional: "",
      idTipoUndOrganizacional: "",
      codigoUnidadDependiente: null,
      nombreUnidad: "",
      idPais: "",
      idMunicipio: "",
      direccion: null,
      idCargo: null,
      idTipoDocumentoDirector: null,
      numDocumentoDirector: null,
      fechaCreacionUnidad: undefined,
      telCodArea: null,
      telExt: null,
      telNumero: null,
      emailUnidad: null,
      urlUnidad: null,
    },
  });

  function onSubmit(values: z.infer<typeof unidadOrganizacionalSniesSchema>) {
    const newRegistro: UnidadOrganizacionalSnies = { id: `unidadorg-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset();
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allUnidadOrganizacionalFieldKeys.map(key => SNIES_UNIDAD_ORGANIZACIONAL_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allUnidadOrganizacionalFieldKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaCreacionUnidad') {
          exportedRow[SNIES_UNIDAD_ORGANIZACIONAL_HEADERS[key]] = formatDateForSnies(value as Date | null);
        } else {
          exportedRow[SNIES_UNIDAD_ORGANIZACIONAL_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "UNIDAD_ORGANIZACIONAL.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<UnidadOrganizacionalSnies, 'id' | 'fechaCreacionUnidad'>, label: string, type: "text" | "number" | "email" | "url" = "text", isRequired?: boolean, description?: string) => (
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
                onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
  
  const renderDateField = (name: "fechaCreacionUnidad", label: string, isRequired?: boolean) => (
    <FormField
      control={form.control}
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
          <CardTitle>Plantilla SNIES: UNIDAD_ORGANIZACIONAL</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Unidad Organizacional para el SNIES (16 campos).
            Los campos marcados con * son obligatorios según el formato SNIES.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* @ts-expect-error pre-existing */}
                {renderFormField("codigoUnidadOrganizacional", "Código Unidad Organizacional*", true)}
                {/* @ts-expect-error pre-existing */}
                {renderFormField("idTipoUndOrganizacional", "ID Tipo Unidad Organizacional*", true, "Consultar tabla SNIES.")}
                {renderFormField("codigoUnidadDependiente", "Código Unidad Dependiente")}
                {/* @ts-expect-error pre-existing */}
                {renderFormField("nombreUnidad", "Nombre Unidad*", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* @ts-expect-error pre-existing */}
                {renderFormField("idPais", "ID País*", true, "Consultar tabla SNIES.")}
                {/* @ts-expect-error pre-existing */}
                {renderFormField("idMunicipio", "ID Municipio*", true, "Consultar tabla SNIES.")}
                {renderFormField("direccion", "Dirección")}
                {/* @ts-expect-error pre-existing */}
                {renderFormField("idCargo", "ID Cargo Director", false, "ID del cargo del director/responsable. Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* @ts-expect-error pre-existing */}
                {renderFormField("idTipoDocumentoDirector", "ID Tipo Documento Director", false, "Del director. Consultar tabla SNIES.")}
                {/* @ts-expect-error pre-existing */}
                {renderFormField("numDocumentoDirector", "Num. Documento Director", false, "Del director.")}
                {renderDateField("fechaCreacionUnidad", "Fecha Creación Unidad*", true)}
                {renderFormField("telCodArea", "Tel. Código Área")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("telExt", "Tel. Extensión")}
                {renderFormField("telNumero", "Tel. Número")}
                {renderFormField("emailUnidad", "Email Unidad", "email")}
                {renderFormField("urlUnidad", "URL Unidad", "url")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Unidad a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Unidades Organizacionales a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allUnidadOrganizacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_UNIDAD_ORGANIZACIONAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allUnidadOrganizacionalFieldKeys.map(key => (
                      <TableCell key={`cell-uo-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {key === 'fechaCreacionUnidad' ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allUnidadOrganizacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay unidades organizacionales añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Unidad Organizacional)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesUnidadOrganizacionalPage;

