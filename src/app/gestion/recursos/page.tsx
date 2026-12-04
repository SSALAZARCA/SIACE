
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2, Building, Cpu, DollarSign } from "lucide-react";
import Link from "next/link"; // Added import for Link
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
const unidadesAcademicasMock = [
  { id: "ua1", nombre: "Escuela de Ingeniería" },
  { id: "ua2", nombre: "Facultad de Ciencias Sociales" },
  { id: "ua4", nombre: "Escuela Superior de Guerra" },
];
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", unidadId: "ua1" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", unidadId: "ua4" },
  { id: "prog3", nombre: "Trabajo Social", unidadId: "ua2" },
];

const tiposRecursoFisico = ["Aula", "Laboratorio", "Biblioteca", "Auditorio", "Oficina", "Instalación Deportiva", "Otro"] as const;
const estadosRecurso = ["Bueno", "Regular", "Malo", "En Mantenimiento"] as const;

const recursoFisicoSchema = z.object({
  nombre: z.string().min(3, "Nombre requerido."),
  tipo: z.enum(tiposRecursoFisico, { required_error: "Selecciona el tipo." }),
  ubicacion: z.string().optional(),
  unidadAcademicaId: z.string().optional(),
  programaId: z.string().optional(),
  estado: z.enum(estadosRecurso).optional(),
  capacidad: z.coerce.number().int().positive().optional(),
  observaciones: z.string().optional(),
});

type RecursoFisico = z.infer<typeof recursoFisicoSchema> & { id: string };

const tiposRecursoTecnologico = ["Software", "Hardware", "Plataforma Virtual", "Red", "Equipo Audiovisual", "Otro"] as const;

const recursoTecnologicoSchema = z.object({
  nombre: z.string().min(3, "Nombre requerido."),
  tipo: z.enum(tiposRecursoTecnologico, { required_error: "Selecciona el tipo." }),
  descripcion: z.string().optional(),
  unidadAcademicaId: z.string().optional(),
  programaId: z.string().optional(),
  disponibilidad: z.enum(["Alta", "Media", "Baja", "No Disponible"]).optional(),
  licencia: z.string().optional(), // Tipo de licencia, vencimiento, etc.
  observaciones: z.string().optional(),
});

type RecursoTecnologico = z.infer<typeof recursoTecnologicoSchema> & { id: string };


const GestionRecursosPage = () => {
  const [recursosFisicos, setRecursosFisicos] = useState<RecursoFisico[]>([]);
  const [editingRecursoFisicoId, setEditingRecursoFisicoId] = useState<string | null>(null);

  const [recursosTecnologicos, setRecursosTecnologicos] = useState<RecursoTecnologico[]>([]);
  const [editingRecursoTecnologicoId, setEditingRecursoTecnologicoId] = useState<string | null>(null);
  
  const [filteredProgramasFisico, setFilteredProgramasFisico] = useState(programasEducativosMock);
  const [filteredProgramasTecnologico, setFilteredProgramasTecnologico] = useState(programasEducativosMock);


  const formFisico = useForm<z.infer<typeof recursoFisicoSchema>>({
    resolver: zodResolver(recursoFisicoSchema),
    defaultValues: { nombre: "", tipo: undefined, ubicacion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", estado: undefined, capacidad: undefined, observaciones: "" },
  });

  const formTecnologico = useForm<z.infer<typeof recursoTecnologicoSchema>>({
    resolver: zodResolver(recursoTecnologicoSchema),
    defaultValues: { nombre: "", tipo: undefined, descripcion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", disponibilidad: undefined, licencia: "", observaciones: "" },
  });
  
  const unidadSeleccionadaFisico = formFisico.watch("unidadAcademicaId");
  const unidadSeleccionadaTecnologico = formTecnologico.watch("unidadAcademicaId");

  useEffect(() => {
    if (unidadSeleccionadaFisico && unidadSeleccionadaFisico !== "--PLACEHOLDER--") {
        setFilteredProgramasFisico(programasEducativosMock.filter(p => p.unidadId === unidadSeleccionadaFisico));
    } else {
        setFilteredProgramasFisico(programasEducativosMock);
    }
    const currentProg = formFisico.getValues("programaId");
    if(currentProg && currentProg !== "--PLACEHOLDER--" && unidadSeleccionadaFisico && unidadSeleccionadaFisico !== "--PLACEHOLDER--" && !programasEducativosMock.some(p=>p.id === currentProg && p.unidadId === unidadSeleccionadaFisico)){
        formFisico.setValue("programaId", "--PLACEHOLDER--");
    }
  }, [unidadSeleccionadaFisico, formFisico]);

  useEffect(() => {
    if (unidadSeleccionadaTecnologico && unidadSeleccionadaTecnologico !== "--PLACEHOLDER--") {
        setFilteredProgramasTecnologico(programasEducativosMock.filter(p => p.unidadId === unidadSeleccionadaTecnologico));
    } else {
        setFilteredProgramasTecnologico(programasEducativosMock);
    }
     const currentProg = formTecnologico.getValues("programaId");
    if(currentProg && currentProg !== "--PLACEHOLDER--" && unidadSeleccionadaTecnologico && unidadSeleccionadaTecnologico !== "--PLACEHOLDER--" && !programasEducativosMock.some(p=>p.id === currentProg && p.unidadId === unidadSeleccionadaTecnologico)){
        formTecnologico.setValue("programaId", "--PLACEHOLDER--");
    }
  }, [unidadSeleccionadaTecnologico, formTecnologico]);


  useEffect(() => {
    const mockRecF: RecursoFisico[] = [
      { id: "rf1", nombre: "Aula Magna", tipo: "Auditorio", ubicacion: "Edificio Central", estado: "Bueno", capacidad: 200, unidadAcademicaId: "ua4" },
      { id: "rf2", nombre: "Laboratorio de Redes", tipo: "Laboratorio", ubicacion: "Bloque B, Piso 3", estado: "Bueno", capacidad: 30, programaId: "prog1", unidadAcademicaId: "ua1" },
    ];
    setRecursosFisicos(mockRecF);
    const mockRecT: RecursoTecnologico[] = [
      { id: "rt1", nombre: "Software CAD Institucional", tipo: "Software", descripcion: "Licencia campus para diseño", disponibilidad: "Alta", licencia: "Perpetua Campus", unidadAcademicaId: "ua1" },
      { id: "rt2", nombre: "Plataforma Moodle", tipo: "Plataforma Virtual", descripcion: "Entorno Virtual de Aprendizaje", disponibilidad: "Alta" },
    ];
    setRecursosTecnologicos(mockRecT);
  }, []);

  function onSubmitFisico(values: z.infer<typeof recursoFisicoSchema>) {
    if (editingRecursoFisicoId) {
      setRecursosFisicos(prev => prev.map(r => r.id === editingRecursoFisicoId ? { ...values, id: editingRecursoFisicoId } : r));
      setEditingRecursoFisicoId(null);
    } else {
      setRecursosFisicos(prev => [...prev, { ...values, id: `rf${Date.now()}` }]);
    }
    formFisico.reset({ nombre: "", tipo: undefined, ubicacion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", estado: undefined, capacidad: undefined, observaciones: "" });
  }
  
  function onSubmitTecnologico(values: z.infer<typeof recursoTecnologicoSchema>) {
    if (editingRecursoTecnologicoId) {
      setRecursosTecnologicos(prev => prev.map(r => r.id === editingRecursoTecnologicoId ? { ...values, id: editingRecursoTecnologicoId } : r));
      setEditingRecursoTecnologicoId(null);
    } else {
      setRecursosTecnologicos(prev => [...prev, { ...values, id: `rt${Date.now()}` }]);
    }
    formTecnologico.reset({ nombre: "", tipo: undefined, descripcion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", disponibilidad: undefined, licencia: "", observaciones: "" });
  }

  const handleEditFisico = (recurso: RecursoFisico) => { setEditingRecursoFisicoId(recurso.id); formFisico.reset(recurso); };
  const handleDeleteFisico = (id: string) => { setRecursosFisicos(prev => prev.filter(r => r.id !== id)); if(id === editingRecursoFisicoId) {setEditingRecursoFisicoId(null); formFisico.reset({ nombre: "", tipo: undefined, ubicacion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", estado: undefined, capacidad: undefined, observaciones: "" });}};
  const handleCancelEditFisico = () => { setEditingRecursoFisicoId(null); formFisico.reset({ nombre: "", tipo: undefined, ubicacion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", estado: undefined, capacidad: undefined, observaciones: "" }); };

  const handleEditTecnologico = (recurso: RecursoTecnologico) => { setEditingRecursoTecnologicoId(recurso.id); formTecnologico.reset(recurso); };
  const handleDeleteTecnologico = (id: string) => { setRecursosTecnologicos(prev => prev.filter(r => r.id !== id)); if(id === editingRecursoTecnologicoId) {setEditingRecursoTecnologicoId(null); formTecnologico.reset({ nombre: "", tipo: undefined, descripcion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", disponibilidad: undefined, licencia: "", observaciones: "" });}};
  const handleCancelEditTecnologico = () => { setEditingRecursoTecnologicoId(null); formTecnologico.reset({ nombre: "", tipo: undefined, descripcion: "", unidadAcademicaId: "--PLACEHOLDER--", programaId: "--PLACEHOLDER--", disponibilidad: undefined, licencia: "", observaciones: "" }); };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión y Adecuación de Recursos
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Administra el inventario y estado de los recursos físicos y tecnológicos.
      </p>

      {/* Recursos Físicos */}
      <Card className="mb-12">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Building className="h-6 w-6 text-primary" />Recursos Físicos</CardTitle>
          <CardDescription>Gestiona aulas, laboratorios, bibliotecas y otras infraestructuras.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...formFisico}>
            <form onSubmit={formFisico.handleSubmit(onSubmitFisico)} className="space-y-6 mb-8 p-4 border rounded-md">
              <h3 className="text-lg font-medium">{editingRecursoFisicoId ? "Editar" : "Añadir"} Recurso Físico</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={formFisico.control} name="nombre" render={({ field }) => (<FormItem><FormLabel>Nombre del Recurso</FormLabel><FormControl><Input placeholder="Ej: Laboratorio de Química" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={formFisico.control} name="tipo" render={({ field }) => (<FormItem><FormLabel>Tipo</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--" disabled>Selecciona tipo...</SelectItem>{tiposRecursoFisico.filter(t => t && t.trim() !== "").map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
              </div>
              <FormField control={formFisico.control} name="ubicacion" render={({ field }) => (<FormItem><FormLabel>Ubicación</FormLabel><FormControl><Input placeholder="Ej: Bloque C, Piso 2" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={formFisico.control} name="unidadAcademicaId" render={({ field }) => (<FormItem><FormLabel>Unidad Académica (Opcional)</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Asociar a Unidad..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--">Ninguna</SelectItem>{unidadesAcademicasMock.filter(ua => ua.id && ua.id.trim() !== "").map(ua => (<SelectItem key={ua.id} value={ua.id}>{ua.nombre}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={formFisico.control} name="programaId" render={({ field }) => (<FormItem><FormLabel>Programa (Opcional)</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} disabled={!formFisico.watch("unidadAcademicaId") || formFisico.watch("unidadAcademicaId") === "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Asociar a Programa..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--">Ninguno</SelectItem>{filteredProgramasFisico.filter(p=> p.id && p.id.trim() !== "").map(p => (<SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={formFisico.control} name="estado" render={({ field }) => (<FormItem><FormLabel>Estado (Opcional)</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona estado..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--" disabled>Selecciona estado...</SelectItem>{estadosRecurso.filter(e => e && e.trim() !== "").map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={formFisico.control} name="capacidad" render={({ field }) => (<FormItem><FormLabel>Capacidad (Opcional)</FormLabel><FormControl><Input type="number" placeholder="Ej: 30 personas" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={formFisico.control} name="observaciones" render={({ field }) => (<FormItem><FormLabel>Observaciones (Opcional)</FormLabel><FormControl><Textarea placeholder="Notas adicionales sobre el recurso..." {...field} /></FormControl><FormMessage /></FormItem>)} />
              <div className="flex justify-end gap-2">
                {editingRecursoFisicoId && <Button type="button" variant="outline" onClick={handleCancelEditFisico}>Cancelar</Button>}
                <Button type="submit">{editingRecursoFisicoId ? "Guardar Cambios" : "Añadir Recurso"}</Button>
              </div>
            </form>
          </Form>
          <Table aria-label="Tabla de Recursos Físicos">
            <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Tipo</TableHead><TableHead>Ubicación</TableHead><TableHead>Estado</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader>
            <TableBody>
              {recursosFisicos.map(r => (<TableRow key={r.id}><TableCell>{r.nombre}</TableCell><TableCell>{r.tipo}</TableCell><TableCell>{r.ubicacion}</TableCell><TableCell>{r.estado}</TableCell><TableCell className="space-x-1"><Button variant="ghost" size="icon" onClick={() => handleEditFisico(r)} aria-label={`Editar recurso físico ${r.nombre}`} title="Editar recurso físico"><FileEdit className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteFisico(r.id)} aria-label={`Eliminar recurso físico ${r.nombre}`} title="Eliminar recurso físico"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell></TableRow>))}
            </TableBody>
          </Table>
          {recursosFisicos.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay recursos físicos registrados.</p>}
        </CardContent>
      </Card>

      {/* Recursos Tecnológicos */}
      <Card className="mb-12">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Cpu className="h-6 w-6 text-primary" />Recursos Tecnológicos</CardTitle>
          <CardDescription>Gestiona software, hardware, plataformas virtuales y otros recursos TI.</CardDescription>
        </CardHeader>
        <CardContent>
           <Form {...formTecnologico}>
            <form onSubmit={formTecnologico.handleSubmit(onSubmitTecnologico)} className="space-y-6 mb-8 p-4 border rounded-md">
              <h3 className="text-lg font-medium">{editingRecursoTecnologicoId ? "Editar" : "Añadir"} Recurso Tecnológico</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={formTecnologico.control} name="nombre" render={({ field }) => (<FormItem><FormLabel>Nombre del Recurso</FormLabel><FormControl><Input placeholder="Ej: Licencia Matlab" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={formTecnologico.control} name="tipo" render={({ field }) => (<FormItem><FormLabel>Tipo</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--" disabled>Selecciona tipo...</SelectItem>{tiposRecursoTecnologico.filter(t => t && t.trim() !== "").map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
              </div>
              <FormField control={formTecnologico.control} name="descripcion" render={({ field }) => (<FormItem><FormLabel>Descripción (Opcional)</FormLabel><FormControl><Textarea placeholder="Versión, funcionalidades clave..." {...field} /></FormControl><FormMessage /></FormItem>)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={formTecnologico.control} name="unidadAcademicaId" render={({ field }) => (<FormItem><FormLabel>Unidad Académica (Opcional)</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Asociar a Unidad..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--">Ninguna</SelectItem>{unidadesAcademicasMock.filter(ua => ua.id && ua.id.trim() !== "").map(ua => (<SelectItem key={ua.id} value={ua.id}>{ua.nombre}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={formTecnologico.control} name="programaId" render={({ field }) => (<FormItem><FormLabel>Programa (Opcional)</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} disabled={!formTecnologico.watch("unidadAcademicaId") || formTecnologico.watch("unidadAcademicaId") === "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Asociar a Programa..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--">Ninguno</SelectItem>{filteredProgramasTecnologico.filter(p => p.id && p.id.trim() !== "").map(p => (<SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField control={formTecnologico.control} name="disponibilidad" render={({ field }) => (<FormItem><FormLabel>Disponibilidad (Opcional)</FormLabel><Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}><FormControl><SelectTrigger><SelectValue placeholder="Selecciona disponibilidad..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="--PLACEHOLDER--" disabled>Selecciona...</SelectItem>{["Alta", "Media", "Baja", "No Disponible"].map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                 <FormField control={formTecnologico.control} name="licencia" render={({ field }) => (<FormItem><FormLabel>Licencia (Opcional)</FormLabel><FormControl><Input placeholder="Ej: Campus flotante, 100 usuarios" {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={formTecnologico.control} name="observaciones" render={({ field }) => (<FormItem><FormLabel>Observaciones (Opcional)</FormLabel><FormControl><Textarea placeholder="Notas sobre mantenimiento, proveedores..." {...field} /></FormControl><FormMessage /></FormItem>)} />
              <div className="flex justify-end gap-2">
                {editingRecursoTecnologicoId && <Button type="button" variant="outline" onClick={handleCancelEditTecnologico}>Cancelar</Button>}
                <Button type="submit">{editingRecursoTecnologicoId ? "Guardar Cambios" : "Añadir Recurso"}</Button>
              </div>
            </form>
          </Form>
          <Table aria-label="Tabla de Recursos Tecnológicos">
            <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Tipo</TableHead><TableHead>Disponibilidad</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader>
            <TableBody>
              {recursosTecnologicos.map(r => (<TableRow key={r.id}><TableCell>{r.nombre}</TableCell><TableCell>{r.tipo}</TableCell><TableCell>{r.disponibilidad}</TableCell><TableCell className="space-x-1"><Button variant="ghost" size="icon" onClick={() => handleEditTecnologico(r)} aria-label={`Editar recurso tecnológico ${r.nombre}`} title="Editar recurso tecnológico"><FileEdit className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteTecnologico(r.id)} aria-label={`Eliminar recurso tecnológico ${r.nombre}`} title="Eliminar recurso tecnológico"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell></TableRow>))}
            </TableBody>
          </Table>
           {recursosTecnologicos.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay recursos tecnológicos registrados.</p>}
        </CardContent>
      </Card>

       {/* Recursos Financieros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><DollarSign className="h-6 w-6 text-primary"/>Recursos Financieros</CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-muted-foreground">
            La gestión detallada de presupuestos y finanzas se realiza a través de los sistemas financieros institucionales.
            En este módulo de calidad, la adecuación y suficiencia de los recursos financieros asignados a programas y funciones
            sustantivas se evalúa a través de los procesos de autoevaluación y los resultados se consolidan en el
            <Link href="/analisis-informes" className="text-primary hover:underline"> Módulo de Análisis y Generación de Informes</Link>.
          </p>
          <p className="text-muted-foreground mt-2">
            Puede consultar los documentos presupuestales y planes de inversión en el
            <Link href="/gestion-documental?funcionSustantiva=Gestión%20Institucional&tipoDocumento=Informe%20Financiero" className="text-primary hover:underline"> Módulo de Gestión Documental</Link>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default GestionRecursosPage;
