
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

// Mock data
const usuariosMock = [ // Personal responsable interno
    { id: "usr8", nombre: "Oficina Rel. Int." },
    { id: "usr1", nombre: "Juan Pérez" },
];
const tiposActividadIntlCasa = ['Conferencia Visitante', 'Taller Virtual Internacional', 'Seminario Internacional', 'Evento Cultural Internacional', 'Clase Espejo', 'Otro'] as const;

interface Soporte {
    id: string;
    nombreArchivo: string;
    urlArchivo: string; // Simulado
    fechaCarga: Date;
}

const formSchema = z.object({
  nombreActividad: z.string().min(3, { message: "El nombre es requerido." }),
  tipoActividad: z.enum(tiposActividadIntlCasa, { required_error: "Selecciona el tipo." }),
  fechaRealizacion: z.date({ required_error: "La fecha es requerida." }),
  responsableRef: z.string().min(1, { message: "Selecciona un responsable." }),
  descripcion: z.string().optional(),
  entidadExternaInvolucrada: z.string().optional(),
  paisOrigenEntidad: z.string().optional(),
});

type ActividadIntlCasa = z.infer<typeof formSchema> & { 
    id: string;
    soportes?: Soporte[];
};

const GestionActividadesPage = () => {
  const [actividades, setActividades] = useState<ActividadIntlCasa[]>([]);
  const [editingActividadId, setEditingActividadId] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [currentActividadSoporte, setCurrentActividadSoporte] = useState<ActividadIntlCasa | null>(null);
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreActividad: "",
      tipoActividad: undefined,
      fechaRealizacion: undefined,
      responsableRef: "--PLACEHOLDER--",
      descripcion: "",
      entidadExternaInvolucrada: "",
      paisOrigenEntidad: "",
    },
  });

  useEffect(() => {
    // Cargar actividades iniciales (simulado)
    const mockActividades: ActividadIntlCasa[] = [
      { id: "actIntl1", nombreActividad: "Conferencia Dr. Smith sobre IA", tipoActividad: "Conferencia Visitante", fechaRealizacion: new Date(2024, 3, 10), responsableRef: "usr1", entidadExternaInvolucrada: "MIT", paisOrigenEntidad: "Estados Unidos", descripcion: "Charla para estudiantes de Ing. Sistemas.", soportes: [] },
      { id: "actIntl2", nombreActividad: "Taller Virtual Cooperación Sur-Sur", tipoActividad: "Taller Virtual Internacional", fechaRealizacion: new Date(2024, 4, 5), responsableRef: "usr8", entidadExternaInvolucrada: "Universidad de Buenos Aires", paisOrigenEntidad: "Argentina", soportes: [{id: "sopIntl1", nombreArchivo: "grabacion_taller.mp4", urlArchivo: "#", fechaCarga: new Date()}] },
    ];
    setActividades(mockActividades);
  }, []);

  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingActividadId) {
       setActividades(prev => prev.map(a => a.id === editingActividadId ? { ...a, ...values } : a)); // Preserve soportes
       setEditingActividadId(null);
       console.log("Actividad Intl. en Casa editada:", { ...values, id: editingActividadId });
     } else {
       const newActividadId = `actIntl${Date.now()}`;
       const newActividad: ActividadIntlCasa = { ...values, id: newActividadId, soportes: [] };
       setActividades(prev => [newActividad, ...prev]);
       console.log("Actividad Intl. en Casa creada:", newActividad);
     }
     form.reset({
        nombreActividad: "",
        tipoActividad: undefined,
        fechaRealizacion: undefined,
        responsableRef: "--PLACEHOLDER--",
        descripcion: "",
        entidadExternaInvolucrada: "",
        paisOrigenEntidad: "",
     });
  }

  const handleEdit = (actividad: ActividadIntlCasa) => {
    setEditingActividadId(actividad.id);
    form.reset({
        ...actividad,
        fechaRealizacion: actividad.fechaRealizacion instanceof Date ? actividad.fechaRealizacion : new Date(actividad.fechaRealizacion),
        responsableRef: actividad.responsableRef || "--PLACEHOLDER--",
        tipoActividad: actividad.tipoActividad || undefined,
    });
  };

  const handleDelete = (id: string) => {
     setActividades(prev => prev.filter(a => a.id !== id));
     console.log("Actividad Intl. en Casa eliminada:", id);
     if (id === editingActividadId) {
        setEditingActividadId(null);
        form.reset({
            nombreActividad: "",
            tipoActividad: undefined,
            fechaRealizacion: undefined,
            responsableRef: "--PLACEHOLDER--",
            descripcion: "",
            entidadExternaInvolucrada: "",
            paisOrigenEntidad: "",
        });
     }
  };

  const handleCancelEdit = () => {
    setEditingActividadId(null);
    form.reset({
        nombreActividad: "",
        tipoActividad: undefined,
        fechaRealizacion: undefined,
        responsableRef: "--PLACEHOLDER--",
        descripcion: "",
        entidadExternaInvolucrada: "",
        paisOrigenEntidad: "",
    });
  };

  const handleOpenUploadModal = (actividad: ActividadIntlCasa) => {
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
        urlArchivo: `#simulated-url/intl-act/${archivoSoporte.name}`, // URL simulada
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
        Gestión de Actividades de Internacionalización en Casa
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Registra eventos, conferencias y otras actividades con componente internacional realizadas en la institución.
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
                       <Input placeholder="Ej: Seminario sobre OTAN" {...field} />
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
                          {tiposActividadIntlCasa.filter(t => t && t.trim() !== "").map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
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
                    <FormLabel>Responsable Interno</FormLabel>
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
                     <Textarea placeholder="Detalles de la actividad, público objetivo..." {...field} />
                   </FormControl>
                   <FormMessage />
                 </FormItem>
               )}
             />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <FormField
                     control={form.control}
                     name="entidadExternaInvolucrada"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Entidad Externa Involucrada (Opcional)</FormLabel>
                         <FormControl>
                           <Input placeholder="Nombre de la organización/institución" {...field} />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
                   <FormField
                     control={form.control}
                     name="paisOrigenEntidad"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>País Origen Entidad (Opcional)</FormLabel>
                         <FormControl>
                           <Input placeholder="País" {...field} />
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
               <TableHead>Tipo</TableHead>
               <TableHead>Fecha</TableHead>
               <TableHead>Entidad Externa</TableHead>
               <TableHead>País Origen</TableHead>
               <TableHead>Soportes</TableHead>
               <TableHead>Acciones</TableHead>
             </TableRow>
           </TableHeader>
           <TableBody>
             {actividades.map((actividad) => (
                    <TableRow key={actividad.id}>
                      <TableCell>{actividad.nombreActividad}</TableCell>
                      <TableCell>{actividad.tipoActividad}</TableCell>
                      <TableCell>{actividad.fechaRealizacion instanceof Date ? format(actividad.fechaRealizacion, "P", { locale: es }) : 'Fecha inválida'}</TableCell>
                      <TableCell>{actividad.entidadExternaInvolucrada || "-"}</TableCell>
                      <TableCell>{actividad.paisOrigenEntidad || "-"}</TableCell>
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
                  ))}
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
                        Carga o elimina archivos (PDF, Imágenes, etc.) como evidencia para esta actividad.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="archivo-soporte-intl" className="text-right col-span-1">Archivo</Label>
                        <Input id="archivo-soporte-intl" type="file" onChange={handleFileChange} className="col-span-3" />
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

    