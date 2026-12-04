
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, CalendarIcon , Database, Sparkles, Loader2} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { useSearchParams } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Label } from "@/components/ui/label";


// Mock data for programs - replace with actual data fetching
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría" },
  { id: "prog3", nombre: "Curso de Comando", nivel: "Educación Continuada" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar", nivel: "Especialización" },
  { id: "prog6", nombre: "Doctorado en Estudios Estratégicos", nivel: "Doctorado" },
];

// Similar to Cuadro 01 for Pregrado, but adapted for Posgrado (Maestría/Doctorado)
const cnaCuadro01PosgradoSchema = z.object({
  fechaDiligenciamiento: z.date({ required_error: "Fecha de diligenciamiento requerida" }),
  nombreInstitucion: z.string().min(1, "Nombre de la institución requerido"),
  codigoSniesIes: z.string().optional(),
  naturalezaJuridica: z.string().optional(),
  caracterAcademico: z.string().optional(),
  domicilio: z.string().optional(),
  denominacionPrograma: z.string().min(1, "Denominación del programa requerida"),
  nivelFormacion: z.enum(["Maestría", "Doctorado"], { required_error: "Nivel de formación requerido"}),
  codigoSniesActual: z.string().optional(),
  ofertadoRegistroUnico: z.enum(["Si", "No"]).optional(),
  codigoRegistroUnico: z.string().optional(),
  modalidadesOferta: z.string().optional(),
  unidadAcademicaAdscrita: z.string().min(1, "Unidad académica requerida"),
  anoCreacion: z.coerce.number().int().optional(),
  acreditacionRenovacion: z.string().optional(),
  duracionTotalProgramaPeriodos: z.string().optional(),
  resolucionRegistroCalificado: z.string().optional(),
  resolucionRegistroCalificadoFecha: z.date().optional(),
  periodicidadAdmision: z.string().optional(),
  resolucionAcreditacion: z.string().optional(),
  resolucionAcreditacionFecha: z.date().optional(),
  estudiantesAdmitidosPrimerPeriodo: z.coerce.number().int().optional(),
  vigenciaUltimaAcreditacion: z.string().optional(),
  creditosPlanEstudios: z.coerce.number().int().optional(),
  numeroPromociones: z.coerce.number().int().optional(),
  numeroGraduados: z.coerce.number().int().optional(),
  lugarDesarrolloProgramaRC: z.string().optional(),
  fechaCreacionRC: z.date().optional(),
  // Campos específicos de Posgrado (Maestría/Doctorado)
  enfasisPrograma: z.string().optional(), // Ej: Investigación, Profundización
  conveniosDobleTitulacion: z.string().optional(), // Descripción o listado
  lineasInvestigacionAsociadas: z.string().optional(), // Textarea
  gruposInvestigacionAsociados: z.string().optional(), // Textarea
});

const GeneralPosgradoPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);
  const [selectedProgramaNivel, setSelectedProgramaNivel] = useState<string | null>(null);

  const form = useForm<z.infer<typeof cnaCuadro01PosgradoSchema>>({
    resolver: zodResolver(cnaCuadro01PosgradoSchema),
    defaultValues: {
      fechaDiligenciamiento: undefined,
      nombreInstitucion: "Escuela Militar de Cadetes General José María Córdova",
      denominacionPrograma: "",
      nivelFormacion: undefined,
      // ... otros default values ...
    },
  });

  useEffect(() => {
    if (programaId) {
      const programa = programasEducativosMock.find(p => p.id === programaId);
      if (programa) {
        setSelectedProgramaNombre(programa.nombre);
        setSelectedProgramaNivel(programa.nivel);
        form.setValue('denominacionPrograma', programa.nombre);
        if (programa.nivel === "Maestría" || programa.nivel === "Doctorado") {
            form.setValue('nivelFormacion', programa.nivel);
        }
      } else {
        setSelectedProgramaNombre(`Programa ID: ${programaId}`);
        setSelectedProgramaNivel(null);
      }
    } else {
        setSelectedProgramaNombre(null);
        setSelectedProgramaNivel(null);
    }
  }, [programaId, form]);

  const handleGenerateReport = async (values: z.infer<typeof cnaCuadro01PosgradoSchema>) => {
    setIsGenerating(true);
    console.log("Generando Cuadro 01 de Acreditación de Posgrado para CNA");
    console.log("Datos del Cuadro:", { ...values, programaId });

    await new Promise(resolve => setTimeout(resolve, 2000));
    alert(`Cuadro 01 de Posgrado para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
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
        <Link href={`/soporte-externo?view=acreditacion-posgrado&programaId=${programaId || ''}`} passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Cuadros de Acreditación (Posgrado)
          </Button>
        </Link>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>CUADRO No. 01. PROGRAMA: IDENTIFICACIÓN Y TRAYECTORIA (MAESTRÍA Y DOCTORADO)</CardTitle>
          <CardDescription>
            Consejo Nacional de Acreditación - Proceso de Acreditación de Programas Académicos de Posgrado.
            {selectedProgramaNombre && (
              <span className="block mt-1 font-semibold text-primary">
                Programa: {selectedProgramaNombre} ({selectedProgramaNivel})
              </span>
            )}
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
          {!programaId && (
            <p className="text-red-600 font-semibold mb-4">No se ha seleccionado un programa. Por favor, vuelva y seleccione uno.</p>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGenerateReport)} className="space-y-8">
              <FormField
                control={form.control}
                name="fechaDiligenciamiento"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha Diligenciamiento</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn("w-[240px] pl-3 text-left font-normal",!field.value && "text-muted-foreground")}
                            disabled={!programaId}
                          >
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <h2 className="text-lg font-semibold border-b pb-2">INFORMACIÓN DE LA INSTITUCIÓN</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="nombreInstitucion" render={({ field }) => (<FormItem><FormLabel>Nombre de la Institución</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="codigoSniesIes" render={({ field }) => (<FormItem><FormLabel>Código SNIES de la IES</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="naturalezaJuridica" render={({ field }) => (<FormItem><FormLabel>Naturaleza Jurídica</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="caracterAcademico" render={({ field }) => (<FormItem><FormLabel>Carácter Académico</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="domicilio" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>Domicilio</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              </div>
              
              <h2 className="text-lg font-semibold border-b pb-2 mt-8">INFORMACIÓN DEL PROGRAMA</h2>
              <FormField control={form.control} name="denominacionPrograma" render={({ field }) => (<FormItem><FormLabel>Denominación del Programa</FormLabel><FormControl><Input {...field} disabled={!programaId || !!selectedProgramaNombre} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField
                control={form.control}
                name="nivelFormacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nivel de Formación</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!programaId || !!selectedProgramaNivel}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Seleccione el nivel..." /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Maestría">Maestría</SelectItem>
                        <SelectItem value="Doctorado">Doctorado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Otros campos del Cuadro 01 Posgrado como en la imagen */}
              <FormField control={form.control} name="codigoSniesActual" render={({ field }) => (<FormItem><FormLabel>Código SNIES actual</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="modalidadesOferta" render={({ field }) => (<FormItem><FormLabel>Modalidad(es) de oferta</FormLabel><FormControl><Input {...field} placeholder="Presencial, Virtual, etc." disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="unidadAcademicaAdscrita" render={({ field }) => (<FormItem><FormLabel>Unidad Académica Adscrita</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="anoCreacion" render={({ field }) => (<FormItem><FormLabel>Año de creación del programa</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="duracionTotalProgramaPeriodos" render={({ field }) => (<FormItem><FormLabel>Duración total (periodos)</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="creditosPlanEstudios" render={({ field }) => (<FormItem><FormLabel>Créditos del plan de estudios</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
             
              <FormField control={form.control} name="enfasisPrograma" render={({ field }) => (<FormItem><FormLabel>Énfasis del programa (Investigación/Profundización - para Maestrías)</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="conveniosDobleTitulacion" render={({ field }) => (<FormItem><FormLabel>Convenios de doble titulación (Vigentes)</FormLabel><FormControl><Textarea {...field} placeholder="Listar convenios y universidades" disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="lineasInvestigacionAsociadas" render={({ field }) => (<FormItem><FormLabel>Líneas de investigación del programa</FormLabel><FormControl><Textarea {...field} placeholder="Listar líneas" disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="gruposInvestigacionAsociados" render={({ field }) => (<FormItem><FormLabel>Grupos de investigación que soportan el programa</FormLabel><FormControl><Textarea {...field} placeholder="Listar grupos y su clasificación" disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              
              {/* ... (continuar con los campos del RC, Acreditación, etc. como en el Cuadro 01 de Pregrado, ajustando si es necesario) ... */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="resolucionRegistroCalificado" render={({ field }) => (<FormItem><FormLabel>Resolución RC (No.)</FormLabel><FormControl><Input {...field} disabled={!programaId}/></FormControl><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="resolucionRegistroCalificadoFecha" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Fecha Res. RC</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")} disabled={!programaId}>{field.value ? format(field.value, "PPP", {locale:es}) : <span>Seleccionar</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/></PopoverContent></Popover><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="resolucionAcreditacion" render={({ field }) => (<FormItem><FormLabel>Resolución Acreditación (No.)</FormLabel><FormControl><Input {...field} disabled={!programaId}/></FormControl><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="resolucionAcreditacionFecha" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Fecha Res. Acreditación</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")} disabled={!programaId}>{field.value ? format(field.value, "PPP", {locale:es}) : <span>Seleccionar</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/></PopoverContent></Popover><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="vigenciaUltimaAcreditacion" render={({ field }) => (<FormItem><FormLabel>Vigencia última acreditación (años)</FormLabel><FormControl><Input {...field} disabled={!programaId}/></FormControl><FormMessage /></FormItem>)}/>
                <FormField control={form.control} name="numeroGraduados" render={({ field }) => (<FormItem><FormLabel>Nº de graduados</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
              </div>

              <div className="flex justify-end mt-8">
                <Button type="submit" disabled={isGenerating || !programaId}>
                  <Download className="mr-2 h-4 w-4" />
                  {isGenerating ? "Generando..." : "Guardar y Generar Cuadro 01 (Posgrado)"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneralPosgradoPage;

    