
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FileEdit, Trash2, CalendarIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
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
import { cn } from "@/lib/utils";

// Mock data
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
];
const ambitosRed = ['Académico', 'Militar', 'Investigación', 'Cultural', 'Otro'];

const formSchema = z.object({
  nombreRed: z.string().min(3, { message: "El nombre es requerido." }),
  ambito: z.string().min(1, { message: "Selecciona el ámbito." }),
  fechaInicioParticipacion: z.date({ required_error: "La fecha es requerida." }),
  programasInvolucradosRefs: z.array(z.string()).optional(), // Programas que participan activamente
  // Podría añadirse: urlRed, descripcion, etc.
});

type RedInternacional = z.infer<typeof formSchema> & { id: string };

const RedesInternacionalesPage = () => {
  const [redes, setRedes] = useState<RedInternacional[]>([]);
  const [editingRedId, setEditingRedId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreRed: "",
      ambito: "", // Initialize with empty string
      fechaInicioParticipacion: undefined,
      programasInvolucradosRefs: [],
    },
  });

  useEffect(() => {
    // Cargar redes iniciales (simulado)
    const mockRedes: RedInternacional[] = [
      { id: "red1", nombreRed: "Red Columbus", ambito: "Académico", fechaInicioParticipacion: new Date(2020, 0, 1), programasInvolucradosRefs: ["prog1", "prog2"] },
      { id: "red2", nombreRed: "Consorcio Latinoamericano de Escuelas Militares", ambito: "Militar", fechaInicioParticipacion: new Date(2022, 5, 10), programasInvolucradosRefs: ["prog2"] },
    ];
    setRedes(mockRedes);
  }, []);

  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingRedId) {
       setRedes(prev => prev.map(r => r.id === editingRedId ? { ...values, id: editingRedId } : r));
       setEditingRedId(null);
       console.log("Red Internacional editada:", { ...values, id: editingRedId });
     } else {
       const newRedId = `red${redes.length + 1}`;
       const newRed: RedInternacional = { ...values, id: newRedId };
       setRedes(prev => [newRed, ...prev]);
       console.log("Red Internacional creada:", newRed);
     }
     form.reset();
  }

  const handleEdit = (red: RedInternacional) => {
    setEditingRedId(red.id);
     form.reset({
        ...red,
        fechaInicioParticipacion: red.fechaInicioParticipacion instanceof Date ? red.fechaInicioParticipacion : new Date(red.fechaInicioParticipacion),
    });
  };

  const handleDelete = (id: string) => {
     setRedes(prev => prev.filter(r => r.id !== id));
     console.log("Red Internacional eliminada:", id);
     if (id === editingRedId) {
        setEditingRedId(null);
        form.reset();
     }
  };

  const handleCancelEdit = () => {
    setEditingRedId(null);
    form.reset();
  };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Participación en Redes Internacionales
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Registra y consulta la participación de la institución en redes académicas, militares u otras redes globales.
      </p>

      {/* Formulario */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
           {editingRedId ? "Editar Red" : "Registrar Nueva Red"}
         </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <FormField
                 control={form.control}
                 name="nombreRed"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Nombre de la Red</FormLabel>
                     <FormControl>
                       <Input placeholder="Nombre completo de la red" {...field} />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
               <FormField
                 control={form.control}
                 name="ambito"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Ámbito Principal</FormLabel>
                     <Select onValueChange={field.onChange} value={field.value || "none"} required> {/* Ensure value is not empty */}
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona ámbito" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="none" disabled>Selecciona ámbito</SelectItem>
                          {ambitosRed.map(ambito => <SelectItem key={ambito} value={ambito}>{ambito}</SelectItem>)}
                        </SelectContent>
                     </Select>
                     <FormMessage />
                   </FormItem>
                 )}
               />
                <FormField
                    control={form.control}
                    name="fechaInicioParticipacion"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha Inicio Participación</FormLabel>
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
             {/* Selección múltiple de Programas (Opcional) */}
              <FormField
                 control={form.control}
                 name="programasInvolucradosRefs"
                 render={() => (
                   <FormItem>
                     <FormLabel>Programa(s) Involucrado(s) (Opcional)</FormLabel>
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                       {programasEducativosMock.map((prog) => (
                         <FormField
                           key={prog.id}
                           control={form.control}
                           name="programasInvolucradosRefs"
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


             <div className="flex justify-end gap-3">
               {editingRedId && (
                 <Button type="button" variant="outline" onClick={handleCancelEdit}>
                   Cancelar Edición
                 </Button>
               )}
               <Button type="submit">
                 {editingRedId ? "Guardar Cambios" : "Registrar Red"}
               </Button>
             </div>
           </form>
         </Form>
       </div>

        {/* Tabla de Redes */}
       <div className="mt-8">
         <h2 className="text-xl font-semibold mb-4">Redes Internacionales Registradas</h2>
         <Table>
           <TableHeader>
             <TableRow>
               <TableHead>Nombre Red</TableHead>
               <TableHead>Ámbito</TableHead>
               <TableHead>Fecha Inicio Participación</TableHead>
               <TableHead>Programas Involucrados</TableHead>
               <TableHead>Acciones</TableHead>
             </TableRow>
           </TableHeader>
           <TableBody>
             {redes.map((red) => {
                 const programasNombres = programasEducativosMock
                     .filter(p => red.programasInvolucradosRefs?.includes(p.id))
                     .map(p => p.nombre)
                     .join(", ");
                 return (
                    <TableRow key={red.id}>
                      <TableCell>{red.nombreRed}</TableCell>
                      <TableCell>{red.ambito}</TableCell>
                      <TableCell>{red.fechaInicioParticipacion instanceof Date ? format(red.fechaInicioParticipacion, "P", { locale: es }) : 'Fecha inválida'}</TableCell>
                      <TableCell>{programasNombres || "-"}</TableCell>
                      <TableCell className="space-x-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(red)} aria-label="Editar Red">
                          <FileEdit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(red.id)} aria-label="Eliminar Red">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
             })}
           </TableBody>
         </Table>
          {redes.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay redes internacionales registradas.</p>}
       </div>
    </div>
  );
};

export default RedesInternacionalesPage;

    