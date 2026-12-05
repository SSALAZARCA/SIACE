
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FileEdit, Trash2, CalendarIcon, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox"; // Add missing imports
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

const formSchema = z.object({
  nombreConvenio: z.string().min(3, { message: "El nombre es requerido." }),
  entidadExterna: z.string().min(3, { message: "La entidad es requerida." }),
  fechaFirma: z.date({ required_error: "La fecha de firma es requerida." }),
  fechaVencimiento: z.date({ required_error: "La fecha de vencimiento es requerida." }),
  objetoConvenio: z.string().optional(),
  programaRefs: z.array(z.string()).min(1, { message: "Selecciona al menos un programa/unidad." }), // Puede aplicar a varios
});

type ConvenioExtension = z.infer<typeof formSchema> & { id: string };

const GestionConveniosPage = () => {
  const [convenios, setConvenios] = useState<ConvenioExtension[]>([]);
  const [editingConvenioId, setEditingConvenioId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreConvenio: "",
      entidadExterna: "",
      fechaFirma: undefined,
      fechaVencimiento: undefined,
      objetoConvenio: "",
      programaRefs: [],
    },
  });

  useEffect(() => {
    // Cargar convenios iniciales (simulado)
    const mockConvenios: ConvenioExtension[] = [
      { id: "convExt1", nombreConvenio: "Marco Cooperación Alcaldía Local", entidadExterna: "Alcaldía Local Sumapaz", fechaFirma: new Date(2023, 5, 1), fechaVencimiento: new Date(2025, 4, 30), objetoConvenio: "Desarrollo proyectos sociales conjuntos.", programaRefs: ["prog3"] },
      { id: "convExt2", nombreConvenio: "Prácticas Sociales Empresa XYZ", entidadExterna: "Empresa XYZ SAS", fechaFirma: new Date(2024, 0, 15), fechaVencimiento: new Date(2024, 11, 31), objetoConvenio: "Espacios de práctica para estudiantes.", programaRefs: ["prog1", "prog3"] },
    ];
    setConvenios(mockConvenios);
  }, []);

   // Filtrar convenios
   const filteredConvenios = convenios.filter(c =>
        c.nombreConvenio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.entidadExterna.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.nombreConvenio.localeCompare(b.nombreConvenio));

  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingConvenioId) {
       setConvenios(prev => prev.map(c => c.id === editingConvenioId ? { ...values, id: editingConvenioId } : c));
       setEditingConvenioId(null);
       console.log("Convenio de Extensión editado:", { ...values, id: editingConvenioId });
     } else {
       const newConvenioId = `convExt${convenios.length + 1}`;
       const newConvenio: ConvenioExtension = { ...values, id: newConvenioId };
       setConvenios(prev => [newConvenio, ...prev]);
       console.log("Convenio de Extensión creado:", newConvenio);
     }
     form.reset();
  }

  const handleEdit = (convenio: ConvenioExtension) => {
    setEditingConvenioId(convenio.id);
    form.reset({
        ...convenio,
        fechaFirma: convenio.fechaFirma instanceof Date ? convenio.fechaFirma : new Date(convenio.fechaFirma),
        fechaVencimiento: convenio.fechaVencimiento instanceof Date ? convenio.fechaVencimiento : new Date(convenio.fechaVencimiento),
    });
  };

  const handleDelete = (id: string) => {
     setConvenios(prev => prev.filter(c => c.id !== id));
     console.log("Convenio de Extensión eliminado:", id);
     if (id === editingConvenioId) {
        setEditingConvenioId(null);
        form.reset();
     }
  };

  const handleCancelEdit = () => {
    setEditingConvenioId(null);
    form.reset();
  };

  const isVigente = (fechaVencimiento: Date) => {
      return new Date() <= fechaVencimiento;
  };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Convenios de Extensión
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Administra los convenios establecidos para actividades de extensión y proyección social.
      </p>

      {/* Formulario */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
           {editingConvenioId ? "Editar Convenio" : "Registrar Nuevo Convenio"}
         </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="nombreConvenio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre/Identificador del Convenio</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Convenio Marco 001-2024" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                     <Textarea placeholder="Describe el propósito o alcance del convenio" {...field} />
                   </FormControl>
                   <FormMessage />
                 </FormItem>
               )}
             />
             {/* Selección múltiple de Programas/Unidades */}
              <FormField
                 control={form.control}
                 name="programaRefs"
                 render={() => ( // Field no se usa directamente aquí, se maneja en los checkboxes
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
                       {/* Añadir Unidades si es necesario */}
                     </div>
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

        {/* Búsqueda y Tabla de Convenios */}
       <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Convenios Registrados</h2>
         <div className="mb-4 flex items-center gap-4">
             <Input
               placeholder="Buscar por nombre o entidad..."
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
              <TableHead>Programas/Unidades</TableHead>
              <TableHead>Vigencia</TableHead>
              <TableHead>Estado</TableHead>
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
                     <TableCell>{programasNombres || "-"}</TableCell>
                     <TableCell>
                        {convenio.fechaFirma instanceof Date ? format(convenio.fechaFirma, "P", { locale: es }) : 'Fecha inválida'} - {convenio.fechaVencimiento instanceof Date ? format(convenio.fechaVencimiento, "P", { locale: es }) : 'Fecha inválida'}
                     </TableCell>
                      <TableCell>
                         <Badge variant={vigente ? "default" : "secondary"}>
                           {vigente ? "Vigente" : "Vencido"}
                         </Badge>
                     </TableCell>
                     <TableCell className="space-x-1">
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(convenio)} aria-label="Editar Convenio">
                         <FileEdit className="h-4 w-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete(convenio.id)} aria-label="Eliminar Convenio">
                         <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                       {/* Podría haber botón para ver documento del convenio */}
                     </TableCell>
                   </TableRow>
                 );
             })}
           </TableBody>
         </Table>
           {filteredConvenios.length === 0 && <p className="text-center text-muted-foreground mt-4">No se encontraron convenios.</p>}
       </div>

    </div>
  );
};

export default GestionConveniosPage;

    