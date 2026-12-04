
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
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

// Mock data - replace with actual data fetching
const usuariosMock = [ // Personal responsable
    { id: "usr2", nombre: "Ana García (Dir. Bienestar)" },
    { id: "usr7", nombre: "Psicólogo Equipo" },
];
const tiposServicioBienestar = ['Salud', 'Psicológico', 'Deportivo', 'Cultural', 'Financiero', 'Acompañamiento', 'Otro'];

const formSchema = z.object({
  nombreServicio: z.string().min(3, { message: "El nombre es requerido." }),
  tipoServicio: z.string().min(1, { message: "Selecciona el tipo de servicio." }),
  descripcion: z.string().optional(),
  responsableRef: z.string().min(1, { message: "Selecciona un responsable." }),
  ubicacion: z.string().optional(),
  contacto: z.string().optional(),
});

type ServicioBienestar = z.infer<typeof formSchema> & { id: string };

const GestionServiciosPage = () => {
  const [servicios, setServicios] = useState<ServicioBienestar[]>([]);
  const [editingServicioId, setEditingServicioId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreServicio: "",
      tipoServicio: "", // Initialize with empty string
      descripcion: "",
      responsableRef: "", // Initialize with empty string
      ubicacion: "",
      contacto: "",
    },
  });

  useEffect(() => {
    // Cargar servicios iniciales (simulado)
    const mockServicios: ServicioBienestar[] = [
      { id: "serv1", nombreServicio: "Consulta Psicológica Individual", tipoServicio: "Psicológico", descripcion: "Atención personalizada para estudiantes y personal.", responsableRef: "usr7", ubicacion: "Oficina 101 Bienestar", contacto: "Ext. 1234" },
      { id: "serv2", nombreServicio: "Gimnasio Institucional", tipoServicio: "Deportivo", descripcion: "Acceso a instalaciones deportivas.", responsableRef: "usr2", ubicacion: "Edificio Deportivo", contacto: "bienestar@ejercito.mil.co" },
      { id: "serv3", nombreServicio: "Club de Lectura", tipoServicio: "Cultural", descripcion: "Encuentros semanales.", responsableRef: "usr2", ubicacion: "Biblioteca Central" },
    ];
    setServicios(mockServicios);
  }, []);

  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingServicioId) {
       setServicios(prev => prev.map(s => s.id === editingServicioId ? { ...values, id: editingServicioId } : s));
       setEditingServicioId(null);
       console.log("Servicio de Bienestar editado:", { ...values, id: editingServicioId });
     } else {
       const newServicioId = `serv${servicios.length + 1}`;
       const newServicio: ServicioBienestar = { ...values, id: newServicioId };
       setServicios(prev => [newServicio, ...prev]);
       console.log("Servicio de Bienestar creado:", newServicio);
     }
     form.reset();
  }

  const handleEdit = (servicio: ServicioBienestar) => {
    setEditingServicioId(servicio.id);
    form.reset(servicio);
  };

  const handleDelete = (id: string) => {
     setServicios(prev => prev.filter(s => s.id !== id));
     console.log("Servicio de Bienestar eliminado:", id);
     if (id === editingServicioId) {
        setEditingServicioId(null);
        form.reset();
     }
  };

  const handleCancelEdit = () => {
    setEditingServicioId(null);
    form.reset();
  };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Servicios y Programas de Bienestar
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Define y administra la oferta de servicios de bienestar disponibles.
      </p>

       {/* Formulario */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
           {editingServicioId ? "Editar Servicio/Programa" : "Registrar Nuevo Servicio/Programa"}
         </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="nombreServicio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Servicio/Programa</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Taller de Manejo del Estrés" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                 control={form.control}
                 name="tipoServicio"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel>Tipo</FormLabel>
                     <Select onValueChange={field.onChange} value={field.value || "none"} required> {/* Ensure value is not empty */}
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="none" disabled>Selecciona un tipo</SelectItem>
                          {tiposServicioBienestar.map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                        </SelectContent>
                     </Select>
                     <FormMessage />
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
                     <Textarea placeholder="Detalles del servicio, público objetivo, horarios..." {...field} />
                   </FormControl>
                   <FormMessage />
                 </FormItem>
               )}
             />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                     control={form.control}
                     name="responsableRef"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Responsable</FormLabel>
                         <Select onValueChange={field.onChange} value={field.value || "none"} required> {/* Ensure value is not empty */}
                           <FormControl><SelectTrigger><SelectValue placeholder="Selecciona responsable" /></SelectTrigger></FormControl>
                           <SelectContent>
                            <SelectItem value="none" disabled>Selecciona un responsable</SelectItem>
                             {usuariosMock.map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
                             {/* Podrían incluirse áreas/unidades también */}
                           </SelectContent>
                         </Select>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
                   <FormField
                     control={form.control}
                     name="ubicacion"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Ubicación (Opcional)</FormLabel>
                         <FormControl>
                           <Input placeholder="Ej: Consultorio 3" {...field} />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
                   <FormField
                     control={form.control}
                     name="contacto"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Contacto (Opcional)</FormLabel>
                         <FormControl>
                           <Input placeholder="Ej: correo@ejercito.mil.co" {...field} />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
              </div>


             <div className="flex justify-end gap-3">
               {editingServicioId && (
                 <Button type="button" variant="outline" onClick={handleCancelEdit}>
                   Cancelar Edición
                 </Button>
               )}
               <Button type="submit">
                 {editingServicioId ? "Guardar Cambios" : "Registrar Servicio"}
               </Button>
             </div>
           </form>
         </Form>
       </div>

        {/* Tabla de Servicios */}
       <div className="mt-8">
         <h2 className="text-xl font-semibold mb-4">Servicios y Programas Registrados</h2>
         <Table>
           <TableHeader>
             <TableRow>
               <TableHead>Nombre</TableHead>
               <TableHead>Tipo</TableHead>
               <TableHead>Responsable</TableHead>
               <TableHead>Ubicación</TableHead>
               <TableHead>Contacto</TableHead>
               <TableHead>Acciones</TableHead>
             </TableRow>
           </TableHeader>
           <TableBody>
             {servicios.map((servicio) => {
                  const responsable = usuariosMock.find(u => u.id === servicio.responsableRef);
                  return (
                    <TableRow key={servicio.id}>
                      <TableCell>{servicio.nombreServicio}</TableCell>
                      <TableCell>{servicio.tipoServicio}</TableCell>
                      <TableCell>{responsable?.nombre || "N/A"}</TableCell>
                      <TableCell>{servicio.ubicacion || "-"}</TableCell>
                      <TableCell>{servicio.contacto || "-"}</TableCell>
                      <TableCell className="space-x-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(servicio)} aria-label="Editar Servicio">
                          <FileEdit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(servicio.id)} aria-label="Eliminar Servicio">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
             })}
           </TableBody>
         </Table>
          {servicios.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay servicios de bienestar registrados.</p>}
       </div>
    </div>
  );
};

export default GestionServiciosPage;

