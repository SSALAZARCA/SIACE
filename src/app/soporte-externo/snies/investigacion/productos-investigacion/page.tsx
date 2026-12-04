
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

const productoInvestigacionSniesSchema = z.object({
  codigoProducto: z.string().min(1, "CODIGO_PRODUCTO es requerido."),
  nombreProducto: z.string().min(1, "NOMBRE_PRODUCTO es requerido."),
  anoProducto: z.coerce.number().int().min(1900, "Año inválido").max(2099, "Año inválido"),
  mesProducto: z.coerce.number().int().min(1, "Mes inválido").max(12, "Mes inválido"),
  idCineCampoDetallado: z.string().min(1, "ID_CINE_CAMPO_DETALLADO es requerido."),
  idTipoProducto: z.string().min(1, "ID_TIPO_PRODUCTO es requerido."),
});
type ProductoInvestigacionSnies = z.infer<typeof productoInvestigacionSniesSchema> & { id: string };

const SNIES_PRODUCTOS_HEADERS: Record<keyof Omit<ProductoInvestigacionSnies, 'id'>, string> = {
    codigoProducto: "CODIGO_PRODUCTO",
    nombreProducto: "NOMBRE_PRODUCTO",
    anoProducto: "AÑO_PRODUCTO",
    mesProducto: "MES_PRODUCTO",
    idCineCampoDetallado: "ID_CINE_CAMPO_DETALLADO",
    idTipoProducto: "ID_TIPO_PRODUCTO",
};
const allProductoInvestigacionFieldKeys = Object.keys(SNIES_PRODUCTOS_HEADERS) as (keyof Omit<ProductoInvestigacionSnies, 'id'>)[];


const SniesProductosInvestigacionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<ProductoInvestigacionSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof productoInvestigacionSniesSchema>>({
    resolver: zodResolver(productoInvestigacionSniesSchema),
    defaultValues: {
      codigoProducto: "",
      nombreProducto: "",
      anoProducto: new Date().getFullYear(),
      mesProducto: new Date().getMonth() + 1,
      idCineCampoDetallado: "",
      idTipoProducto: "",
    },
  });

  function onSubmit(values: z.infer<typeof productoInvestigacionSniesSchema>) {
    const newRegistro: ProductoInvestigacionSnies = { id: `prod-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset();
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allProductoInvestigacionFieldKeys.map(key => SNIES_PRODUCTOS_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allProductoInvestigacionFieldKeys.forEach(key => {
        const value = reg[key];
        exportedRow[SNIES_PRODUCTOS_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "PRODUCTOS.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<ProductoInvestigacionSnies, 'id'>, label: string, type: "text" | "number" = "text", isRequired?: boolean, description?: string) => (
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
                      field.onChange(val === '' ? undefined : Number(val));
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
        <Link href="/soporte-externo/snies/investigacion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Investigación (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PRODUCTOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Productos de Investigación para el SNIES.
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
                {renderFormField("codigoProducto", "Código Producto*", "text", true)}
                {renderFormField("nombreProducto", "Nombre Producto*", "text", true)}
                {renderFormField("anoProducto", "Año Producto*", "number", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField("mesProducto", "Mes Producto*", "number", true)}
                {renderFormField("idCineCampoDetallado", "ID CINE Campo Detallado*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField("idTipoProducto", "ID Tipo Producto*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Producto a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Productos de Investigación a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProductoInvestigacionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_PRODUCTOS_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProductoInvestigacionFieldKeys.map(key => (
                      <TableCell key={`cell-prod-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allProductoInvestigacionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay productos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Productos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesProductosInvestigacionPage;
