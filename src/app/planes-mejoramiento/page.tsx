"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format, isValid, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { FileEdit, Trash2, PlusCircle, CalendarIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";

import {
  getPlanesMejoramiento,
  createPlanMejoramiento,
  updatePlanMejoramiento,
  deletePlanMejoramiento,
  createTareaMejoramiento,
  deleteTareaMejoramiento,
  getCiclosEvaluacion,
  getUsuariosBasicos,
} from "@/app/actions/calidad";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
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

const funcionesSustantivas = [
  "Docencia", "Investigación", "Extensión", "Bienestar Universitario", "Internacionalización", "Gestión Institucional"
] as const;
const estatusTarea = ["Pendiente", "En Progreso", "Completada", "Cancelada"] as const;

const tareaSchema = z.object({
  id: z.string().optional(),
  descripcion: z.string().min(1, "La descripción de la tarea es requerida."),
  funcionSustantiva: z.enum(funcionesSustantivas, { required_error: "Seleccione una función sustantiva." }),
  responsableId: z.string().min(1, "Selecciona un responsable."),
  plazo: z.date().optional().nullable(),
  estatus: z.enum(estatusTarea).default("Pendiente"),
  evidenciaUrl: z.string().optional(),
  nombreEvidencia: z.string().optional(),
});

const formSchema = z.object({
  nombrePlan: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres." }),
  cicloEvaluacionId: z.string().min(1, { message: "Vincula el plan a un ciclo." }),
  descripcionGeneral: z.string().optional(),
  fechaInicio: z.date().optional().nullable(),
  fechaFinPrevista: z.date().optional().nullable(),
  tareas: z.array(tareaSchema).optional().default([]),
  estadoGeneral: z.string().default("Activo"),
});

type PlanMejoramientoType = z.infer<typeof formSchema> & { id: string; tareas: any[] };
type TareaMejoramientoType = z.infer<typeof tareaSchema>;

interface CicloOption { id: string; nombre: string; }
interface UsuarioOption { id: string; name: string | null; }

const PlanesMejoramientoPage = () => {
  const [planes, setPlanes] = useState<PlanMejoramientoType[]>([]);
  const [ciclos, setCiclos] = useState<CicloOption[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioOption[]>([]);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [fileUploading, setFileUploading] = useState<Record<string, boolean>>({});
  const [clientReady, setClientReady] = useState(false);
  const [loading, setLoading] = useState(true);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombrePlan: "",
      cicloEvaluacionId: "",
      descripcionGeneral: "",
      fechaInicio: undefined,
      fechaFinPrevista: undefined,
      tareas: [],
      estadoGeneral: "Activo",
    },
  });

  const { fields: tareasFields, append: appendTarea, remove: removeTarea, update: updateTarea } = useFieldArray({
    control: form.control,
    name: "tareas",
  });

  useEffect(() => { setClientReady(true); }, []);

  // Load data from server
  useEffect(() => {
    async function loadData() {
      try {
        const [planesData, ciclosData, usuariosData] = await Promise.all([
          getPlanesMejoramiento(),
          getCiclosEvaluacion(),
          getUsuariosBasicos(),
        ]);

        const mappedPlanes: PlanMejoramientoType[] = planesData.map((p: any) => ({
          id: p.id,
          nombrePlan: p.titulo,
          cicloEvaluacionId: "",
          descripcionGeneral: p.descripcion || "",
          fechaInicio: p.fechaInicio ? new Date(p.fechaInicio) : undefined,
          fechaFinPrevista: p.fechaFin ? new Date(p.fechaFin) : undefined,
          estadoGeneral: p.estado || "Programado",
          tareas: (p.tareas || []).map((t: any) => ({
            id: t.id,
            descripcion: t.titulo || t.descripcion || "",
            funcionSustantiva: (t.funcionSustantiva || "Docencia") as any,
            responsableId: t.responsableId || "",
            plazo: t.fechaLimite ? new Date(t.fechaLimite) : undefined,
            estatus: (t.estado || "Pendiente") as any,
            evidenciaUrl: undefined,
            nombreEvidencia: undefined,
          })),
        }));

        setPlanes(mappedPlanes);
        setCiclos(ciclosData.map((c: any) => ({ id: c.id, nombre: c.nombre })));
        setUsuarios(usuariosData.map((u: any) => ({ id: u.id, name: u.name })));
      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (editingPlanId) {
        await updatePlanMejoramiento(editingPlanId, {
          titulo: values.nombrePlan,
          descripcion: values.descripcionGeneral,
          estado: values.estadoGeneral,
          fechaInicio: values.fechaInicio || undefined,
          fechaFin: values.fechaFinPrevista || undefined,
        });
        // Handle tasks: delete old ones, create new ones
        const oldPlan = planes.find(p => p.id === editingPlanId);
        if (oldPlan) {
          for (const tarea of oldPlan.tareas) {
            if (tarea.id && !tarea.id.startsWith("new_")) {
              await deleteTareaMejoramiento(tarea.id);
            }
          }
        }
        for (const tarea of values.tareas || []) {
          if (!tarea.id || tarea.id.startsWith("new_")) {
            await createTareaMejoramiento({
              titulo: tarea.descripcion,
              estado: tarea.estatus,
              fechaLimite: tarea.plazo || undefined,
              planId: editingPlanId,
              responsableId: tarea.responsableId,
            });
          }
        }
      } else {
        const newPlan = await createPlanMejoramiento({
          titulo: values.nombrePlan,
          descripcion: values.descripcionGeneral,
          estado: values.estadoGeneral,
          fechaInicio: values.fechaInicio || undefined,
          fechaFin: values.fechaFinPrevista || undefined,
          responsableId: values.tareas?.[0]?.responsableId || (await getUsuariosBasicos())[0]?.id || "",
        });
        for (const tarea of values.tareas || []) {
          await createTareaMejoramiento({
            titulo: tarea.descripcion,
            estado: tarea.estatus,
            fechaLimite: tarea.plazo || undefined,
            planId: newPlan.id,
            responsableId: tarea.responsableId,
          });
        }
      }
      // Reload data
      const planesData = await getPlanesMejoramiento();
      setPlanes(planesData.map((p: any) => ({
        id: p.id,
        nombrePlan: p.titulo,
        cicloEvaluacionId: "",
        descripcionGeneral: p.descripcion || "",
        fechaInicio: p.fechaInicio ? new Date(p.fechaInicio) : undefined,
        fechaFinPrevista: p.fechaFin ? new Date(p.fechaFin) : undefined,
        estadoGeneral: p.estado || "Programado",
        tareas: (p.tareas || []).map((t: any) => ({
          id: t.id,
          descripcion: t.titulo || t.descripcion || "",
          funcionSustantiva: (t.funcionSustantiva || "Docencia") as any,
          responsableId: t.responsableId || "",
          plazo: t.fechaLimite ? new Date(t.fechaLimite) : undefined,
          estatus: (t.estado || "Pendiente") as any,
          evidenciaUrl: undefined,
          nombreEvidencia: undefined,
        })),
      })));
      setEditingPlanId(null);
    } catch (error) {
      console.error("Error guardando plan:", error);
    }
    form.reset({
      nombrePlan: "",
      cicloEvaluacionId: "",
      descripcionGeneral: "",
      fechaInicio: undefined,
      fechaFinPrevista: undefined,
      tareas: [],
      estadoGeneral: "Activo",
    });
  }

  const handleEdit = (plan: PlanMejoramientoType) => {
    setEditingPlanId(plan.id);
    form.reset({
      nombrePlan: plan.nombrePlan,
      cicloEvaluacionId: plan.cicloEvaluacionId || "",
      descripcionGeneral: plan.descripcionGeneral || "",
      fechaInicio: plan.fechaInicio instanceof Date ? plan.fechaInicio : undefined,
      fechaFinPrevista: plan.fechaFinPrevista instanceof Date ? plan.fechaFinPrevista : undefined,
      tareas: plan.tareas.map(t => ({
        id: t.id,
        descripcion: t.descripcion || "",
        funcionSustantiva: t.funcionSustantiva || "Docencia",
        responsableId: t.responsableId || "",
        plazo: t.plazo instanceof Date ? t.plazo : undefined,
        estatus: t.estatus || "Pendiente",
        evidenciaUrl: t.evidenciaUrl,
        nombreEvidencia: t.nombreEvidencia,
      })),
      estadoGeneral: plan.estadoGeneral,
    });
  };

  const handleDeletePlan = async (id: string) => {
    try {
      await deletePlanMejoramiento(id);
      setPlanes(prev => prev.filter(p => p.id !== id));
      if (id === editingPlanId) {
        setEditingPlanId(null);
        form.reset();
      }
    } catch (error) {
      console.error("Error eliminando plan:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingPlanId(null);
    form.reset();
  };

  const addTarea = () => {
    appendTarea({
      descripcion: "",
      funcionSustantiva: "Docencia",
      responsableId: "",
      plazo: undefined,
      estatus: "Pendiente",
    });
  };

  const handleEvidenciaUpload = async (index: number, file: File | null) => {
    if (!file) return;
    const taskId = tareasFields[index]?.id || `new_t_${index}`;
    setFileUploading(prev => ({ ...prev, [taskId]: true }));
    // TODO: Implement real file upload (e.g., Firebase Storage, S3)
    const downloadURL = `pending-upload/${file.name}`;
    updateTarea(index, {
      ...tareasFields[index],
      evidenciaUrl: downloadURL,
      nombreEvidencia: file.name,
    });
    setFileUploading(prev => ({ ...prev, [taskId]: false }));
  };

  const safeFormatDate = (dateSource: Date | string | undefined | null): string => {
    if (!clientReady || !dateSource) return dateSource === undefined || dateSource === null ? 'Sin fecha' : 'Cargando...';
    try {
      const dateObj = dateSource instanceof Date ? dateSource : parseISO(dateSource as string);
      if (!isValid(dateObj)) return 'Fecha inválida';
      return format(dateObj, "PPP", { locale: es });
    } catch { return 'Error fecha'; }
  };

  if (loading) {
    return <div className="container pt-20"><p>Cargando planes de mejoramiento...</p></div>;
  }

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Planes de Mejoramiento
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Crea, gestiona y da seguimiento a los planes y tareas de mejora continua.
      </p>

      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">
          {editingPlanId ? "Editar Plan de Mejoramiento" : "Crear Nuevo Plan"}
        </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField control={form.control} name="nombrePlan" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del Plan</FormLabel>
                <FormControl><Input placeholder="Ej: Fortalecimiento Investigación Formativa" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="cicloEvaluacionId" render={({ field }) => (
              <FormItem>
                <FormLabel>Ciclo de Evaluación Origen</FormLabel>
                <Select onValueChange={(value) => field.onChange(value === "--" ? "" : value)} value={field.value || "--"} required>
                  <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el ciclo que originó el plan" /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="--" disabled>Selecciona un ciclo</SelectItem>
                    {ciclos.map(ciclo => (
                      <SelectItem key={ciclo.id} value={ciclo.id}>{ciclo.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="descripcionGeneral" render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción General (Opcional)</FormLabel>
                <FormControl><Textarea placeholder="Propósito general del plan" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="fechaInicio" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Fecha de Inicio (Opcional)</FormLabel>
                  <Popover><PopoverTrigger asChild><FormControl>
                    <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                      <span className="flex items-center justify-between w-full">
                        <span>{safeFormatDate(field.value)}</span>
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </span>
                    </Button>
                  </FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={es} />
                  </PopoverContent></Popover>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="fechaFinPrevista" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Fecha Fin Prevista (Opcional)</FormLabel>
                  <Popover><PopoverTrigger asChild><FormControl>
                    <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                      <span className="flex items-center justify-between w-full">
                        <span>{safeFormatDate(field.value)}</span>
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </span>
                    </Button>
                  </FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={es} />
                  </PopoverContent></Popover>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Tareas / Acciones de Mejora</h3>
              {tareasFields.map((item, index) => (
                <div key={item.id} className="p-4 border rounded-md space-y-3 bg-muted/50">
                  <div className="flex justify-end">
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeTarea(index)} aria-label="Eliminar Tarea">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <FormField control={form.control} name={`tareas.${index}.descripcion`} render={({ field }) => (
                    <FormItem><FormLabel>Descripción Tarea</FormLabel><FormControl><Textarea placeholder="Describe la acción específica" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField control={form.control} name={`tareas.${index}.funcionSustantiva`} render={({ field }) => (
                      <FormItem><FormLabel>Función Sustantiva</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "--"} required>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="--" disabled>Selecciona una función</SelectItem>
                            {funcionesSustantivas.map(fs => <SelectItem key={fs} value={fs}>{fs}</SelectItem>)}
                          </SelectContent>
                        </Select><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name={`tareas.${index}.responsableId`} render={({ field }) => (
                      <FormItem><FormLabel>Responsable</FormLabel>
                        <Select onValueChange={(value) => field.onChange(value === "--" ? "" : value)} value={field.value || "--"} required>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="--" disabled>Selecciona un responsable</SelectItem>
                            {usuarios.map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.name || usr.id}</SelectItem>)}
                          </SelectContent>
                        </Select><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name={`tareas.${index}.plazo`} render={({ field }) => (
                      <FormItem className="flex flex-col"><FormLabel>Fecha Límite (Opcional)</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                          <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            <span className="flex items-center justify-between w-full">
                              <span>{safeFormatDate(field.value)}</span><CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </span>
                          </Button>
                        </FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={es} />
                        </PopoverContent></Popover>
                        <FormMessage /></FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name={`tareas.${index}.estatus`} render={({ field }) => (
                      <FormItem><FormLabel>Estatus Tarea</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "--"} required>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="--" disabled>Selecciona un estado</SelectItem>
                            {estatusTarea.map(est => <SelectItem key={est} value={est}>{est}</SelectItem>)}
                          </SelectContent>
                        </Select><FormMessage /></FormItem>
                    )} />
                    <FormItem>
                      <FormLabel>Evidencia de Cumplimiento</FormLabel>
                      <FormControl>
                        <Input type="file" onChange={(e) => handleEvidenciaUpload(index, e.target.files ? e.target.files[0] : null)}
                          disabled={fileUploading[item.id || `new_t_${index}`]} />
                      </FormControl>
                      {tareasFields[index]?.evidenciaUrl && (
                        <FormDescription>
                          <a href={tareasFields[index].evidenciaUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {tareasFields[index].nombreEvidencia || 'Ver Evidencia'}
                          </a>
                          {' - '} Subir otro archivo para reemplazar.
                        </FormDescription>
                      )}
                      {fileUploading[item.id || `new_t_${index}`] && <FormDescription>Subiendo...</FormDescription>}
                      <FormMessage />
                    </FormItem>
                  </div>
                </div>
              ))}
              <Button type="button" variant="secondary" onClick={addTarea}>
                <PlusCircle className="mr-2 h-4 w-4"/> Añadir Tarea
              </Button>
            </div>

            <div className="flex justify-end gap-3">
              {editingPlanId && (<Button type="button" variant="outline" onClick={handleCancelEdit}>Cancelar Edición</Button>)}
              <Button type="submit">{editingPlanId ? "Guardar Cambios" : "Crear Plan"}</Button>
            </div>
          </form>
        </Form>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Listado de Planes de Mejoramiento</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre del Plan</TableHead>
              <TableHead>Tareas</TableHead>
              <TableHead>Estado General</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {planes.map((plan) => (
              <TableRow key={plan.id}>
                <TableCell className="font-medium">{plan.nombrePlan}</TableCell>
                <TableCell>{plan.tareas?.length || 0}</TableCell>
                <TableCell>
                  <Badge variant={plan.estadoGeneral === "Activo" || plan.estadoGeneral === "En Progreso" ? "default" : plan.estadoGeneral === "Finalizado" ? "outline" : "secondary"}>
                    {plan.estadoGeneral}
                  </Badge>
                </TableCell>
                <TableCell className="space-x-1">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(plan)} aria-label="Editar Plan"><FileEdit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeletePlan(plan.id)} aria-label="Eliminar Plan"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {planes.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay planes de mejoramiento registrados.</p>}
      </div>
    </div>
  );
};

export default PlanesMejoramientoPage;
