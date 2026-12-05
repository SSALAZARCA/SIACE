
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
import { Checkbox } from "@/components/ui/checkbox";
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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
const usuariosMock = [ // Personal responsable
    { id: "usr2", nombre: "Ana García (Dir. Bienestar)" },
    { id: "usr7", nombre: "Psicólogo Equipo" },
];
const tiposActividadBienestar = ['Charla', 'Taller', 'Evento Deportivo', 'Campaña', 'Presentación Cultural', 'Otro'] as const;

const publicoObjetivoOptions = [
    { id: "profesores", label: "Profesores" },
    { id: "estudiantes", label: "Estudiantes" },
    { id: "administrativos", label: "Personal Administrativo" },
    { id: "otros", label: "Otros" },
] as const;

interface Soporte {
    id: string;
    nombreArchivo: string;
    urlArchivo: string; // Simulado
    fechaCarga: Date;
}

const formSchema = z.object({
  nombreActividad: z.string().min(3, { message: "El nombre es requerido." }),
  tipoActividad: z.string().min(1, { message: "Selecciona el tipo." }),
  fechaRealizacion: z.date({ required_error: "La fecha es requerida." }),
  responsableRef: z.string().min(1, { message: "Selecciona un responsable." }),
  descripcion: z.string().optional(),
  lugar: z.string().optional(),
  asistentesEstimados: z.coerce.number().int().positive().optional(),
  publicoObjetivo: z.array(z.string()).optional().default([]),
  otrosPublicoEspecificar: z.string().optional(),
}).refine(data => {
    if (data.publicoObjetivo?.includes("Otros") && !data.otrosPublicoEspecificar?.trim()) {
      return false;
    }
    return true;
  }, {
    message: "Debe especificar el público si selecciona 'Otros'.",
    path: ["otrosPublicoEspecificar"],
  });

type ActividadBienestar = z.infer<typeof formSchema> & { 
    id: string;
    soportes?: Soporte[];
};

const GestionActividadesPage = () => {
  const [actividades, setActividades] = useState<ActividadBienestar[]>([]);
  const [editingActividadId, setEditingActividadId] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [currentActividadSoporte, setCurrentActividadSoporte] = useState<ActividadBienestar | null>(null);
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreActividad: "",
      tipoActividad: "--PLACEHOLDER--",
      fechaRealizacion: undefined,
      responsableRef: "--PLACEHOLDER--",
      descripcion: "",
      lugar: "",
      asistentesEstimados: undefined,
      publicoObjetivo: [],
      otrosPublicoEspecificar: "",
    },
  });

  const publicoSeleccionado = form.watch("publicoObjetivo");

  useEffect(() => {
    const mockActividades: ActividadBienestar[] = [
      { id: "actB1", nombreActividad: "Charla Prevención Consumo SPA", tipoActividad: "Charla", fechaRealizacion: new Date(2024, 3, 15), responsableRef: "usr7", lugar: "Auditorio", asistentesEstimados: 50, publicoObjetivo: ["Estudiantes"], otrosPublicoEspecificar: "", soportes: [] },
      { id: "actB2", nombreActividad: "Torneo Interno de Fútbol", tipoActividad: "Evento Deportivo", fechaRealizacion: new Date(2024, 4, 25), responsableRef: "usr2", lugar: "Cancha Principal", publicoObjetivo: ["Estudiantes", "Profesores"], otrosPublicoEspecificar: "", soportes: [{id: "sop1", nombreArchivo: "reglas_torneo.pdf", urlArchivo: "#", fechaCarga: new Date()}] },
      { id: "actB3", nombreActividad: "Taller para Familias", tipoActividad: "Taller", fechaRealizacion: new Date(2024, 5, 10), responsableRef: "usr7", lugar: "Sala Múltiple", publicoObjetivo: ["Otros"], otrosPublicoEspecificar: "Familias del personal", soportes: [] },
    ];
    setActividades(mockActividades);
  }, []);

  function onSubmit(values: z.infer<typeof formSchema>) {
      const finalValues = {
        ...values,
        asistentesEstimados: values.asistentesEstimados ? Number(values.asistentesEstimados) : undefined,
        otrosPublicoEspecificar: values.publicoObjetivo?.includes("Otros") ? values.otrosPublicoEspecificar : "",
     };

     if (editingActividadId) {
       setActividades(prev => prev.map(a => a.id === editingActividadId ? { ...a, ...finalValues } : a)); // Preserve soportes
       setEditingActividadId(null);
       console.log("Actividad de Bienestar editada:", { ...finalValues, id: editingActividadId });
     } else {
       const newActividadId = `actB${Date.now()}`;
       const newActividad: ActividadBienestar = { ...finalValues, id: newActividadId, soportes: [] }; // Initialize soportes
       setActividades(prev => [newActividad, ...prev]);
       console.log("Actividad de Bienestar creada:", newActividad);
     }
     form.reset({
        nombreActividad: "",
        tipoActividad: "--PLACEHOLDER--",
        fechaRealizacion: undefined,
        responsableRef: "--PLACEHOLDER--",
        descripcion: "",
        lugar: "",
        asistentesEstimados: undefined,
        publicoObjetivo: [],
        otrosPublicoEspecificar: "",
     });
  }

  const handleEdit = (actividad: ActividadBienestar) => {
    setEditingActividadId(actividad.id);
     form.reset({
        ...actividad,
        asistentesEstimados: actividad.asistentesEstimados || undefined,
        fechaRealizacion: actividad.fechaRealizacion instanceof Date ? actividad.fechaRealizacion : new Date(actividad.fechaRealizacion),
        publicoObjetivo: actividad.publicoObjetivo || [],
        otrosPublicoEspecificar: actividad.otrosPublicoEspecificar || "",
    });
  };

  const handleDelete = (id: string) => {
     setActividades(prev => prev.filter(a => a.id !== id));
     console.log("Actividad de Bienestar eliminada:", id);
     if (id === editingActividadId) {
        setEditingActividadId(null);
        form.reset({
            nombreActividad: "",
            tipoActividad: "--PLACEHOLDER--",
            fechaRealizacion: undefined,
            responsableRef: "--PLACEHOLDER--",
            descripcion: "",
            lugar: "",
            asistentesEstimados: undefined,
            publicoObjetivo: [],
            otrosPublicoEspecificar: "",
         });
     }
  };

  const handleCancelEdit = () => {
    setEditingActividadId(null);
    form.reset({
        nombreActividad: "",
        tipoActividad: "--PLACEHOLDER--",
        fechaRealizacion: undefined,
        responsableRef: "--PLACEHOLDER--",
        descripcion: "",
        lugar: "",
        asistentesEstimados: undefined,
        publicoObjetivo: [],
        otrosPublicoEspecificar: "",
     });
  };

  const handleOpenUploadModal = (actividad: ActividadBienestar) => {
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
    console.log("Simulando carga de:", archivoSoporte.name, "para actividad:", currentActividadSoporte.nombreActividad);
    
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simular delay de carga
    const newSoporte: Soporte = {
        id: `sop-${Date.now()}`,
        nombreArchivo: archivoSoporte.name,
        urlArchivo: `#simulated-url/${archivoSoporte.name}`, // URL simulada
        fechaCarga: new Date(),
    };
    
    setActividades(prevActividades => 
        prevActividades.map(act => 
            act.id === currentActividadSoporte.id 
                ? { ...act, soportes: [...(act.soportes || []), newSoporte] } 
                : act
        )
    );
    
    setCurrentActividadSoporte(prevCurrent => 
        prevCurrent ? { ...prevCurrent, soportes: [...(prevCurrent.soportes || []), newSoporte] } : null
    );

    setArchivoSoporte(null); 
    // No cerrar el modal aquí para permitir múltiples cargas o ver la lista actualizada
  };
  
  const handleDeleteSoporte = (soporteId: string) => {
    if (!currentActividadSoporte) return;
    
    setActividades(prevActividades => 
        prevActividades.map(act => 
            act.id === currentActividadSoporte.id 
                ? { ...act, soportes: (act.soportes || []).filter(s => s.id !== soporteId) } 
                : act
        )
    );

    setCurrentActividadSoporte(prevCurrent => 
        prevCurrent ? { ...prevCurrent, soportes: (prevCurrent.soportes || []).filter(s => s.id !== soporteId) } : null
    );
    console.log("Soporte eliminado:", soporteId);
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Actividades de Bienestar
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Registra y administra eventos, talleres y otras actividades organizadas por Bienestar.
      </p>

       {/* Formulario */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
           {editingActividadId ? "Editar Actividad" : "Registrar Nueva Actividad"}
         </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
               <FormField
                 control={form.control}
                 name="tipoActividad"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Tipo</FormLabel>
                     <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un tipo</SelectItem>
                          {tiposActividadBienestar.filter(t => t && t.trim() !== "").map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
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
             <FormField
                 control={form.control}
                 name="responsableRef"
                 render={({ field }) => (
                    <FormItem>
                    <FormLabel>Responsable</FormLabel>
                    <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona responsable" /></SelectTrigger></FormControl>
                        <SelectContent>
                        <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un responsable</SelectItem>
                        {usuariosMock.filter(u => u.id && u.id.trim() !== "").map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                 )}
                />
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
            
            <FormField
                control={form.control}
                name="publicoObjetivo"
                render={() => (
                    <FormItem>
                        <div className="mb-4">
                            <FormLabel className="text-base">Público Objetivo</FormLabel>
                            <FormDescription>
                                Selecciona a quién(es) está dirigida esta actividad.
                            </FormDescription>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
                        {publicoObjetivoOptions.filter(opt => opt.id && opt.id.trim() !== "").map((item) => (
                            <FormField
                            key={item.id}
                            control={form.control}
                            name="publicoObjetivo"
                            render={({ field }) => {
                                return (
                                <FormItem
                                    key={item.id}
                                    className="flex flex-row items-center space-x-3 space-y-0"
                                >
                                    <FormControl>
                                    <Checkbox
                                        checked={field.value?.includes(item.label)}
                                        onCheckedChange={(checked) => {
                                        return checked
                                            ? field.onChange([...(field.value || []), item.label])
                                            : field.onChange(
                                                (field.value || [])?.filter(
                                                (value) => value !== item.label
                                                )
                                            )
                                        }}
                                    />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                    {item.label}
                                    </FormLabel>
                                </FormItem>
                                )
                            }}
                            />
                        ))}
                        </div>
                        <FormMessage />
                    </FormItem>
                )}
            />

            {publicoSeleccionado?.includes("Otros") && (
                 <FormField
                    control={form.control}
                    name="otrosPublicoEspecificar"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Especificar Otros (Público)</FormLabel>
                        <FormControl>
                        <Input placeholder="Ej: Familias del personal, Comunidad local" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            )}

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
               <TableHead>Tipo</TableHead>
               <TableHead>Fecha</TableHead>
               <TableHead>Responsable</TableHead>
               <TableHead>Público Objetivo</TableHead>
               <TableHead>Soportes</TableHead>
               <TableHead>Acciones</TableHead>
             </TableRow>
           </TableHeader>
           <TableBody>
             {actividades.map((actividad) => {
                  const responsable = usuariosMock.find(u => u.id === actividad.responsableRef);
                  let publicoDisplay = actividad.publicoObjetivo?.join(', ') || "-";
                  if (actividad.publicoObjetivo?.includes("Otros") && actividad.otrosPublicoEspecificar) {
                    publicoDisplay = publicoDisplay.replace("Otros", `Otros (${actividad.otrosPublicoEspecificar})`);
                  }
                  return (
                    <TableRow key={actividad.id}>
                      <TableCell>{actividad.nombreActividad}</TableCell>
                      <TableCell>{actividad.tipoActividad}</TableCell>
                      <TableCell>{actividad.fechaRealizacion instanceof Date ? format(actividad.fechaRealizacion, "P", { locale: es }) : 'Fecha inválida'}</TableCell>
                      <TableCell>{responsable?.nombre || "N/A"}</TableCell>
                      <TableCell>{publicoDisplay}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleOpenUploadModal(actividad)}>
                            Gestionar ({(actividad.soportes || []).length})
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
          {actividades.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay actividades de bienestar registradas.</p>}
       </div>

        {/* Modal para Cargar Soportes */}
        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Gestionar Soportes para: {currentActividadSoporte?.nombreActividad}</DialogTitle>
                    <DialogDescription>
                        Carga o elimina archivos (PDF, Imágenes, etc.) como evidencia para esta actividad.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="archivo-soporte-bienestar" className="text-right col-span-1">Archivo</Label>
                        <Input id="archivo-soporte-bienestar" type="file" onChange={handleFileChange} className="col-span-3" />
                    </div>
                     <Button onClick={handleUploadSoporte} disabled={!archivoSoporte || !currentActividadSoporte}>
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

