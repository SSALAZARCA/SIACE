
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowLeft, PlusCircle, FileEdit, Send, Trash2, CalendarIcon } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";


// Mock data
const unidadesAcademicasMock = [
  { id: "ua1", nombre: "Escuela de Ingeniería" },
  { id: "ua2", nombre: "Facultad de Ciencias Sociales" },
  { id: "ua4", nombre: "Centro de Investigación CISDE" },
];

const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", unidadId: "ua1" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", unidadId: "ua4" },
  { id: "prog3", nombre: "Trabajo Social", unidadId: "ua2" },
];

const docentesMock = [
    { id: "usr1", nombre: "Juan Pérez", unidadId: "ua1", evaluacionPromedio: 4.5, publicaciones: 5 },
    { id: "usr5", nombre: "Luisa Martínez", unidadId: "ua4", evaluacionPromedio: 4.8, publicaciones: 12 },
    { id: "usr2", nombre: "Ana García", unidadId: "ua2", evaluacionPromedio: 4.2, publicaciones: 3 },
    { id: "usrOtro", nombre: "Carlos Villa", unidadId: "ua1", evaluacionPromedio: 3.9, publicaciones: 1 },
];

const evaluacionesHistoricasMock = [
    { periodo: '2022-II', 'Juan Pérez': 4.3, 'Luisa Martínez': 4.7, 'Ana García': 4.1 },
    { periodo: '2023-I', 'Juan Pérez': 4.6, 'Luisa Martínez': 4.7, 'Ana García': 4.3 },
    { periodo: '2023-II', 'Juan Pérez': 4.4, 'Luisa Martínez': 4.9, 'Ana García': 4.2 },
    { periodo: '2024-I', 'Juan Pérez': 4.5, 'Luisa Martínez': 4.8, 'Ana García': 4.2 },
];

// --- Schemas y Tipos para Evaluaciones ---
const preguntaSchema = z.object({
  id: z.string().optional(),
  texto: z.string().min(5, "La pregunta debe tener al menos 5 caracteres."),
  tipo: z.enum(["escala_1_5", "texto_abierto"], { required_error: "Seleccione un tipo de pregunta." }).default("escala_1_5"),
});
type Pregunta = z.infer<typeof preguntaSchema>;

const evaluacionSchema = z.object({
  nombre: z.string().min(5, "El nombre de la evaluación es requerido."),
  descripcion: z.string().optional(),
  programaIds: z.array(z.string()).min(1, "Debe seleccionar al menos un programa."),
  fechaInicio: z.date({ required_error: "La fecha de inicio es requerida."}),
  fechaFin: z.date({ required_error: "La fecha de fin es requerida."}),
  preguntas: z.array(preguntaSchema).min(1, "Debe añadir al menos una pregunta."),
}).refine((data) => data.fechaFin >= data.fechaInicio, {
  message: "La fecha de fin no puede ser anterior a la fecha de inicio.",
  path: ["fechaFin"],
});
type EvaluacionFormData = z.infer<typeof evaluacionSchema>;
interface Evaluacion extends EvaluacionFormData {
    id: string;
    estado: "Borrador" | "Activa" | "Finalizada";
}

const DesempenoDocentePage = () => {
    const [selectedUnidad, setSelectedUnidad] = useState<string>("all");
    const [filteredDocentes, setFilteredDocentes] = useState(docentesMock);

    // --- State para Evaluaciones ---
    const [evaluaciones, setEvaluaciones] = useState<Evaluacion[]>([]);
    const [isEvaluacionModalOpen, setIsEvaluacionModalOpen] = useState(false);
    const [editingEvaluacion, setEditingEvaluacion] = useState<Evaluacion | null>(null);

    const { toast } = useToast();

    const evaluacionForm = useForm<EvaluacionFormData>({
      resolver: zodResolver(evaluacionSchema),
      defaultValues: {
        nombre: "",
        descripcion: "",
        programaIds: [],
        fechaInicio: new Date(),
        fechaFin: new Date(),
        preguntas: [{ texto: "", tipo: "escala_1_5" }],
      },
    });

    const { fields: preguntaFields, append: appendPregunta, remove: removePregunta } = useFieldArray({
        control: evaluacionForm.control,
        name: "preguntas",
    });

    useEffect(() => {
        if(selectedUnidad && selectedUnidad !== "all") {
            setFilteredDocentes(docentesMock.filter(d => d.unidadId === selectedUnidad));
        } else {
            setFilteredDocentes(docentesMock);
        }
    }, [selectedUnidad]);

    // --- Lógica para Evaluaciones ---
    const openEvaluacionModal = (evaluacion?: Evaluacion) => {
        if (evaluacion) {
            setEditingEvaluacion(evaluacion);
            evaluacionForm.reset({
                ...evaluacion,
                fechaInicio: evaluacion.fechaInicio instanceof Date ? evaluacion.fechaInicio : new Date(evaluacion.fechaInicio),
                fechaFin: evaluacion.fechaFin instanceof Date ? evaluacion.fechaFin : new Date(evaluacion.fechaFin),
            });
        } else {
            setEditingEvaluacion(null);
            evaluacionForm.reset({
                nombre: "",
                descripcion: "",
                programaIds: [],
                fechaInicio: new Date(),
                fechaFin: new Date(new Date().setDate(new Date().getDate() + 15)),
                preguntas: [{ texto: "El docente demuestra dominio de los temas tratados.", tipo: "escala_1_5" }],
            });
        }
        setIsEvaluacionModalOpen(true);
    };

    const handleEvaluacionSubmit = (values: EvaluacionFormData) => {
        if (editingEvaluacion) {
            setEvaluaciones(prev => prev.map(ev => 
                ev.id === editingEvaluacion.id ? { ...editingEvaluacion, ...values } : ev
            ));
            toast({ title: "Evaluación Actualizada", description: `Se guardaron los cambios para "${values.nombre}".` });
        } else {
            const newEvaluacion: Evaluacion = {
                ...values,
                id: `eval-${Date.now()}`,
                estado: "Borrador",
            };
            setEvaluaciones(prev => [newEvaluacion, ...prev]);
            toast({ title: "Evaluación Creada", description: `La evaluación "${values.nombre}" se creó como borrador.` });
        }
        setIsEvaluacionModalOpen(false);
    };

    const handleActivarYEnviarEvaluacion = (evaluacionId: string) => {
        setEvaluaciones(prev => prev.map(ev => 
            ev.id === evaluacionId ? { ...ev, estado: "Activa" } : ev
        ));
        toast({ 
            title: "Evaluación Enviada", 
            description: "La evaluación se ha activado y enviado a los estudiantes correspondientes (simulación)." 
        });
    };

    const handleDeleteEvaluacion = (evaluacionId: string) => {
        setEvaluaciones(prev => prev.filter(ev => ev.id !== evaluacionId));
        toast({ title: "Evaluación Eliminada", variant: "destructive" });
    };

    return (
        <div className="container pt-20">
            <div className="mb-6">
                <Link href="/docencia" passHref>
                <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Módulo de Docencia
                </Button>
                </Link>
            </div>

            {/* Nueva sección: Gestión de Evaluaciones */}
            <Card className="mb-8">
                 <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Gestión de Evaluaciones Docentes</CardTitle>
                        <Button onClick={() => openEvaluacionModal()}><PlusCircle className="mr-2 h-4 w-4" /> Crear Nueva Evaluación</Button>
                    </div>
                    <CardDescription>
                        Crea, configura y activa las evaluaciones de desempeño que serán enviadas a los estudiantes.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre Evaluación</TableHead>
                                <TableHead>Programas</TableHead>
                                <TableHead>Periodo</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {evaluaciones.length > 0 ? evaluaciones.map(ev => (
                                <TableRow key={ev.id}>
                                    <TableCell>{ev.nombre}</TableCell>
                                    <TableCell className="text-xs">{ev.programaIds.map(pid => programasEducativosMock.find(p => p.id === pid)?.nombre || 'N/A').join(', ')}</TableCell>
                                    <TableCell className="text-xs">{format(ev.fechaInicio, "P", { locale: es })} - {format(ev.fechaFin, "P", { locale: es })}</TableCell>
                                    <TableCell>{ev.estado}</TableCell>
                                    <TableCell className="text-right space-x-1">
                                        {ev.estado === "Borrador" && <Button variant="outline" size="sm" onClick={() => handleActivarYEnviarEvaluacion(ev.id)} aria-label="Activar y Enviar Evaluación"><Send className="mr-2 h-3 w-3" />Activar y Enviar</Button>}
                                        <Button variant="ghost" size="icon" onClick={() => openEvaluacionModal(ev)} disabled={ev.estado !== "Borrador"} aria-label={`Editar evaluación ${ev.nombre}`} title="Editar evaluación"><FileEdit className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDeleteEvaluacion(ev.id)} aria-label={`Eliminar evaluación ${ev.nombre}`} title="Eliminar evaluación"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No hay evaluaciones creadas.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Desempeño Docente Consolidado</CardTitle>
                    <CardDescription>
                        Consulta y analiza los resultados de evaluación, producción académica y otros indicadores del desempeño docente.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                     <div className="mb-6">
                        <Label htmlFor="unidad-select">Filtrar por Unidad Académica / Área</Label>
                        <Select value={selectedUnidad} onValueChange={setSelectedUnidad}>
                            <SelectTrigger id="unidad-select" className="w-full md:w-[400px]" aria-label="Filtrar por Unidad Académica o Área" title="Filtrar por Unidad Académica o Área">
                                <SelectValue placeholder="Todas las unidades" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas las unidades</SelectItem>
                                {unidadesAcademicasMock.map(u => (
                                    <SelectItem key={u.id} value={u.id}>{u.nombre}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <section>
                         <h3 className="text-lg font-semibold mb-4">Tabla de Desempeño Docente</h3>
                         <div className="border rounded-lg">
                           <Table aria-label="Tabla de Desempeño Docente por Unidad">
                               <TableHeader>
                                   <TableRow>
                                       <TableHead>Docente</TableHead>
                                       <TableHead>Unidad Académica</TableHead>
                                       <TableHead className="text-center">Evaluación Promedio (Est.)</TableHead>
                                       <TableHead className="text-center">Publicaciones Recientes</TableHead>
                                   </TableRow>
                               </TableHeader>
                               <TableBody>
                                   {filteredDocentes.map(docente => {
                                       const unidad = unidadesAcademicasMock.find(u => u.id === docente.unidadId);
                                       return (
                                           <TableRow key={docente.id}>
                                               <TableCell>{docente.nombre}</TableCell>
                                               <TableCell>{unidad?.nombre || "N/A"}</TableCell>
                                               <TableCell className="text-center">{docente.evaluacionPromedio}/5.0</TableCell>
                                               <TableCell className="text-center">{docente.publicaciones}</TableCell>
                                           </TableRow>
                                       )
                                   })}
                               </TableBody>
                           </Table>
                         </div>
                    </section>

                    <section>
                        <h3 className="text-lg font-semibold mb-4">Evolución Evaluación Docente</h3>
                        <div className="h-[350px] w-full">
                             <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={evaluacionesHistoricasMock}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="periodo" fontSize={12} />
                                <YAxis domain={[0, 5]} fontSize={12} />
                                <Tooltip />
                                <legend />
                                <Bar dataKey="Juan Pérez" fill="hsl(var(--chart-1))" name="Juan Pérez" />
                                <Bar dataKey="Luisa Martínez" fill="hsl(var(--chart-2))" name="Luisa Martínez" />
                                <Bar dataKey="Ana García" fill="hsl(var(--chart-3))" name="Ana García" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </section>
                </CardContent>
            </Card>

            {/* Modal para crear/editar evaluaciones */}
            <Dialog open={isEvaluacionModalOpen} onOpenChange={setIsEvaluacionModalOpen}>
                <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                     <DialogHeader>
                        <DialogTitle>{editingEvaluacion ? "Editar" : "Crear"} Evaluación Docente</DialogTitle>
                        <DialogDescription>Define los detalles y preguntas para esta evaluación.</DialogDescription>
                    </DialogHeader>
                    <Form {...evaluacionForm}>
                        <form onSubmit={evaluacionForm.handleSubmit(handleEvaluacionSubmit)} className="space-y-6 py-2 pr-2">
                             <FormField control={evaluacionForm.control} name="nombre" render={({ field }) => (<FormItem><FormLabel>Nombre de la Evaluación</FormLabel><FormControl><Input placeholder="Ej: Evaluación Docente 2024-II" {...field} /></FormControl><FormMessage /></FormItem>)} />
                             <FormField control={evaluacionForm.control} name="descripcion" render={({ field }) => (<FormItem><FormLabel>Descripción (Opcional)</FormLabel><FormControl><Textarea placeholder="Propósito o instrucciones de la evaluación" {...field} /></FormControl><FormMessage /></FormItem>)} />
                              <FormField
                                control={evaluacionForm.control}
                                name="programaIds"
                                render={() => (
                                  <FormItem>
                                    <FormLabel>Programas Académicos a Evaluar</FormLabel>
                                    <div className="grid grid-cols-2 gap-2 border p-3 rounded-md">
                                        {programasEducativosMock.map((prog) => (
                                            <FormField
                                            key={prog.id}
                                            control={evaluacionForm.control}
                                            name="programaIds"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                                <FormControl><Checkbox checked={field.value?.includes(prog.id)} onCheckedChange={(checked) => checked ? field.onChange([...field.value, prog.id]) : field.onChange(field.value?.filter(id => id !== prog.id))} /></FormControl>
                                                <FormLabel className="font-normal text-sm">{prog.nombre}</FormLabel>
                                                </FormItem>
                                            )}
                                            />
                                        ))}
                                    </div><FormMessage />
                                  </FormItem>
                                )}
                              />
                             <div className="grid grid-cols-2 gap-4">
                                <FormField control={evaluacionForm.control} name="fechaInicio" render={({ field }) => (<FormItem><FormLabel>Fecha de Inicio</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className="w-full justify-start text-left font-normal"><CalendarIcon className="mr-2 h-4 w-4"/>{field.value ? format(field.value, "PPP", { locale: es }) : "Seleccionar"}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                                <FormField control={evaluacionForm.control} name="fechaFin" render={({ field }) => (<FormItem><FormLabel>Fecha de Fin</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className="w-full justify-start text-left font-normal"><CalendarIcon className="mr-2 h-4 w-4"/>{field.value ? format(field.value, "PPP", { locale: es }) : "Seleccionar"}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                             </div>
                             <div className="space-y-4">
                                 <h4 className="font-medium">Preguntas de la Evaluación</h4>
                                 {preguntaFields.map((item, index) => (
                                     <div key={item.id} className="p-3 border rounded-md space-y-3">
                                          <div className="flex justify-between items-center">
                                            <Label>Pregunta #{index + 1}</Label>
                                            <Button type="button" variant="ghost" size="icon" onClick={() => removePregunta(index)} aria-label={`Eliminar pregunta ${index + 1}`} title={`Eliminar pregunta ${index + 1}`}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                        </div>
                                         <FormField control={evaluacionForm.control} name={`preguntas.${index}.texto`} render={({ field }) => (<FormItem><FormLabel>Texto de la Pregunta</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                         <FormField control={evaluacionForm.control} name={`preguntas.${index}.tipo`} render={({ field }) => (<FormItem><FormLabel>Tipo de Respuesta</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="escala_1_5">Escala de 1 a 5</SelectItem><SelectItem value="texto_abierto">Texto Abierto</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                                     </div>
                                 ))}
                                <Button type="button" variant="outline" size="sm" onClick={() => appendPregunta({ texto: "", tipo: "escala_1_5" })}><PlusCircle className="mr-2 h-4 w-4"/> Añadir Pregunta</Button>
                             </div>

                             <DialogFooter>
                                <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
                                <Button type="submit">{editingEvaluacion ? "Guardar Cambios" : "Crear Evaluación"}</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default DesempenoDocentePage;
