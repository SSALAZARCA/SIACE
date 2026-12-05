
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FileEdit, Trash2, CalendarIcon, Upload, File as FileIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label"; // Import Label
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
const usuariosMock = [ // Personal responsable
    { id: "usr1", nombre: "Juan Pérez" },
    { id: "usr6", nombre: "Maria Rojas" },
];
const tiposActividadExtension = ['Taller', 'Charla', 'Evento Cultural', 'Servicio Social', 'Brigada', 'Otro'] as const;
const ambitosPrincipales = ["Extensión", "Proyección Social"] as const;

// Mock data for registered projects (replace with actual data fetching in a real app)
const proyectosExtensionMock = [
    { id: "proyExt1", nombreProyecto: "Alfabetización Digital Adulto Mayor", cronograma: [{ id: "actCrono1-1", nombreActividad: "Diagnóstico Necesidades" }, { id: "actCrono1-2", nombreActividad: "Taller Básico PC" }] },
    { id: "proyExt2", nombreProyecto: "Consultorio Jurídico Móvil", cronograma: [{ id: "actCrono2-1", nombreActividad: "Jornada Asesoría Legal Barrio A" }, { id: "actCrono2-2", nombreActividad: "Jornada Asesoría Legal Barrio B" }] },
    { id: "proyExt3", nombreProyecto: "Huertas Comunitarias Sostenibles", cronograma: [] }, // Proyecto sin cronograma definido para probar
];

interface Soporte {
    id: string;
    nombreArchivo: string;
    urlArchivo: string; // Simulado
    fechaCarga: Date;
}

const formSchema = z.object({
  nombreActividad: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres." }),
  ambitoPrincipal: z.enum(ambitosPrincipales, { required_error: "Selecciona el ámbito principal." }),
  tipoActividad: z.enum(tiposActividadExtension, { required_error: "Selecciona el tipo de actividad." }),
  fechaRealizacion: z.date({ required_error: "La fecha es requerida." }),
  programaRef: z.string().min(1, { message: "Selecciona el programa/unidad responsable." }),
  responsableRef: z.string().min(1, { message: "Selecciona un responsable." }),
  proyectoAsociadoRef: z.string().optional(),
  actividadProyectoRef: z.string().optional(), // ID de la actividad del cronograma del proyecto
  descripcion: z.string().optional(),
  lugar: z.string().optional(),
  asistentesEstimados: z.number().int().positive().optional(),
});

type ActividadExtension = z.infer<typeof formSchema> & { 
    id: string;
    soportes?: Soporte[];
};

const GestionActividadesPage = () => {
  const [actividades, setActividades] = useState<ActividadExtension[]>([]);
  const [editingActividadId, setEditingActividadId] = useState<string | null>(null);
  const [cronogramaProyectoSeleccionado, setCronogramaProyectoSeleccionado] = useState<any[]>([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [currentActividadSoporte, setCurrentActividadSoporte] = useState<ActividadExtension | null>(null);
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreActividad: "",
      ambitoPrincipal: undefined,
      tipoActividad: undefined, 
      fechaRealizacion: undefined,
      programaRef: "--PLACEHOLDER--", 
      responsableRef: "--PLACEHOLDER--", 
      proyectoAsociadoRef: "--PLACEHOLDER--",
      actividadProyectoRef: "--PLACEHOLDER--",
      descripcion: "",
      lugar: "",
      asistentesEstimados: undefined,
    },
  });

  const proyectoAsociadoId = form.watch("proyectoAsociadoRef");

  useEffect(() => {
    if (proyectoAsociadoId && proyectoAsociadoId !== "--PLACEHOLDER--") {
      const proyecto = proyectosExtensionMock.find(p => p.id === proyectoAsociadoId);
      setCronogramaProyectoSeleccionado(proyecto?.cronograma || []);
    } else {
      setCronogramaProyectoSeleccionado([]);
    }
    form.setValue("actividadProyectoRef", "--PLACEHOLDER--"); // Reset on project change
  }, [proyectoAsociadoId, form]);


  useEffect(() => {
    const mockActividades: ActividadExtension[] = [
      { id: "actExt1", nombreActividad: "Taller de Primeros Auxilios", ambitoPrincipal: "Proyección Social", tipoActividad: "Taller", fechaRealizacion: new Date(2024, 3, 20), programaRef: "prog3", responsableRef: "usr6", descripcion: "Enseñanza de técnicas básicas.", lugar: "Salón Comunal Barrio X", asistentesEstimados: 30, proyectoAsociadoRef: "proyExt1", actividadProyectoRef: "actCrono1-2", soportes: [{id: "sop1", nombreArchivo: "lista_asistencia.pdf", urlArchivo: "#", fechaCarga: new Date()}] },
      { id: "actExt2", nombreActividad: "Jornada de Donación de Sangre", ambitoPrincipal: "Extensión", tipoActividad: "Servicio Social", fechaRealizacion: new Date(2024, 4, 10), programaRef: "prog1", responsableRef: "usr1", descripcion: "En colaboración con hospital local.", lugar: "Plaza Principal", soportes: [] },
    ];
    setActividades(mockActividades);
  }, []);

  function onSubmit(values: z.infer<typeof formSchema>) {
     const finalValues = {
        ...values,
        asistentesEstimados: values.asistentesEstimados ? Number(values.asistentesEstimados) : undefined,
     };

     if (editingActividadId) {
       setActividades(prev => prev.map(a => a.id === editingActividadId ? { ...a, ...finalValues } : a));
       setEditingActividadId(null);
       console.log("Actividad de Extensión editada:", { ...finalValues, id: editingActividadId });
     } else {
       const newActividadId = `actExt${actividades.length + 1}`;
       const newActividad: ActividadExtension = { ...finalValues, id: newActividadId, soportes: [] };
       setActividades(prev => [newActividad, ...prev]);
       console.log("Actividad de Extensión creada:", newActividad);
     }
     form.reset({
        nombreActividad: "", ambitoPrincipal: undefined, tipoActividad: undefined, fechaRealizacion: undefined,
        programaRef: "--PLACEHOLDER--", responsableRef: "--PLACEHOLDER--", proyectoAsociadoRef: "--PLACEHOLDER--", actividadProyectoRef: "--PLACEHOLDER--",
        descripcion: "", lugar: "", asistentesEstimados: undefined,
     });
  }

  const handleEdit = (actividad: ActividadExtension) => {
    setEditingActividadId(actividad.id);
    form.reset({
        ...actividad,
        fechaRealizacion: actividad.fechaRealizacion instanceof Date ? actividad.fechaRealizacion : new Date(actividad.fechaRealizacion),
        programaRef: actividad.programaRef || "--PLACEHOLDER--",
        responsableRef: actividad.responsableRef || "--PLACEHOLDER--",
        proyectoAsociadoRef: actividad.proyectoAsociadoRef || "--PLACEHOLDER--",
        actividadProyectoRef: actividad.actividadProyectoRef || "--PLACEHOLDER--",
    });
  };

  const handleDelete = (id: string) => {
     setActividades(prev => prev.filter(a => a.id !== id));
     console.log("Actividad de Extensión eliminada:", id);
     if (id === editingActividadId) {
        setEditingActividadId(null);
        form.reset({
            nombreActividad: "", ambitoPrincipal: undefined, tipoActividad: undefined, fechaRealizacion: undefined,
            programaRef: "--PLACEHOLDER--", responsableRef: "--PLACEHOLDER--", proyectoAsociadoRef: "--PLACEHOLDER--", actividadProyectoRef: "--PLACEHOLDER--",
            descripcion: "", lugar: "", asistentesEstimados: undefined,
        });
     }
  };

  const handleCancelEdit = () => {
    setEditingActividadId(null);
    form.reset({
        nombreActividad: "", ambitoPrincipal: undefined, tipoActividad: undefined, fechaRealizacion: undefined,
        programaRef: "--PLACEHOLDER--", responsableRef: "--PLACEHOLDER--", proyectoAsociadoRef: "--PLACEHOLDER--", actividadProyectoRef: "--PLACEHOLDER--",
        descripcion: "", lugar: "", asistentesEstimados: undefined,
    });
  };

  const handleOpenUploadModal = (actividad: ActividadExtension) => {
    setCurrentActividadSoporte(actividad);
    setIsUploadModalOpen(true);
    setArchivoSoporte(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setArchivoSoporte(event.target.files[0]);
    } else {
      setArchivoSoporte(null);
    }
  };

  const handleUploadSoporte = async () => {
    if (!archivoSoporte || !currentActividadSoporte) return;
    console.log("Simulando carga de:", archivoSoporte.name);
    // Simulación de carga
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newSoporte: Soporte = {
        id: `sop-${Date.now()}`,
        nombreArchivo: archivoSoporte.name,
        urlArchivo: `#simulated-url/${archivoSoporte.name}`,
        fechaCarga: new Date(),
    };
    setActividades(prev => prev.map(act => 
        act.id === currentActividadSoporte.id 
            ? { ...act, soportes: [...(act.soportes || []), newSoporte] } 
            : act
    ));
    setCurrentActividadSoporte(prev => prev ? { ...prev, soportes: [...(prev.soportes || []), newSoporte] } : null);
    setArchivoSoporte(null); 
  };
  
  const handleDeleteSoporte = (soporteId: string) => {
    if (!currentActividadSoporte) return;
    setActividades(prev => prev.map(act => 
        act.id === currentActividadSoporte.id 
            ? { ...act, soportes: (act.soportes || []).filter(s => s.id !== soporteId) } 
            : act
    ));
    setCurrentActividadSoporte(prev => prev ? { ...prev, soportes: (prev.soportes || []).filter(s => s.id !== soporteId) } : null);
    console.log("Soporte eliminado:", soporteId);
  };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Actividades de Extensión y Proyección Social
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Registra y administra actividades puntuales, y vincúlalas a proyectos si es necesario.
      </p>

       {/* Formulario */}
       <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
           {editingActividadId ? "Editar Actividad" : "Registrar Nueva Actividad"}
         </h2>
         <Form {...form}>
           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
                control={form.control}
                name="nombreActividad"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Actividad</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Semana Cultural" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                 control={form.control}
                 name="ambitoPrincipal"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Ámbito Principal</FormLabel>
                     <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona ámbito" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona ámbito...</SelectItem>
                          {ambitosPrincipales.filter(a => a && a.trim() !== "").map(ambito => <SelectItem key={ambito} value={ambito}>{ambito}</SelectItem>)}
                        </SelectContent>
                     </Select>
                     <FormMessage />
                   </FormItem>
                 )}
               />
               <FormField
                 control={form.control}
                 name="tipoActividad"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Tipo de Actividad</FormLabel>
                     <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un tipo...</SelectItem>
                          {tiposActividadExtension.filter(t => t && t.trim() !== "").map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                        </SelectContent>
                     </Select>
                     <FormMessage />
                   </FormItem>
                 )}
               />
                <FormField
                    control={form.control}
                    name="fechaRealizacion"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha Realización</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                    {field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={es} />
                            </PopoverContent>
                        </Popover>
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
                      <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona programa/unidad" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona programa/unidad...</SelectItem>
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
                      <FormLabel>Responsable</FormLabel>
                      <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona responsable" /></SelectTrigger></FormControl>
                          <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un responsable...</SelectItem>
                          {usuariosMock.filter(u => u.id && u.id.trim() !== "").map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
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
                    name="proyectoAsociadoRef"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Proyecto General Asociado (Opcional)</FormLabel>
                        <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Vincular a proyecto existente..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="--PLACEHOLDER--">Ninguno / No aplica</SelectItem>
                            {proyectosExtensionMock.filter(p => p.id && p.id.trim() !== "").map(proy => (
                            <SelectItem key={proy.id} value={proy.id}>{proy.nombreProyecto}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="actividadProyectoRef"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Actividad del Proyecto Vinculada (Si aplica)</FormLabel>
                        <Select 
                            onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} 
                            value={field.value || "--PLACEHOLDER--"}
                            disabled={!proyectoAsociadoId || proyectoAsociadoId === "--PLACEHOLDER--" || cronogramaProyectoSeleccionado.length === 0}
                        >
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona actividad del proyecto..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="--PLACEHOLDER--">Ninguna / No aplica</SelectItem>
                            {cronogramaProyectoSeleccionado.map(actProy => (
                            <SelectItem key={actProy.id} value={actProy.id}>{actProy.nombreActividad}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                         {(typeof proyectoAsociadoId === 'undefined' || proyectoAsociadoId === "--PLACEHOLDER--" || !proyectoAsociadoId) && <FormMessage>Selecciona primero un proyecto general.</FormMessage>}
                         {(proyectoAsociadoId && proyectoAsociadoId !== "--PLACEHOLDER--" && cronogramaProyectoSeleccionado.length === 0) && <FormMessage>El proyecto seleccionado no tiene actividades en su cronograma.</FormMessage>}
                    </FormItem>
                    )}
                />
            </div>
             <FormField
               control={form.control}
               name="descripcion"
               render={({ field }) => (
                 <FormItem>
                   <FormLabel>Descripción (Opcional)</FormLabel>
                   <FormControl>
                     <Textarea placeholder="Detalles de la actividad" {...field} />
                   </FormControl>
                   <FormMessage />
                 </FormItem>
               )}
             />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                     control={form.control}
                     name="lugar"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Lugar (Opcional)</FormLabel>
                         <FormControl>
                           <Input placeholder="Ej: Auditorio Batallón X" {...field} />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
                   <FormField
                     control={form.control}
                     name="asistentesEstimados"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Nº Asistentes/Benef. (Opcional)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Cantidad estimada" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
                          </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
              </div>

             <div className="flex justify-end gap-3">
               {editingActividadId && (
                 <Button type="button" variant="outline" onClick={handleCancelEdit}>
                   Cancelar Edición
                 </Button>
               )}
               <Button type="submit">
                 {editingActividadId ? "Guardar Cambios" : "Registrar Actividad"}
               </Button>
             </div>
           </form>
         </Form>
       </div>

       {/* Tabla de Actividades */}
       <div className="mt-8">
         <h2 className="text-xl font-semibold mb-4">Actividades Registradas</h2>
         <Table>
           <TableHeader>
             <TableRow>
               <TableHead>Nombre Actividad</TableHead>
               <TableHead>Ámbito</TableHead>
               <TableHead>Tipo</TableHead>
               <TableHead>Fecha</TableHead>
               <TableHead>Proyecto Asociado</TableHead>
               <TableHead>Act. Proyecto</TableHead>
               <TableHead>Soportes</TableHead>
               <TableHead>Acciones</TableHead>
             </TableRow>
           </TableHeader>
           <TableBody>
             {actividades.map((actividad) => {
                  const responsable = usuariosMock.find(u => u.id === actividad.responsableRef);
                  const proyectoAsociado = proyectosExtensionMock.find(p => p.id === actividad.proyectoAsociadoRef);
                  const actividadProyecto = proyectoAsociado?.cronograma?.find(ap => ap.id === actividad.actividadProyectoRef);
                  return (
                    <TableRow key={actividad.id}>
                      <TableCell>{actividad.nombreActividad}</TableCell>
                      <TableCell>{actividad.ambitoPrincipal}</TableCell>
                      <TableCell>{actividad.tipoActividad}</TableCell>
                      <TableCell>{actividad.fechaRealizacion instanceof Date ? format(actividad.fechaRealizacion, "P", { locale: es }) : 'Fecha inválida'}</TableCell>
                      <TableCell>{proyectoAsociado?.nombreProyecto || "-"}</TableCell>
                      <TableCell>{actividadProyecto?.nombreActividad || "-"}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleOpenUploadModal(actividad)}>
                            Gestionar ({actividad.soportes?.length || 0})
                        </Button>
                      </TableCell>
                      <TableCell className="space-x-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(actividad)} aria-label="Editar Actividad">
                          <FileEdit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(actividad.id)} aria-label="Eliminar Actividad">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
             })}
           </TableBody>
         </Table>
          {actividades.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay actividades registradas.</p>}
       </div>

        {/* Modal para Cargar Soportes */}
        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Gestionar Soportes para: {currentActividadSoporte?.nombreActividad}</DialogTitle>
                    <DialogDescription>
                        Carga o elimina archivos PDF como evidencia para esta actividad.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="archivo-soporte" className="text-right col-span-1">Archivo (PDF)</Label>
                        <Input id="archivo-soporte" type="file" accept=".pdf" onChange={handleFileChange} className="col-span-3" />
                    </div>
                     <Button onClick={handleUploadSoporte} disabled={!archivoSoporte}>
                        <Upload className="mr-2 h-4 w-4" /> Subir Soporte
                    </Button>

                    <div className="mt-4">
                        <h4 className="text-md font-medium mb-2">Soportes Cargados:</h4>
                        {(currentActividadSoporte?.soportes || []).length > 0 ? (
                            <Table>
                                <TableHeader><TableRow><TableHead>Nombre Archivo</TableHead><TableHead>Fecha Carga</TableHead><TableHead>Acción</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {currentActividadSoporte?.soportes?.map(soporte => (
                                        <TableRow key={soporte.id}>
                                            <TableCell>
                                                <a href={soporte.urlArchivo} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
                                                    <FileIcon className="h-4 w-4 mr-2" />{soporte.nombreArchivo}
                                                </a>
                                            </TableCell>
                                            <TableCell>{format(soporte.fechaCarga, "Pp", { locale: es })}</TableCell>
                                            <TableCell>
                                                <Button variant="destructive" size="sm" onClick={() => handleDeleteSoporte(soporte.id)}>Eliminar</Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-sm text-muted-foreground">No hay soportes cargados para esta actividad.</p>
                        )}
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Cerrar</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
};

export default GestionActividadesPage;

    