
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
import { cn } from "@/lib/utils";

// Mock data - replace with actual data fetching
const usuariosMock = [ // Estudiantes, Docentes, Personal
    { id: "usr1", nombre: "Juan Pérez (Docente)" },
    { id: "usr3", nombre: "Carlos López (Estudiante)" },
    { id: "usr5", nombre: "Luisa Martínez (Docente)" },
    { id: "usr9", nombre: "Pedro Ramirez (Estudiante)" },
];
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
];
const conveniosMock = [ // Para vincular movilidad a un convenio
    { id: "convInt1", nombre: "Intercambio Académico Uni Andes" },
    { id: "convInt2", nombre: "Cooperación West Point" },
];
const tiposMovilidad = ['Estudiante Entrante', 'Estudiante Saliente', 'Docente Entrante', 'Docente Saliente', 'Personal Entrante', 'Personal Saliente'];
const objetivosMovilidad = ['Estudio Semestral', 'Doble Titulación', 'Pasantía Investigación', 'Estancia Docente', 'Curso Corto', 'Evento Académico', 'Gestión Administrativa', 'Otro'];

interface SoporteMovilidad {
    id: string;
    nombreArchivo: string;
    urlArchivo: string; // Simulado
    fechaCarga: Date;
}

const formSchema = z.object({
  usuarioRef: z.string().min(1, { message: "Selecciona la persona." }),
  tipoMovilidad: z.string().min(1, { message: "Selecciona el tipo de movilidad." }),
  institucionDestinoOrigen: z.string().min(3, {message: "Indica la institución."}),
  convenioId: z.string().optional(), 
  paisDestinoOrigen: z.string().min(2, {message: "Indica el país."}),
  fechaInicio: z.date({ required_error: "Fecha de inicio requerida." }),
  fechaFin: z.date({ required_error: "Fecha de fin requerida." }),
  programaRef: z.string().min(1, { message: "Selecciona el programa del usuario." }),
  objetivoMovilidad: z.string().min(1, { message: "Selecciona el objetivo." }),
});

type MovilidadAcademica = z.infer<typeof formSchema> & { 
    id: string;
    soportes?: SoporteMovilidad[];
};

const SeguimientoMovilidadPage = () => {
  const [movilidades, setMovilidades] = useState<MovilidadAcademica[]>([]);
  const [editingMovilidadId, setEditingMovilidadId] = useState<string | null>(null);
  const [filterTipo, setFilterTipo] = useState<string>("none");
  const [filterPrograma, setFilterPrograma] = useState<string>("none");
  const [filterPais, setFilterPais] = useState("");

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [currentMovilidadSoporte, setCurrentMovilidadSoporte] = useState<MovilidadAcademica | null>(null);
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      usuarioRef: "--PLACEHOLDER--",
      tipoMovilidad: "--PLACEHOLDER--",
      institucionDestinoOrigen: "",
      convenioId: undefined,
      paisDestinoOrigen: "",
      fechaInicio: undefined,
      fechaFin: undefined,
      programaRef: "--PLACEHOLDER--",
      objetivoMovilidad: "--PLACEHOLDER--",
    },
  });

  useEffect(() => {
    const mockMovilidades: MovilidadAcademica[] = [
      { id: "mov1", usuarioRef: "usr3", tipoMovilidad: "Estudiante Saliente", institucionDestinoOrigen: "Universidad Politécnica de Madrid", paisDestinoOrigen: "España", fechaInicio: new Date(2024, 7, 1), fechaFin: new Date(2024, 11, 15), programaRef: "prog1", objetivoMovilidad: "Estudio Semestral", convenioId: "convInt1", soportes: []},
      { id: "mov2", usuarioRef: "usr5", tipoMovilidad: "Docente Entrante", institucionDestinoOrigen: "United States Military Academy", paisDestinoOrigen: "Estados Unidos", fechaInicio: new Date(2024, 4, 1), fechaFin: new Date(2024, 4, 30), programaRef: "prog2", objetivoMovilidad: "Estancia Docente", convenioId: "convInt2", soportes: [{id: "sopM1", nombreArchivo: "carta_invitacion.pdf", urlArchivo:"#", fechaCarga: new Date()}]},
    ];
    setMovilidades(mockMovilidades);
  }, []);

   const filteredMovilidades = movilidades.filter(m =>
       (filterTipo === "none" || m.tipoMovilidad === filterTipo) &&
       (filterPrograma === "none" || m.programaRef === filterPrograma) &&
       (!filterPais || m.paisDestinoOrigen.toLowerCase().includes(filterPais.toLowerCase()))
   ).sort((a, b) => b.fechaInicio.getTime() - a.fechaInicio.getTime());


  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingMovilidadId) {
       setMovilidades(prev => prev.map(m => m.id === editingMovilidadId ? { ...m, ...values } : m)); // Preserve soportes
       setEditingMovilidadId(null);
       console.log("Movilidad editada:", { ...values, id: editingMovilidadId });
     } else {
       const newMovilidadId = `mov${Date.now()}`;
       const newMovilidad: MovilidadAcademica = { ...values, id: newMovilidadId, soportes: [] };
       setMovilidades(prev => [newMovilidad, ...prev]);
       console.log("Movilidad registrada:", newMovilidad);
     }
     form.reset({
        usuarioRef: "--PLACEHOLDER--",
        tipoMovilidad: "--PLACEHOLDER--",
        institucionDestinoOrigen: "",
        convenioId: undefined,
        paisDestinoOrigen: "",
        fechaInicio: undefined,
        fechaFin: undefined,
        programaRef: "--PLACEHOLDER--",
        objetivoMovilidad: "--PLACEHOLDER--",
     });
  }

  const handleEdit = (movilidad: MovilidadAcademica) => {
    setEditingMovilidadId(movilidad.id);
     form.reset({
        ...movilidad,
        fechaInicio: movilidad.fechaInicio instanceof Date ? movilidad.fechaInicio : new Date(movilidad.fechaInicio),
        fechaFin: movilidad.fechaFin instanceof Date ? movilidad.fechaFin : new Date(movilidad.fechaFin),
        usuarioRef: movilidad.usuarioRef || "--PLACEHOLDER--",
        tipoMovilidad: movilidad.tipoMovilidad || "--PLACEHOLDER--",
        programaRef: movilidad.programaRef || "--PLACEHOLDER--",
        objetivoMovilidad: movilidad.objetivoMovilidad || "--PLACEHOLDER--",
    });
  };

  const handleDelete = (id: string) => {
     setMovilidades(prev => prev.filter(m => m.id !== id));
     console.log("Movilidad eliminada:", id);
     if (id === editingMovilidadId) {
        setEditingMovilidadId(null);
        form.reset({
            usuarioRef: "--PLACEHOLDER--",
            tipoMovilidad: "--PLACEHOLDER--",
            institucionDestinoOrigen: "",
            convenioId: undefined,
            paisDestinoOrigen: "",
            fechaInicio: undefined,
            fechaFin: undefined,
            programaRef: "--PLACEHOLDER--",
            objetivoMovilidad: "--PLACEHOLDER--",
        });
     }
  };

  const handleCancelEdit = () => {
    setEditingMovilidadId(null);
    form.reset({
        usuarioRef: "--PLACEHOLDER--",
        tipoMovilidad: "--PLACEHOLDER--",
        institucionDestinoOrigen: "",
        convenioId: undefined,
        paisDestinoOrigen: "",
        fechaInicio: undefined,
        fechaFin: undefined,
        programaRef: "--PLACEHOLDER--",
        objetivoMovilidad: "--PLACEHOLDER--",
    });
  };

  const handleOpenUploadModal = (movilidad: MovilidadAcademica) => {
    setCurrentMovilidadSoporte(movilidad);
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
    if (!archivoSoporte || !currentMovilidadSoporte) return;
    console.log("Simulando carga de:", archivoSoporte.name, "para movilidad:", currentMovilidadSoporte.id);
    
    await new Promise(resolve => setTimeout(resolve, 1000)); 
    const newSoporte: SoporteMovilidad = {
        id: `sopM-${Date.now()}`,
        nombreArchivo: archivoSoporte.name,
        urlArchivo: `#simulated-url/movilidad/${archivoSoporte.name}`, 
        fechaCarga: new Date(),
    };
    
    setMovilidades(prevMovilidades => 
        prevMovilidades.map(mov => 
            mov.id === currentMovilidadSoporte.id 
                ? { ...mov, soportes: [...(mov.soportes || []), newSoporte] } 
                : mov
        )
    );
    
    setCurrentMovilidadSoporte(prevCurrent => 
        prevCurrent ? { ...prevCurrent, soportes: [...(prevCurrent.soportes || []), newSoporte] } : null
    );

    setArchivoSoporte(null); 
  };
  
  const handleDeleteSoporte = (soporteId: string) => {
    if (!currentMovilidadSoporte) return;
    
    setMovilidades(prevMovilidades => 
        prevMovilidades.map(mov => 
            mov.id === currentMovilidadSoporte.id 
                ? { ...mov, soportes: (mov.soportes || []).filter(s => s.id !== soporteId) } 
                : mov
        )
    );

    setCurrentMovilidadSoporte(prevCurrent => 
        prevCurrent ? { ...prevCurrent, soportes: (prevCurrent.soportes || []).filter(s => s.id !== soporteId) } : null
    );
    console.log("Soporte de movilidad eliminado:", soporteId);
  };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Seguimiento a la Movilidad Académica
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Registra y consulta la movilidad entrante y saliente de estudiantes, docentes y personal.
      </p>

       {/* Formulario */}
       <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
          <h2 className="text-xl font-semibold mb-4">
            {editingMovilidadId ? "Editar Registro de Movilidad" : "Registrar Nueva Movilidad"}
          </h2>
          <Form {...form}>
           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <FormField
                         control={form.control}
                         name="usuarioRef"
                         render={({ field }) => (
                         <FormItem>
                             <FormLabel>Persona</FormLabel>
                             <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                             <FormControl><SelectTrigger><SelectValue placeholder="Selecciona estudiante/docente/personal" /></SelectTrigger></FormControl>
                             <SelectContent>
                              <SelectItem value="--PLACEHOLDER--" disabled>Selecciona una persona</SelectItem>
                                 {usuariosMock.filter(u => u.id && u.id.trim() !== "").map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
                             </SelectContent>
                             </Select>
                             <FormMessage />
                         </FormItem>
                         )}
                     />
                     <FormField
                         control={form.control}
                         name="tipoMovilidad"
                         render={({ field }) => (
                         <FormItem>
                             <FormLabel>Tipo de Movilidad</FormLabel>
                             <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                             <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el tipo" /></SelectTrigger></FormControl>
                             <SelectContent>
                              <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un tipo</SelectItem>
                                 {tiposMovilidad.filter(tipo => tipo && tipo.trim() !== "").map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                             </SelectContent>
                             </Select>
                             <FormMessage />
                         </FormItem>
                         )}
                     />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <FormField
                         control={form.control}
                         name="institucionDestinoOrigen"
                         render={({ field }) => (
                         <FormItem>
                             <FormLabel>Institución Destino/Origen</FormLabel>
                             <FormControl><Input placeholder="Nombre de la institución" {...field} /></FormControl>
                             <FormMessage />
                         </FormItem>
                         )}
                     />
                     <FormField
                         control={form.control}
                         name="convenioId"
                         render={({ field }) => (
                         <FormItem>
                             <FormLabel>Convenio Asociado (Opcional)</FormLabel>
                             <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"}>
                             <FormControl><SelectTrigger><SelectValue placeholder="Selecciona convenio" /></SelectTrigger></FormControl>
                             <SelectContent>
                                 <SelectItem value="--PLACEHOLDER--" disabled>Ninguno</SelectItem>
                                 {conveniosMock.filter(conv => conv.id && conv.id.trim() !== "").map(conv => <SelectItem key={conv.id} value={conv.id}>{conv.nombre}</SelectItem>)}
                             </SelectContent>
                             </Select>
                             <FormMessage />
                         </FormItem>
                         )}
                     />
                      <FormField
                         control={form.control}
                         name="paisDestinoOrigen"
                         render={({ field }) => (
                         <FormItem>
                             <FormLabel>País Destino/Origen</FormLabel>
                             <FormControl><Input placeholder="País" {...field} /></FormControl>
                             <FormMessage />
                         </FormItem>
                         )}
                     />
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <FormField
                        control={form.control}
                        name="fechaInicio"
                        render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Fecha de Inicio</FormLabel>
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
                    <FormField
                        control={form.control}
                        name="fechaFin"
                        render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Fecha de Fin</FormLabel>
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
                             <FormLabel>Programa Académico (Usuario)</FormLabel>
                             <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                             <FormControl><SelectTrigger><SelectValue placeholder="Selecciona programa" /></SelectTrigger></FormControl>
                             <SelectContent>
                              <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un programa</SelectItem>
                                 {programasEducativosMock.filter(prog => prog.id && prog.id.trim() !== "").map(prog => <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>)}
                             </SelectContent>
                             </Select>
                             <FormMessage />
                         </FormItem>
                         )}
                     />
                      <FormField
                         control={form.control}
                         name="objetivoMovilidad"
                         render={({ field }) => (
                         <FormItem>
                             <FormLabel>Objetivo Principal</FormLabel>
                             <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                             <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el objetivo" /></SelectTrigger></FormControl>
                             <SelectContent>
                              <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un objetivo</SelectItem>
                                 {objetivosMovilidad.filter(obj => obj && obj.trim() !== "").map(obj => <SelectItem key={obj} value={obj}>{obj}</SelectItem>)}
                             </SelectContent>
                             </Select>
                             <FormMessage />
                         </FormItem>
                         )}
                     />
                 </div>

                <div className="flex justify-end gap-3">
                    {editingMovilidadId && (
                        <Button type="button" variant="outline" onClick={handleCancelEdit}>
                        Cancelar Edición
                        </Button>
                    )}
                    <Button type="submit">
                        {editingMovilidadId ? "Guardar Cambios" : "Registrar Movilidad"}
                    </Button>
                </div>
            </form>
          </Form>
        </div>

        {/* Filtros y Tabla */}
        <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Registros de Movilidad</h2>
            <div className="mb-4 p-4 border rounded-lg bg-card shadow-sm flex flex-wrap items-end gap-4">
                 <h3 className="w-full text-lg font-medium mb-2">Filtrar Registros</h3>
                 <div className="min-w-[180px]">
                     <Label>Tipo Movilidad</Label>
                      <Select onValueChange={setFilterTipo} value={filterTipo}>
                         <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                         <SelectContent>
                             <SelectItem value="none">Todos</SelectItem>
                             {tiposMovilidad.filter(tipo => tipo && tipo.trim() !== "").map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                         </SelectContent>
                     </Select>
                 </div>
                  <div className="min-w-[180px]">
                      <Label>Programa Académico</Label>
                      <Select onValueChange={setFilterPrograma} value={filterPrograma}>
                         <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                         <SelectContent>
                             <SelectItem value="none">Todos</SelectItem>
                             {programasEducativosMock.filter(prog => prog.id && prog.id.trim() !== "").map(prog => <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>)}
                         </SelectContent>
                     </Select>
                 </div>
                  <div className="min-w-[180px]">
                      <Label>País</Label>
                      <Input placeholder="Filtrar por país..." value={filterPais} onChange={e => setFilterPais(e.target.value)} />
                 </div>
                 <Button variant="outline" onClick={() => { setFilterTipo("none"); setFilterPrograma("none"); setFilterPais(""); }}>
                     Limpiar Filtros
                 </Button>
            </div>

             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Persona</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Institución</TableHead>
                        <TableHead>País</TableHead>
                        <TableHead>Periodo</TableHead>
                        <TableHead>Objetivo</TableHead>
                        <TableHead>Soportes</TableHead>
                        <TableHead>Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                 <TableBody>
                    {filteredMovilidades.map((mov) => {
                        const usuario = usuariosMock.find(u => u.id === mov.usuarioRef);
                        return (
                            <TableRow key={mov.id}>
                                <TableCell>{usuario?.nombre || "N/A"}</TableCell>
                                <TableCell>{mov.tipoMovilidad}</TableCell>
                                <TableCell>{mov.institucionDestinoOrigen}</TableCell>
                                <TableCell>{mov.paisDestinoOrigen}</TableCell>
                                <TableCell>{mov.fechaInicio instanceof Date ? format(mov.fechaInicio, "P", { locale: es }) : 'Fecha inválida'} - {mov.fechaFin instanceof Date ? format(mov.fechaFin, "P", { locale: es }) : 'Fecha inválida'}</TableCell>
                                <TableCell>{mov.objetivoMovilidad}</TableCell>
                                <TableCell>
                                    <Button variant="outline" size="sm" onClick={() => handleOpenUploadModal(mov)}>
                                        Gestionar ({(mov.soportes || []).length})
                                    </Button>
                                </TableCell>
                                <TableCell className="space-x-1">
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(mov)} aria-label="Editar Registro">
                                    <FileEdit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(mov.id)} aria-label="Eliminar Registro">
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                     {filteredMovilidades.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={8} className="text-center text-muted-foreground">No se encontraron registros de movilidad con los filtros aplicados.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
             </Table>
         </div>

        {/* Modal para Cargar Soportes */}
        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Gestionar Soportes para Movilidad ID: {currentMovilidadSoporte?.id}</DialogTitle>
                    <DialogDescription>
                        Carga o elimina archivos (PDF, Imágenes, etc.) como evidencia para este registro de movilidad.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="archivo-soporte-movilidad" className="text-right col-span-1">Archivo</Label>
                        <Input id="archivo-soporte-movilidad" type="file" onChange={handleFileChange} className="col-span-3" />
                    </div>
                     <Button onClick={handleUploadSoporte} disabled={!archivoSoporte || !currentMovilidadSoporte}>
                        <Upload className="mr-2 h-4 w-4" /> Subir Soporte
                    </Button>

                    <div className="mt-4">
                        <h4 className="text-md font-medium mb-2">Soportes Cargados:</h4>
                        {(currentMovilidadSoporte?.soportes || []).length > 0 ? (
                            <Table>
                                <TableHeader><TableRow><TableHead>Nombre Archivo</TableHead><TableHead>Fecha Carga</TableHead><TableHead>Acción</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {currentMovilidadSoporte?.soportes?.map(soporte => (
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
                            <p className="text-sm text-muted-foreground">No hay soportes cargados para este registro de movilidad.</p>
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

export default SeguimientoMovilidadPage;

    