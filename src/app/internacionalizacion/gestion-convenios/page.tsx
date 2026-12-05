
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FileEdit, Trash2, CalendarIcon, Search, Upload, File as FileIcon } from "lucide-react"; // Added Upload and FileIcon
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Badge } from "@/components/ui/badge";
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label"; // Added Label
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
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
];
const usuariosMock = [ // Personal responsable interno
    { id: "usr8", nombre: "Oficina Rel. Int." },
    { id: "usr1", nombre: "Juan Pérez" },
];

interface SoporteConvenio {
    id: string;
    nombreArchivo: string;
    urlArchivo: string; // Simulado
    fechaCarga: Date;
}

const formSchema = z.object({
  nombreConvenio: z.string().min(3, { message: "El nombre es requerido." }),
  entidadExterna: z.string().min(3, { message: "La entidad es requerida." }),
  pais: z.string().min(2, {message: "El país es requerido."}),
  fechaFirma: z.date({ required_error: "La fecha de firma es requerida." }),
  fechaVencimiento: z.date({ required_error: "La fecha de vencimiento es requerida." }),
  objetoConvenio: z.string().optional(),
  programaRefs: z.array(z.string()).min(1, { message: "Selecciona al menos un programa/unidad." }),
  responsableInternoRef: z.string().min(1, { message: "Selecciona un responsable interno." }),
});

type ConvenioInternacional = z.infer<typeof formSchema> & { 
    id: string;
    soportes?: SoporteConvenio[];
};

const GestionConveniosPage = () => {
  const [convenios, setConvenios] = useState<ConvenioInternacional[]>([]);
  const [editingConvenioId, setEditingConvenioId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [currentConvenioSoporte, setCurrentConvenioSoporte] = useState<ConvenioInternacional | null>(null);
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreConvenio: "",
      entidadExterna: "",
      pais: "",
      fechaFirma: undefined,
      fechaVencimiento: undefined,
      objetoConvenio: "",
      programaRefs: [],
      responsableInternoRef: "--PLACEHOLDER--",
    },
  });

  useEffect(() => {
    const mockConvenios: ConvenioInternacional[] = [
      { id: "convInt1", nombreConvenio: "Intercambio Académico Uni Andes", entidadExterna: "Universidad de los Andes", pais: "Colombia", fechaFirma: new Date(2023, 1, 1), fechaVencimiento: new Date(2026, 0, 31), objetoConvenio: "Movilidad estudiantil pregrado.", programaRefs: ["prog1"], responsableInternoRef: "usr8", soportes: [{id: "sopC1", nombreArchivo: "convenio_uni_andes.pdf", urlArchivo: "#", fechaCarga: new Date()}]},
      { id: "convInt2", nombreConvenio: "Cooperación West Point", entidadExterna: "United States Military Academy", pais: "Estados Unidos", fechaFirma: new Date(2022, 8, 15), fechaVencimiento: new Date(2025, 8, 14), objetoConvenio: "Intercambio docente y proyectos conjuntos.", programaRefs: ["prog2"], responsableInternoRef: "usr1", soportes: [] },
    ];
    setConvenios(mockConvenios);
  }, []);

   const filteredConvenios = convenios.filter(c =>
        c.nombreConvenio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.entidadExterna.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.pais.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.nombreConvenio.localeCompare(b.nombreConvenio));

  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingConvenioId) {
       setConvenios(prev => prev.map(c => c.id === editingConvenioId ? { ...c, ...values } : c)); // Preserve soportes
       setEditingConvenioId(null);
       console.log("Convenio Internacional editado:", { ...values, id: editingConvenioId });
     } else {
       const newConvenioId = `convInt${convenios.length + 1}`;
       const newConvenio: ConvenioInternacional = { ...values, id: newConvenioId, soportes: [] };
       setConvenios(prev => [newConvenio, ...prev]);
       console.log("Convenio Internacional creado:", newConvenio);
     }
     form.reset({
        nombreConvenio: "",
        entidadExterna: "",
        pais: "",
        fechaFirma: undefined,
        fechaVencimiento: undefined,
        objetoConvenio: "",
        programaRefs: [],
        responsableInternoRef: "--PLACEHOLDER--",
     });
  }

  const handleEdit = (convenio: ConvenioInternacional) => {
    setEditingConvenioId(convenio.id);
     form.reset({
        ...convenio,
        fechaFirma: convenio.fechaFirma instanceof Date ? convenio.fechaFirma : new Date(convenio.fechaFirma),
        fechaVencimiento: convenio.fechaVencimiento instanceof Date ? convenio.fechaVencimiento : new Date(convenio.fechaVencimiento),
    });
  };

  const handleDelete = (id: string) => {
     setConvenios(prev => prev.filter(c => c.id !== id));
     console.log("Convenio Internacional eliminado:", id);
     if (id === editingConvenioId) {
        setEditingConvenioId(null);
        form.reset({
            nombreConvenio: "",
            entidadExterna: "",
            pais: "",
            fechaFirma: undefined,
            fechaVencimiento: undefined,
            objetoConvenio: "",
            programaRefs: [],
            responsableInternoRef: "--PLACEHOLDER--",
        });
     }
  };

  const handleCancelEdit = () => {
    setEditingConvenioId(null);
    form.reset({
        nombreConvenio: "",
        entidadExterna: "",
        pais: "",
        fechaFirma: undefined,
        fechaVencimiento: undefined,
        objetoConvenio: "",
        programaRefs: [],
        responsableInternoRef: "--PLACEHOLDER--",
    });
  };

   const isVigente = (fechaVencimiento: Date) => {
      return new Date() <= fechaVencimiento;
  };

  const handleOpenUploadModalConvenio = (convenio: ConvenioInternacional) => {
    setCurrentConvenioSoporte(convenio);
    setIsUploadModalOpen(true);
    setArchivoSoporte(null);
  };

  const handleFileChangeConvenio = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setArchivoSoporte(event.target.files[0]);
    } else {
      setArchivoSoporte(null);
    }
  };

  const handleUploadSoporteConvenio = async () => {
    if (!archivoSoporte || !currentConvenioSoporte) return;
    console.log("Simulando carga de:", archivoSoporte.name, "para convenio:", currentConvenioSoporte.nombreConvenio);
    
    await new Promise(resolve => setTimeout(resolve, 1000)); 
    const newSoporte: SoporteConvenio = {
        id: `sopC-${Date.now()}`,
        nombreArchivo: archivoSoporte.name,
        urlArchivo: `#simulated-url/convenios/${archivoSoporte.name}`,
        fechaCarga: new Date(),
    };
    
    setConvenios(prevConvenios => 
        prevConvenios.map(conv => 
            conv.id === currentConvenioSoporte.id 
                ? { ...conv, soportes: [...(conv.soportes || []), newSoporte] } 
                : conv
        )
    );
    
    setCurrentConvenioSoporte(prevCurrent => 
        prevCurrent ? { ...prevCurrent, soportes: [...(prevCurrent.soportes || []), newSoporte] } : null
    );

    setArchivoSoporte(null); 
  };
  
  const handleDeleteSoporteConvenio = (soporteId: string) => {
    if (!currentConvenioSoporte) return;
    
    setConvenios(prevConvenios => 
        prevConvenios.map(conv => 
            conv.id === currentConvenioSoporte.id 
                ? { ...conv, soportes: (conv.soportes || []).filter(s => s.id !== soporteId) } 
                : conv
        )
    );

    setCurrentConvenioSoporte(prevCurrent => 
        prevCurrent ? { ...prevCurrent, soportes: (prevCurrent.soportes || []).filter(s => s.id !== soporteId) } : null
    );
    console.log("Soporte de convenio eliminado:", soporteId);
  };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Convenios Internacionales
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Administra los convenios con instituciones y organizaciones extranjeras.
      </p>

       {/* Formulario */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
           {editingConvenioId ? "Editar Convenio" : "Registrar Nuevo Convenio"}
         </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
                control={form.control}
                name="nombreConvenio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre/Identificador del Convenio</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Acuerdo Marco Universidad XYZ" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <FormField
                 control={form.control}
                 name="entidadExterna"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Entidad Externa</FormLabel>
                     <FormControl>
                       <Input placeholder="Nombre de la organización/institución" {...field} />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
               <FormField
                 control={form.control}
                 name="pais"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>País</FormLabel>
                     <FormControl>
                       <Input placeholder="País de la entidad" {...field} />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                    control={form.control}
                    name="fechaFirma"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha de Firma</FormLabel>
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
                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                 />
                 <FormField
                    control={form.control}
                    name="fechaVencimiento"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha de Vencimiento</FormLabel>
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
                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                 />
             </div>
             <FormField
               control={form.control}
               name="objetoConvenio"
               render={({ field }) => (
                 <FormItem>
                   <FormLabel>Objeto del Convenio (Opcional)</FormLabel>
                   <FormControl>
                     <Textarea placeholder="Describe el propósito, áreas de cooperación, etc." {...field} />
                   </FormControl>
                   <FormMessage />
                 </FormItem>
               )}
             />
               <FormField
                 control={form.control}
                 name="programaRefs"
                 render={() => (
                   <FormItem>
                     <FormLabel>Programa(s)/Unidad(es) Involucrada(s)</FormLabel>
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                       {programasEducativosMock.filter(prog => prog.id && prog.id.trim() !== "").map((prog) => (
                         <FormField
                           key={prog.id}
                           control={form.control}
                           name="programaRefs"
                           render={({ field }) => (
                             <FormItem key={prog.id} className="flex flex-row items-start space-x-3 space-y-0">
                               <FormControl>
                                 <Checkbox
                                   checked={field.value?.includes(prog.id)}
                                   onCheckedChange={(checked) => {
                                     return checked
                                       ? field.onChange([...(field.value || []), prog.id])
                                       : field.onChange((field.value || [])?.filter(v => v !== prog.id))
                                   }}
                                 />
                               </FormControl>
                               <FormLabel className="font-normal">{prog.nombre}</FormLabel>
                             </FormItem>
                           )}
                         />
                       ))}
                     </div>
                     <FormMessage />
                   </FormItem>
                 )}
               />
              <FormField
                     control={form.control}
                     name="responsableInternoRef"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Responsable Interno</FormLabel>
                         <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                           <FormControl><SelectTrigger><SelectValue placeholder="Selecciona responsable" /></SelectTrigger></FormControl>
                           <SelectContent>
                             <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un responsable</SelectItem>
                             {usuariosMock.filter(usr => usr.id && usr.id.trim() !== "").map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
                           </SelectContent>
                         </Select>
                         <FormMessage />
                       </FormItem>
                     )}
                />

             <div className="flex justify-end gap-3">
               {editingConvenioId && (
                 <Button type="button" variant="outline" onClick={handleCancelEdit}>
                   Cancelar Edición
                 </Button>
               )}
               <Button type="submit">
                 {editingConvenioId ? "Guardar Cambios" : "Registrar Convenio"}
               </Button>
             </div>
           </form>
         </Form>
       </div>

       <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Convenios Registrados</h2>
         <div className="mb-4 flex items-center gap-4">
             <Input
               placeholder="Buscar por nombre, entidad o país..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="max-w-sm"
             />
             <Search className="h-4 w-4 text-muted-foreground"/>
         </div>
         <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre Convenio</TableHead>
              <TableHead>Entidad Externa</TableHead>
              <TableHead>País</TableHead>
               <TableHead>Programas</TableHead>
              <TableHead>Vigencia</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Soportes</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
           <TableBody>
             {filteredConvenios.map((convenio) => {
                  const programasNombres = programasEducativosMock
                     .filter(p => convenio.programaRefs.includes(p.id))
                     .map(p => p.nombre)
                     .join(", ");
                 const vigente = isVigente(convenio.fechaVencimiento);
                 return (
                   <TableRow key={convenio.id}>
                     <TableCell>{convenio.nombreConvenio}</TableCell>
                     <TableCell>{convenio.entidadExterna}</TableCell>
                     <TableCell>{convenio.pais}</TableCell>
                     <TableCell>{programasNombres || "-"}</TableCell>
                     <TableCell>
                        {convenio.fechaFirma instanceof Date ? format(convenio.fechaFirma, "P", { locale: es }) : 'Fecha inválida'} - {convenio.fechaVencimiento instanceof Date ? format(convenio.fechaVencimiento, "P", { locale: es }) : 'Fecha inválida'}
                     </TableCell>
                      <TableCell>
                         <Badge variant={vigente ? "default" : "secondary"}>
                           {vigente ? "Vigente" : "Vencido"}
                         </Badge>
                     </TableCell>
                     <TableCell>
                        <Button variant="outline" size="sm" onClick={() => handleOpenUploadModalConvenio(convenio)}>
                            Gestionar ({(convenio.soportes || []).length})
                        </Button>
                      </TableCell>
                     <TableCell className="space-x-1">
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(convenio)} aria-label="Editar Convenio">
                         <FileEdit className="h-4 w-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete(convenio.id)} aria-label="Eliminar Convenio">
                         <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                     </TableCell>
                   </TableRow>
                 );
             })}
           </TableBody>
         </Table>
           {filteredConvenios.length === 0 && <p className="text-center text-muted-foreground mt-4">No se encontraron convenios.</p>}
       </div>

        {/* Modal para Cargar Soportes de Convenio */}
        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Gestionar Soportes para Convenio: {currentConvenioSoporte?.nombreConvenio}</DialogTitle>
                    <DialogDescription>
                        Carga o elimina archivos (PDF, etc.) como evidencia o documentación del convenio.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="archivo-soporte-convenio" className="text-right col-span-1">Archivo</Label>
                        <Input id="archivo-soporte-convenio" type="file" onChange={handleFileChangeConvenio} className="col-span-3" />
                    </div>
                     <Button onClick={handleUploadSoporteConvenio} disabled={!archivoSoporte || !currentConvenioSoporte}>
                        <Upload className="mr-2 h-4 w-4" /> Subir Soporte
                    </Button>

                    <div className="mt-4">
                        <h4 className="text-md font-medium mb-2">Soportes Cargados:</h4>
                        {(currentConvenioSoporte?.soportes || []).length > 0 ? (
                            <Table>
                                <TableHeader><TableRow><TableHead>Nombre Archivo</TableHead><TableHead>Fecha Carga</TableHead><TableHead>Acción</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {currentConvenioSoporte?.soportes?.map(soporte => (
                                        <TableRow key={soporte.id}>
                                            <TableCell>
                                                <a href={soporte.urlArchivo} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
                                                    <FileIcon className="h-4 w-4 mr-2" />{soporte.nombreArchivo}
                                                </a>
                                            </TableCell>
                                            <TableCell>{format(soporte.fechaCarga, "Pp", { locale: es })}</TableCell>
                                            <TableCell>
                                                <Button variant="destructive" size="sm" onClick={() => handleDeleteSoporteConvenio(soporte.id)}>Eliminar</Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-sm text-muted-foreground">No hay soportes cargados para este convenio.</p>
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

export default GestionConveniosPage;

    