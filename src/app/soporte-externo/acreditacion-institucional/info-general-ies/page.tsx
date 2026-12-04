
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, CalendarIcon , Database, Sparkles, Loader2} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Label } from "@/components/ui/label"; // Added import for Label

const cnaCuadro01InstitucionalSchema = z.object({
  fechaDiligenciamiento: z.date({ required_error: "Fecha de diligenciamiento requerida" }),
  nombreInstitucion: z.string().min(1, "Nombre de la institución requerido"),
  codigoSniesIes: z.string().optional(),
  caracterAcademico: z.string().optional(),
  fechaAprobacionCaracter: z.date().optional(),
  ciudadDomicilioPrincipal: z.string().optional(),
  anoCreacionInstitucion: z.coerce.number().int().optional(),
  tramiteAcreditacion: z.enum(["A", "R"]).optional(),
  nroEstudiantes: z.coerce.number().int().optional(),
  nroGraduados: z.coerce.number().int().optional(),
  nroProfesores: z.coerce.number().int().optional(),
  fechaResolucionUltimaAcreditacion: z.date().optional(),
  nroResolucionAcreditacion: z.string().optional(),
  vigenciaUltimaAcreditacion: z.string().optional(),
  lugaresDesarrolloTotales: z.string().optional(),
  nroSeccionales: z.coerce.number().int().optional(),
  nroProgramasActivos: z.coerce.number().int().optional(),
  fechaUltimoReporteSnies: z.date().optional(),
  tipoAcreditacionLugarDesarrollo: z.boolean().optional(),
  tipoAcreditacionMulticampus: z.boolean().optional(),
  especifiqueLugarDesarrollo: z.string().optional(),
});

type CnaCuadro01InstitucionalData = z.infer<typeof cnaCuadro01InstitucionalSchema>;

const InfoGeneralIESPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<CnaCuadro01InstitucionalData>({
    resolver: zodResolver(cnaCuadro01InstitucionalSchema),
    defaultValues: {
      nombreInstitucion: "Escuela Militar de Cadetes General José María Córdova", // Example
      // Initialize other fields as needed
      fechaDiligenciamiento: undefined,
      codigoSniesIes: "",
      caracterAcademico: "",
      fechaAprobacionCaracter: undefined,
      ciudadDomicilioPrincipal: "",
      anoCreacionInstitucion: undefined,
      tramiteAcreditacion: undefined,
      nroEstudiantes: undefined,
      nroGraduados: undefined,
      nroProfesores: undefined,
      fechaResolucionUltimaAcreditacion: undefined,
      nroResolucionAcreditacion: "",
      vigenciaUltimaAcreditacion: "",
      lugaresDesarrolloTotales: "",
      nroSeccionales: undefined,
      nroProgramasActivos: undefined,
      fechaUltimoReporteSnies: undefined,
      tipoAcreditacionLugarDesarrollo: false,
      tipoAcreditacionMulticampus: false,
      especifiqueLugarDesarrollo: "",
    },
  });

  const handleGenerateReport = async (values: CnaCuadro01InstitucionalData) => {
    setIsGenerating(true);
    console.log("Generando Cuadro No. 01 para Acreditación Institucional CNA");
    console.log("Datos del Cuadro:", values);

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert("Cuadro No. 01 de Acreditación Institucional generado (simulado).");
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
          datosExistentes: isGenerating,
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
          datosExistentes: isGenerating,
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
        <Link href="/soporte-externo?view=acreditacion-institucional" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Acreditación Institucional
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="text-center">
          <img data-ai-hint="logo army" src="https://placehold.co/150x70.png" alt="CNA Logo" className="mx-auto mb-2 h-14 object-contain" />
          <CardTitle className="text-lg font-semibold">CONSEJO NACIONAL DE ACREDITACIÓN</CardTitle>
          <CardDescription>
            PROCESO DE ACREDITACIÓN INSTITUCIONAL
            <br />
            CUADRO No. 01. IDENTIFICACIÓN Y TRAYECTORIA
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
            <form onSubmit={form.handleSubmit(handleGenerateReport)} className="space-y-6">
              <FormField
                control={form.control}
                name="fechaDiligenciamiento"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>FECHA DILIGENCIAMIENTO:</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn("w-[280px] justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <h3 className="text-md font-semibold mt-6 border-t pt-4">INFORMACIÓN DE LA INSTITUCIÓN</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <FormField control={form.control} name="nombreInstitucion" render={({ field }) => (<FormItem><FormLabel>Nombre de Institución:</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="codigoSniesIes" render={({ field }) => (<FormItem><FormLabel>Código SNIES institución (precise códigos SNIES de seccionales también si es el caso):</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="caracterAcademico" render={({ field }) => (<FormItem><FormLabel>Carácter Académico:</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="fechaAprobacionCaracter" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Fecha de aprobación carácter académico:</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="ciudadDomicilioPrincipal" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>Ciudad- Domicilio principal:</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>

              <div className="bg-secondary p-3 rounded-md my-4">
                <p className="text-xs text-muted-foreground">
                  Nota: La información que se diligencie en estos cuadros maestros debe corresponder a los últimos 5 años para programas o instituciones que se presentan por primera vez o que vienen a renovación acreditados por 4 años o deberá corresponder a 6, 8 o 10 años según la acreditación previa.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 border-t pt-4">
                <FormField control={form.control} name="anoCreacionInstitucion" render={({ field }) => (<FormItem><FormLabel>Año de Creación de la institución:</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField
                  control={form.control}
                  name="tramiteAcreditacion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trámite de Acreditación o Renovación de la acreditación (Poner una X):</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex items-center space-x-4">
                          <FormItem className="flex items-center space-x-2"><RadioGroupItem value="A" id="tramite-a" /><Label htmlFor="tramite-a">A:</Label></FormItem>
                          <FormItem className="flex items-center space-x-2"><RadioGroupItem value="R" id="tramite-r" /><Label htmlFor="tramite-r">R:</Label></FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="nroEstudiantes" render={({ field }) => (<FormItem><FormLabel>Nº de Estudiantes:</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="nroGraduados" render={({ field }) => (<FormItem><FormLabel>Nº de Graduados:</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="nroProfesores" render={({ field }) => (<FormItem><FormLabel>Nº de Profesores:</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="fechaResolucionUltimaAcreditacion" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Fecha de la Resolución de la última acreditación:</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="nroResolucionAcreditacion" render={({ field }) => (<FormItem><FormLabel>Número de Resolución de Acreditación:</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="vigenciaUltimaAcreditacion" render={({ field }) => (<FormItem><FormLabel>Vigencia de la última acreditación:</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="lugaresDesarrolloTotales" render={({ field }) => (<FormItem><FormLabel>Lugares de desarrollo totales (Enumerarlos y mencionarlos):</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="nroSeccionales" render={({ field }) => (<FormItem><FormLabel>Nº de Seccionales:</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="nroProgramasActivos" render={({ field }) => (<FormItem><FormLabel>Nº de Programas activos:</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="fechaUltimoReporteSnies" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Fecha de último reporte de datos a SNIES:</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                
                <FormItem className="md:col-span-2">
                  <FormLabel>Tipo de acreditación (Poner una X):</FormLabel>
                  <div className="flex items-center space-x-6 mt-2">
                    <FormField
                      control={form.control}
                      name="tipoAcreditacionLugarDesarrollo"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-2">
                          <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} id="tipo-lugar" /></FormControl>
                          <Label htmlFor="tipo-lugar" className="font-normal">Por lugar de desarrollo</Label>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="tipoAcreditacionMulticampus"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-2">
                          <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} id="tipo-multicampus" /></FormControl>
                          <Label htmlFor="tipo-multicampus" className="font-normal">Multicampus</Label>
                        </FormItem>
                      )}
                    />
                  </div>
                </FormItem>

                <FormField
                  control={form.control}
                  name="especifiqueLugarDesarrollo"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Si por lugar de desarrollo especifique el lugar o lugares de desarrollo que presenta:</FormLabel>
                      <FormControl><Textarea {...field} rows={3} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end mt-8">
                <Button type="submit" disabled={isGenerating}>
                  <Download className="mr-2 h-4 w-4" />
                  {isGenerating ? "Generando..." : "Generar Cuadro (Simulado)"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default InfoGeneralIESPage;

