"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, ArrowLeft , Database, Sparkles, Loader2} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react"; // Added useEffect
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import Link from "next/link";
import { useSearchParams } from 'next/navigation'; // Import useSearchParams

// Mock data for programs - replace with actual data fetching if needed for display
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
  { id: "prog3", nombre: "Curso de Comando" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar" },
];

const cnaCuadro01Schema = z.object({
  fechaDiligenciamiento: z.date({ required_error: "Fecha de diligenciamiento requerida" }),
  nombreInstitucion: z.string().min(1, "Nombre de la institución requerido"),
  codigoSniesIes: z.string().optional(),
  naturalezaJuridica: z.string().optional(),
  caracterAcademico: z.string().optional(),
  domicilio: z.string().optional(),
  denominacionPrograma: z.string().min(1, "Denominación del programa requerida"),
  codigoSniesActual: z.string().optional(),
  codigoSniesAnterior: z.string().optional(), 
  ofertadoRegistroUnico: z.enum(["Si", "No"]).optional(),
  codigoRegistroUnico: z.string().optional(),
  modalidadesOferta: z.string().optional(), 
  ofertadoCicloPropedutico: z.enum(["Si", "No"]).optional(),
  codigosProgramasCiclo: z.string().optional(),
  unidadAcademicaAdscrita: z.string().min(1, "Unidad académica requerida"),
  referenteOrganizacionCampus: z.string().optional(),
  referenteOrganizacionSeccional: z.string().optional(),
  referenteOrganizacionSede: z.string().optional(),
  referenteOrganizacionInstitucionMulticampus: z.boolean().optional(),
  referenteOrganizacionMulticampusA: z.string().optional(),
  referenteOrganizacionMulticampusR: z.string().optional(),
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
  resolucionModificacionRC: z.string().optional(), 
  numeroGraduados: z.coerce.number().int().optional(),
  discriminacionGraduadosModalidad: z.string().optional(), 
  modificacionRCTramite: z.string().optional(), 
  lugarDesarrolloProgramaRC: z.string().optional(),
  fechaCreacionRC: z.date().optional(),
  resolucionModificacionLugar: z.string().optional(),
  resolucionModificacionLugarFecha: z.date().optional(),
});

const Cuadro01Page = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedProgramaNombre, setSelectedProgramaNombre] = useState<string | null>(null);

  useEffect(() => {
    if (programaId) {
      const programa = programasEducativosMock.find(p => p.id === programaId);
      setSelectedProgramaNombre(programa ? programa.nombre : `Programa ID: ${programaId}`);
      // Potentially pre-fill some form fields based on the selected program if data is available
      // For example, if 'denominacionPrograma' should be pre-filled:
      // form.setValue('denominacionPrograma', programa?.nombre || '');
    }
  }, [programaId]);

  const form = useForm<z.infer<typeof cnaCuadro01Schema>>({
    resolver: zodResolver(cnaCuadro01Schema),
    defaultValues: {
      fechaDiligenciamiento: undefined,
      nombreInstitucion: "Escuela Militar de Cadetes General José María Córdova", // Example
      denominacionPrograma: "", // This might be set by useEffect if programId is present
      // ... other default values ...
    },
  });
   useEffect(() => {
    if (selectedProgramaNombre && !form.getValues('denominacionPrograma')) {
      form.setValue('denominacionPrograma', selectedProgramaNombre);
    }
  }, [selectedProgramaNombre, form]);


  const handleGenerateReport = async (values: z.infer<typeof cnaCuadro01Schema>) => {
    setIsGenerating(true);
    console.log("Generando informe para CNA basado en Cuadro 01");
    console.log("Datos del Cuadro 01:", { ...values, programaId }); // Include programaId in submission

    await new Promise(resolve => setTimeout(resolve, 2000)); 
    alert(`Informe CNA (Cuadro 01) para ${selectedProgramaNombre || 'el programa seleccionado'} generado (simulado).`);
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
    <div className="container pt-20">
      <div className="mb-6">
        <Link href={`/soporte-externo?view=acreditacion&programaId=${programaId || ''}`} passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Cuadros de Acreditación
          </Button>
        </Link>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>CUADRO No. 01. PROGRAMA: IDENTIFICACIÓN Y TRAYECTORIA</CardTitle>
           <CardDescription>
            Consejo Nacional de Acreditación - Proceso de Acreditación de Programas Académicos.
            {selectedProgramaNombre && (
                <span className="block mt-1 font-semibold text-primary">
                    Programa: {selectedProgramaNombre}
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
                            className={cn(
                              "w-[240px] pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                            disabled={!programaId}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: es })
                            ) : (
                              <span>Seleccionar fecha</span>
                            )}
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
                 <FormField
                  control={form.control}
                  name="nombreInstitucion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de la Institución</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="codigoSniesIes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Código SNIES de la IES ofertante</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="naturalezaJuridica"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Naturaleza Jurídica</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="caracterAcademico"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Carácter Académico</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="domicilio"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Domicilio</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
               <p className="text-sm text-muted-foreground">Nota: La información [...] debe corresponder a los últimos 5 años o según la acreditación previa.</p>

               <h2 className="text-lg font-semibold border-b pb-2 mt-8">INFORMACIÓN DEL PROGRAMA</h2>
               <FormField
                  control={form.control}
                  name="denominacionPrograma"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Denominación del Programa</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <FormField
                    control={form.control}
                    name="codigoSniesActual"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código SNIES actual vigente</FormLabel>
                        <FormControl>
                          <Input {...field} disabled={!programaId} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div>
                     <FormField
                      control={form.control}
                      name="codigoSniesAnterior"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Si cambió SNIES en 8 años, ¿Cuál era?</FormLabel>
                          <FormControl>
                            <Input {...field} disabled={!programaId} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                   <FormField
                    control={form.control}
                    name="ofertadoRegistroUnico"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Es ofertado en Registro Único</FormLabel>
                         <FormControl>
                          <RadioGroup onValueChange={field.onChange} value={field.value} className="flex space-x-4" disabled={!programaId}>
                            <FormItem className="flex items-center space-x-2">
                              <RadioGroupItem value="Si" id="ru-si" />
                              <Label htmlFor="ru-si">Si</Label>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="ru-no" />
                              <Label htmlFor="ru-no">No</Label>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="codigoRegistroUnico"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código Registro Único</FormLabel>
                        <FormControl>
                          <Input {...field} disabled={!programaId} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
               </div>
               <FormField
                  control={form.control}
                  name="modalidadesOferta"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>En que modalidades se oferta</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                       <FormDescription>Ej: Presencial, A distancia, Virtual.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <FormField
                    control={form.control}
                    name="ofertadoCicloPropedutico"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Es ofertado en Ciclo Propedéutico</FormLabel>
                        <FormControl>
                           <RadioGroup onValueChange={field.onChange} value={field.value} className="flex space-x-4" disabled={!programaId}>
                            <FormItem className="flex items-center space-x-2">
                              <RadioGroupItem value="Si" id="cp-si" />
                              <Label htmlFor="cp-si">Si</Label>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2">
                              <RadioGroupItem value="No" id="cp-no" />
                              <Label htmlFor="cp-no">No</Label>
                            </FormItem>
                           </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="codigosProgramasCiclo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Códigos SNIES y nombres de programas vinculados en ciclo propedéutico</FormLabel>
                        <FormControl>
                          <Textarea {...field} disabled={!programaId} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
               <FormField
                  control={form.control}
                  name="unidadAcademicaAdscrita"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unidad Académica a la que esta adscrito el Programa</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!programaId} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                 <fieldset className="border p-4 rounded-md">
                   <legend className="text-sm font-medium px-1">Referentes de organización</legend>
                   <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-2">
                       <FormField control={form.control} name="referenteOrganizacionCampus" render={({ field }) => (<FormItem><FormLabel>Campus</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                       <FormField control={form.control} name="referenteOrganizacionSeccional" render={({ field }) => (<FormItem><FormLabel>Seccional</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                       <FormField control={form.control} name="referenteOrganizacionSede" render={({ field }) => (<FormItem><FormLabel>Sede</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                       <FormField control={form.control} name="referenteOrganizacionInstitucionMulticampus" render={({ field }) => (
                           <FormItem className="flex flex-row items-center space-x-2 pt-6">
                               <FormControl>
                                  <Input type="checkbox" checked={field.value} onChange={field.onChange} className="h-4 w-4" disabled={!programaId}/>
                               </FormControl>
                               <FormLabel className="font-normal">Institución Multicampus</FormLabel>
                           </FormItem>
                        )}/>
                        <FormField control={form.control} name="referenteOrganizacionMulticampusA" render={({ field }) => (<FormItem><FormLabel>Multicampus A:</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                        <FormField control={form.control} name="referenteOrganizacionMulticampusR" render={({ field }) => (<FormItem><FormLabel>Multicampus R:</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                   </div>
                 </fieldset>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="anoCreacion" render={({ field }) => (<FormItem><FormLabel>Año de Creación</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="acreditacionRenovacion" render={({ field }) => (<FormItem><FormLabel>Acreditación o Renovación</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="duracionTotalProgramaPeriodos" render={({ field }) => (<FormItem><FormLabel>Duración total programa periodos, según RC</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                     <FormField control={form.control} name="resolucionRegistroCalificado" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Resolución Registro Calificado (No.)</FormLabel>
                            <FormControl><Input {...field} disabled={!programaId} /></FormControl>
                            <FormMessage />
                        </FormItem>
                     )}/>
                     <FormField control={form.control} name="resolucionRegistroCalificadoFecha" render={({ field }) => (
                         <FormItem className="flex flex-col"><FormLabel>Fecha Res. Reg. Calificado</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")} disabled={!programaId}>{field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/></PopoverContent></Popover><FormMessage /></FormItem>
                     )}/>
                     <FormField control={form.control} name="periodicidadAdmision" render={({ field }) => (<FormItem><FormLabel>Periodicidad de admisión</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                     <FormField control={form.control} name="resolucionAcreditacion" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Resolución de Acreditación (No.)</FormLabel>
                            <FormControl><Input {...field} disabled={!programaId} /></FormControl>
                            <FormMessage />
                        </FormItem>
                     )}/>
                     <FormField control={form.control} name="resolucionAcreditacionFecha" render={({ field }) => (
                         <FormItem className="flex flex-col"><FormLabel>Fecha Res. Acreditación</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")} disabled={!programaId}>{field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/></PopoverContent></Popover><FormMessage /></FormItem>
                     )}/>
                     <FormField control={form.control} name="estudiantesAdmitidosPrimerPeriodo" render={({ field }) => (<FormItem><FormLabel>N° de estudiantes admitidos en el primer periodo</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                     <FormField control={form.control} name="vigenciaUltimaAcreditacion" render={({ field }) => (<FormItem><FormLabel>Vigencia de la última acreditación</FormLabel><FormControl><Input {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                     <FormField control={form.control} name="creditosPlanEstudios" render={({ field }) => (<FormItem><FormLabel>Nº de créditos que establece el plan de estudios vigente</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                     <FormField control={form.control} name="numeroPromociones" render={({ field }) => (<FormItem><FormLabel>N° Promociones</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="resolucionModificacionRC" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Resolución de modificación RC (ampliación lugar, etc.)</FormLabel>
                            <FormControl><Textarea {...field} disabled={!programaId} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="numeroGraduados" render={({ field }) => (<FormItem><FormLabel>N° de graduados</FormLabel><FormControl><Input type="number" {...field} disabled={!programaId} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="discriminacionGraduadosModalidad" render={({ field }) => (
                        <FormItem className="md:col-span-2">
                            <FormLabel>Si el programa es ofertado en diferentes modalidades discrimine estudiantes graduados y promociones por modalidad:</FormLabel>
                            <FormControl><Textarea {...field} disabled={!programaId} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="modificacionRCTramite" render={({ field }) => (
                        <FormItem className="md:col-span-2">
                            <FormLabel>La IES tiene proyectado realizar o está tramitando una modificación del RC...</FormLabel>
                            <FormControl><Textarea placeholder="Describa el cambio, número de proceso o radicación..." {...field} disabled={!programaId} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                     <FormField control={form.control} name="lugarDesarrolloProgramaRC" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Lugar de desarrollo del programa incluidos en el RC:</FormLabel>
                            <FormControl><Input {...field} disabled={!programaId} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="fechaCreacionRC" render={({ field }) => (
                        <FormItem className="flex flex-col">
                           <FormLabel>Fecha de creación</FormLabel>
                           <Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")} disabled={!programaId}>{field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/></PopoverContent></Popover>
                           <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="resolucionModificacionLugar" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Resolución de modificación de registro calificado que incluye al lugar de desarrollo (No.)</FormLabel>
                            <FormControl><Input {...field} disabled={!programaId} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                     <FormField control={form.control} name="resolucionModificacionLugarFecha" render={({ field }) => (
                        <FormItem className="flex flex-col">
                           <FormLabel>Fecha Res. Modificación Lugar</FormLabel>
                           <Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")} disabled={!programaId}>{field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/></PopoverContent></Popover>
                           <FormMessage />
                        </FormItem>
                    )}/>
                </div>

               <Button type="submit" disabled={isGenerating || !programaId}>
                   <Download className="mr-2 h-4 w-4" />
                   {isGenerating ? "Generando..." : "Guardar y Generar Cuadro 01"}
               </Button>
             </form>
          </Form>
        </CardContent>
      </Card>

    </div>
  );
};

export default Cuadro01Page;
