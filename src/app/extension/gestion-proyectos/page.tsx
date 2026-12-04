
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format, isValid, parseISO } from "date-fns";
import { es as esLocale } from "date-fns/locale";
import { FileEdit, Trash2, CalendarIcon, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form"; // Importar useFieldArray
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";


// Mock data - replace with actual data fetching
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog3", nombre: "Trabajo Social" },
];
const usuariosMock = [
    { id: "usr1", nombre: "Juan Pérez" },
    { id: "usr6", nombre: "Maria Rojas" },
];
const tiposProyectoExtension = ["Extensión", "Proyección Social"] as const;
const estadosProyecto = ["Planificado", "En Ejecución", "Finalizado", "Cancelado"] as const;

const actividadCronogramaSchema = z.object({
  id: z.string().optional(),
  nombreActividad: z.string().min(1, "El nombre de la actividad es requerido."),
  descripcionActividad: z.string().optional(),
  // Podrían añadirse fechas de inicio/fin para cada actividad del cronograma
});

const formSchema = z.object({
  nombreProyecto: z.string().min(5, { message: "El nombre debe tener al menos 5 caracteres." }),
  tipoProyectoExtension: z.enum(tiposProyectoExtension, { required_error: "Selecciona el tipo de proyecto." }),
  estadoProyecto: z.enum(estadosProyecto, { required_error: "Selecciona el estado del proyecto." }),
  programaRef: z.string().min(1, { message: "Selecciona el programa educativo." }),
  fechaInicio: z.date({ required_error: "La fecha de inicio es requerida." }).nullable().optional(),
  fechaTermino: z.date().nullable().optional(),
  responsableRef: z.string().min(1, { message: "Selecciona un responsable." }),
  comunidadBeneficiada: z.string().optional(),
  objetivos: z.string().optional(),
  resultadosEsperados: z.string().optional(),
  cronograma: z.array(actividadCronogramaSchema).optional().default([]), // Nuevo campo para cronograma
});

type ActividadCronograma = z.infer<typeof actividadCronogramaSchema>;
type ProyectoExtension = z.infer<typeof formSchema> & { id: string };

const GestionProyectosPage = () => {
  const [proyectos, setProyectos] = useState<ProyectoExtension[]>([]);
  const [editingProyectoId, setEditingProyectoId] = useState<string | null>(null);
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    setClientReady(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreProyecto: "",
      tipoProyectoExtension: undefined,
      estadoProyecto: "Planificado",
      programaRef: "--PLACEHOLDER--",
      fechaInicio: undefined,
      fechaTermino: undefined,
      responsableRef: "--PLACEHOLDER--",
      comunidadBeneficiada: "",
      objetivos: "",
      resultadosEsperados: "",
      cronograma: [],
    },
  });

  const { fields: cronogramaFields, append: appendActividadCronograma, remove: removeActividadCronograma } = useFieldArray({
    control: form.control,
    name: "cronograma",
  });

  useEffect(() => {
    // Cargar proyectos iniciales (simulado)
    const mockProyectos: ProyectoExtension[] = [
      { id: "proyExt1", nombreProyecto: "Alfabetización Digital Adulto Mayor", tipoProyectoExtension: "Proyección Social", estadoProyecto: "Finalizado", programaRef: "prog3", fechaInicio: parseISO("2024-02-01"), responsableRef: "usr6", comunidadBeneficiada: "Adultos mayores Comuna 5", objetivos: "Enseñar uso básico de TICs.", resultadosEsperados: "50 adultos capacitados.", cronograma: [ {id: "actCrono1", nombreActividad: "Sesión 1: Introducción", descripcionActividad: "Conceptos básicos"}] },
      { id: "proyExt2", nombreProyecto: "Consultorio Jurídico Móvil", tipoProyectoExtension: "Extensión", estadoProyecto: "En Ejecución", programaRef: "prog3", fechaInicio: parseISO("2023-06-01"), fechaTermino: parseISO("2024-06-30"), responsableRef: "usr1", comunidadBeneficiada: "Barrios vulnerables", objetivos: "Brindar asesoría legal gratuita.", resultadosEsperados: "Atención a 200 casos.", cronograma: [] },
    ];
    setProyectos(mockProyectos);
  }, []);

  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingProyectoId) {
       setProyectos(prev => prev.map(p => p.id === editingProyectoId ? { ...p, ...values, id: editingProyectoId } : p));
       setEditingProyectoId(null);
       console.log("Proyecto de Extensión editado:", { ...values, id: editingProyectoId });
     } else {
       const newProyectoId = `proyExt${proyectos.length + 1}`;
       const newProyecto: ProyectoExtension = { ...values, id: newProyectoId };
       setProyectos(prev => [newProyecto, ...prev]);
       console.log("Proyecto de Extensión creado:", newProyecto);
     }
     form.reset({
        nombreProyecto: "",
        tipoProyectoExtension: undefined,
        estadoProyecto: "Planificado",
        programaRef: "--PLACEHOLDER--",
        fechaInicio: undefined,
        fechaTermino: undefined,
        responsableRef: "--PLACEHOLDER--",
        comunidadBeneficiada: "",
        objetivos: "",
        resultadosEsperados: "",
        cronograma: [],
     });
  }

  const handleEdit = (proyecto: ProyectoExtension) => {
    setEditingProyectoId(proyecto.id);
    form.reset({
        ...proyecto,
        fechaInicio: proyecto.fechaInicio ? (proyecto.fechaInicio instanceof Date ? proyecto.fechaInicio : parseISO(proyecto.fechaInicio as any) ) : undefined,
        fechaTermino: proyecto.fechaTermino ? (proyecto.fechaTermino instanceof Date ? proyecto.fechaTermino : parseISO(proyecto.fechaTermino as any) ) : undefined,
        cronograma: proyecto.cronograma || [],
    });
  };

  const handleDelete = (id: string) => {
     setProyectos(prev => prev.filter(p => p.id !== id));
     console.log("Proyecto de Extensión eliminada:", id);
     if (id === editingProyectoId) {
        setEditingProyectoId(null);
        form.reset({
            nombreProyecto: "",
            tipoProyectoExtension: undefined,
            estadoProyecto: "Planificado",
            programaRef: "--PLACEHOLDER--",
            fechaInicio: undefined,
            fechaTermino: undefined,
            responsableRef: "--PLACEHOLDER--",
            comunidadBeneficiada: "",
            objetivos: "",
            resultadosEsperados: "",
            cronograma: [],
        });
     }
  };

  const handleCancelEdit = () => {
    setEditingProyectoId(null);
    form.reset({
        nombreProyecto: "",
        tipoProyectoExtension: undefined,
        estadoProyecto: "Planificado",
        programaRef: "--PLACEHOLDER--",
        fechaInicio: undefined,
        fechaTermino: undefined,
        responsableRef: "--PLACEHOLDER--",
        comunidadBeneficiada: "",
        objetivos: "",
        resultadosEsperados: "",
        cronograma: [],
    });
  };

  const safeFormatDate = (dateSource: Date | string | undefined | null): string => {
    if (!clientReady || !dateSource) return dateSource ? 'Cargando...' : 'N/A';
    try {
      let dateObj: Date;
      if (dateSource instanceof Date) {
        dateObj = dateSource;
      } else if (typeof dateSource === 'string' && dateSource.trim() !== "") {
        dateObj = parseISO(dateSource);
      } else {
        return 'Fecha inválida (tipo)';
      }

      if (!isValid(dateObj)) {
        return 'Fecha inválida';
      }
      const formatOptions: { locale?: any } = {};
      if (esLocale) {
        formatOptions.locale = esLocale;
      }
      return format(dateObj, "PPP", formatOptions);
    } catch (error) {
      console.error("Error formatting date:", error, "Input:", dateSource);
      return 'Error fecha';
    }
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Proyectos de Extensión y proyección social
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Administra los proyectos de extensión y proyección social.
      </p>

      {/* Formulario */}
       <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">
          {editingProyectoId ? "Editar Proyecto" : "Crear Nuevo Proyecto"}
        </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="nombreProyecto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Proyecto</FormLabel>
                  <FormControl>
                    <Input placeholder="Título del proyecto de extensión" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="tipoProyectoExtension"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Proyecto</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo (Extensión/Proyección)" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona tipo...</SelectItem>
                          {tiposProyectoExtension.map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="estadoProyecto"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado del Proyecto</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona estado" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona estado...</SelectItem>
                          {estadosProyecto.map(estado => <SelectItem key={estado} value={estado}>{estado}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="programaRef"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Programa/Unidad Responsable</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona programa/unidad" /></SelectTrigger></FormControl>
                          <SelectContent>
                             <SelectItem value="--PLACEHOLDER--" disabled>Selecciona programa/unidad</SelectItem>
                            {programasEducativosMock.filter(p => p.id && p.id.trim() !== "").map(prog => <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                     control={form.control}
                     name="responsableRef"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Responsable Principal</FormLabel>
                         <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                           <FormControl><SelectTrigger><SelectValue placeholder="Selecciona responsable" /></SelectTrigger></FormControl>
                           <SelectContent>
                              <SelectItem value="--PLACEHOLDER--" disabled>Selecciona responsable</SelectItem>
                             {usuariosMock.filter(u => u.id && u.id.trim() !== "").map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
                           </SelectContent>
                         </Select>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                 <FormField
                    control={form.control}
                    name="fechaInicio"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha de Inicio</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                >
                                {clientReady && field.value ? safeFormatDate(field.value) : (field.value ? "..." : <span>Seleccionar fecha</span>)}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={esLocale} />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                 />
                 <FormField
                    control={form.control}
                    name="fechaTermino"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha Término Prevista (Opcional)</FormLabel>
                         <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                >
                                {clientReady && field.value ? safeFormatDate(field.value) : (field.value ? "..." : <span>Seleccionar fecha</span>)}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={esLocale} />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                 />
             </div>

               <FormField
                 control={form.control}
                 name="comunidadBeneficiada"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Comunidad Beneficiada (Opcional)</FormLabel>
                     <FormControl>
                       <Input placeholder="Ej: Habitantes Barrio Las Cruces" {...field} />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
              <FormField
                 control={form.control}
                 name="objetivos"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Objetivos (Opcional)</FormLabel>
                     <FormControl>
                       <Textarea placeholder="Describe los objetivos principales del proyecto" {...field} />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
               <FormField
                 control={form.control}
                 name="resultadosEsperados"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Resultados Esperados (Opcional)</FormLabel>
                     <FormControl>
                       <Textarea placeholder="Describe el impacto o los entregables esperados" {...field} />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />

            {/* Sección Cronograma de Actividades */}
            <Card>
              <CardHeader>
                <CardTitle>Cronograma de Actividades del Proyecto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cronogramaFields.map((item, index) => (
                  <div key={item.id} className="p-4 border rounded-md space-y-3 bg-muted/50">
                    <div className="flex justify-between items-center">
                       <h4 className="font-medium">Actividad #{index + 1}</h4>
                       <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeActividadCronograma(index)}
                        aria-label="Eliminar Actividad del Cronograma"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <FormField
                      control={form.control}
                      name={`cronograma.${index}.nombreActividad`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de la Actividad</FormLabel>
                          <FormControl>
                            <Input placeholder="Nombre específico de la actividad" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`cronograma.${index}.descripcionActividad`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descripción de la Actividad (Opcional)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Breve descripción de la actividad del cronograma" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendActividadCronograma({ nombreActividad: "", descripcionActividad: "" })}
                >
                  <PlusCircle className="mr-2 h-4 w-4" /> Añadir Actividad al Cronograma
                </Button>
              </CardContent>
            </Card>


             <div className="flex justify-end gap-3">
               {editingProyectoId && (
                 <Button type="button" variant="outline" onClick={handleCancelEdit}>
                   Cancelar Edición
                 </Button>
               )}
               <Button type="submit">
                 {editingProyectoId ? "Guardar Cambios" : "Crear Proyecto"}
               </Button>
             </div>
          </form>
        </Form>
       </div>

        {/* Tabla de Proyectos */}
       <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Proyectos Registrados</h2>
         <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre Proyecto</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Programa/Unidad</TableHead>
              <TableHead>Fecha Inicio</TableHead>
               <TableHead>Fecha Fin</TableHead>
               <TableHead>Responsable</TableHead>
               <TableHead>Comunidad</TableHead>
               <TableHead>Nº Act. Crono.</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
           <TableBody>
             {proyectos.map((proyecto) => {
                 const programa = programasEducativosMock.find(p => p.id === proyecto.programaRef);
                 const responsable = usuariosMock.find(u => u.id === proyecto.responsableRef);
                 return (
                   <TableRow key={proyecto.id}>
                     <TableCell>{proyecto.nombreProyecto}</TableCell>
                     <TableCell>{proyecto.tipoProyectoExtension}</TableCell>
                     <TableCell>{proyecto.estadoProyecto}</TableCell>
                     <TableCell>{programa?.nombre || "N/A"}</TableCell>
                     <TableCell>{clientReady ? safeFormatDate(proyecto.fechaInicio) : "..."}</TableCell>
                      <TableCell>{clientReady ? safeFormatDate(proyecto.fechaTermino) : "..."}</TableCell>
                     <TableCell>{responsable?.nombre || "N/A"}</TableCell>
                      <TableCell>{proyecto.comunidadBeneficiada || "-"}</TableCell>
                      <TableCell className="text-center">{proyecto.cronograma?.length || 0}</TableCell>
                     <TableCell className="space-x-1">
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(proyecto)} aria-label="Editar Proyecto">
                         <FileEdit className="h-4 w-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete(proyecto.id)} aria-label="Eliminar Proyecto">
                         <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                     </TableCell>
                   </TableRow>
                 );
             })}
           </TableBody>
         </Table>
           {proyectos.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay proyectos de extensión registrados.</p>}
       </div>
    </div>
  );
};

export default GestionProyectosPage;


    