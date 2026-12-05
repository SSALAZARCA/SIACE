
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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

// Mock data - en una aplicación real, esto vendría de la base de datos o de otros módulos
const usuariosMock = [
    { id: "usr1", nombreCompleto: "Juan Pérez (Estudiante Ing. Sistemas)" },
    { id: "usr2", nombreCompleto: "Ana García (Docente C. Sociales)" },
    { id: "usr3", nombreCompleto: "Carlos López (Estudiante M. Seguridad)" },
    { id: "usr7", nombreCompleto: "Psicólogo Equipo Bienestar" },
];

const serviciosBienestarMock = [
  { id: "serv1", nombreServicio: "Consulta Psicológica Individual", tipoServicio: "Psicológico" },
  { id: "serv2", nombreServicio: "Gimnasio Institucional", tipoServicio: "Deportivo" },
  { id: "serv3", nombreServicio: "Club de Lectura", tipoServicio: "Cultural" },
  { id: "serv4", nombreServicio: "Asesoría Financiera Estudiantil", tipoServicio: "Financiero" },
];

// Esquema para registrar el uso de un servicio
const usoServicioSchema = z.object({
  usuarioRef: z.string().min(1, { message: "Selecciona un usuario." }),
  servicioRef: z.string().min(1, { message: "Selecciona un servicio." }),
  fechaUso: z.date({ required_error: "La fecha de uso es requerida." }),
});

type UsoServicio = z.infer<typeof usoServicioSchema> & { id: string };

const SeguimientoParticipacionPage = () => {
  const [usosServicio, setUsosServicio] = useState<UsoServicio[]>([]);
  const [editingUsoId, setEditingUsoId] = useState<string | null>(null); // Para futura edición

  const form = useForm<z.infer<typeof usoServicioSchema>>({
    resolver: zodResolver(usoServicioSchema),
    defaultValues: {
      usuarioRef: "--PLACEHOLDER--",
      servicioRef: "--PLACEHOLDER--",
      fechaUso: undefined,
    },
  });

  useEffect(() => {
    // Cargar usos iniciales (simulado)
    const mockUsos: UsoServicio[] = [
      { id: "uso1", usuarioRef: "usr1", servicioRef: "serv1", fechaUso: new Date(2024, 3, 10) },
      { id: "uso2", usuarioRef: "usr3", servicioRef: "serv2", fechaUso: new Date(2024, 4, 5) },
    ];
    setUsosServicio(mockUsos);
  }, []);

  function onSubmit(values: z.infer<typeof usoServicioSchema>) {
    if (editingUsoId) {
      // Lógica de edición (no implementada en esta versión inicial)
      setUsosServicio(prev => prev.map(u => u.id === editingUsoId ? { ...values, id: editingUsoId } : u));
      setEditingUsoId(null);
    } else {
      const newUsoId = `uso${Date.now()}`;
      const newUso: UsoServicio = { ...values, id: newUsoId };
      setUsosServicio(prev => [newUso, ...prev].sort((a,b) => b.fechaUso.getTime() - a.fechaUso.getTime()));
      console.log("Uso de servicio registrado:", newUso);
    }
    form.reset({
      usuarioRef: "--PLACEHOLDER--",
      servicioRef: "--PLACEHOLDER--",
      fechaUso: undefined,
    });
  }

  const handleDeleteUso = (id: string) => {
    setUsosServicio(prev => prev.filter(u => u.id !== id));
    if (id === editingUsoId) {
      setEditingUsoId(null);
      form.reset();
    }
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Seguimiento de Participación y Uso de Servicios de Bienestar
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Registra y visualiza el uso de los servicios ofrecidos por Bienestar Universitario.
      </p>

      {/* Formulario para Registrar Uso de Servicio */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Registrar Uso de Servicio</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="usuarioRef"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usuario</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un usuario" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un usuario</SelectItem>
                        {usuariosMock.filter(u => u.id && u.id.trim() !== "").map(usr => (
                          <SelectItem key={usr.id} value={usr.id}>{usr.nombreCompleto}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="servicioRef"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Servicio Utilizado</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un servicio" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un servicio</SelectItem>
                        {serviciosBienestarMock.filter(s => s.id && s.id.trim() !== "").map(serv => (
                          <SelectItem key={serv.id} value={serv.id}>{serv.nombreServicio} ({serv.tipoServicio})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fechaUso"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Uso</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                          >
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                          locale={es}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">
                {editingUsoId ? "Guardar Cambios" : "Registrar Uso"}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      {/* Tabla de Usos Registrados */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Registros de Uso de Servicios</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Servicio Utilizado</TableHead>
              <TableHead>Tipo de Servicio</TableHead>
              <TableHead>Fecha de Uso</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usosServicio.map((uso) => {
              const usuario = usuariosMock.find(u => u.id === uso.usuarioRef);
              const servicio = serviciosBienestarMock.find(s => s.id === uso.servicioRef);
              return (
                <TableRow key={uso.id}>
                  <TableCell>{usuario?.nombreCompleto || "N/A"}</TableCell>
                  <TableCell>{servicio?.nombreServicio || "N/A"}</TableCell>
                  <TableCell>{servicio?.tipoServicio || "N/A"}</TableCell>
                  <TableCell>{uso.fechaUso instanceof Date ? format(uso.fechaUso, "P", { locale: es }) : 'Fecha inválida'}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteUso(uso.id)} aria-label="Eliminar Registro">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    {/* Botón de editar podría ir aquí en el futuro */}
                  </TableCell>
                </TableRow>
              );
            })}
            {usosServicio.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">No hay registros de uso de servicios.</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default SeguimientoParticipacionPage;

