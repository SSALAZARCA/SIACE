"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2, PlusCircle, RefreshCw, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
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
import { useToast } from "@/hooks/use-toast";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import {
  getAsignaturas,
  createAsignatura,
  updateAsignatura,
  deleteAsignatura,
  getDisponibilidadesDocente,
  createDisponibilidadDocente,
  updateDisponibilidadDocente,
  deleteDisponibilidadDocente,
  getDisponibilidadesEspacio,
  createDisponibilidadEspacio,
  updateDisponibilidadEspacio,
  deleteDisponibilidadEspacio,
  getDocentesParaHorarios,
  getAulas,
  getProgramasEducativos,
} from "@/app/actions/horarios";

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
const tiposDisponibilidad = ["Disponible", "No Disponible"] as const;
const tiposDisponibilidadEspacio = ["Disponible", "No Disponible", "Mantenimiento"] as const;

const horarioAsignaturaSchema = z.object({
  id: z.string().optional(),
  codigo: z.string().min(1, "El código es requerido."),
  nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres."),
  programaIds: z.array(z.string()).min(1, "Selecciona al menos un programa."),
  semestreNivel: z.coerce.number().int().min(1, "El semestre/nivel debe ser al menos 1."),
  creditos: z.coerce.number().int().min(0, "Los créditos deben ser 0 o más."),
  intensidadHorariaTeoricaSemanal: z.coerce.number().int().min(0).optional().nullable(),
  intensidadHorariaPracticaSemanal: z.coerce.number().int().min(0).optional().nullable(),
  intensidadHorariaLaboratorioSemanal: z.coerce.number().int().min(0).optional().nullable(),
  estimadoEstudiantesPorGrupo: z.coerce.number().int().min(1).optional().nullable(),
  numeroGrupos: z.coerce.number().int().min(1).default(1).optional().nullable(),
  requisitosAula: z.string().optional().nullable(),
  prerrequisitos: z.string().optional().nullable(),
  correquisitos: z.string().optional().nullable(),
  bloquesHorariosPreferidos: z.string().optional().nullable(),
  bloquesHorariosNoDisponibles: z.string().optional().nullable(),
});
type HorarioAsignatura = z.infer<typeof horarioAsignaturaSchema>;

const disponibilidadDocenteSchema = z.object({
  id: z.string().optional(),
  docenteId: z.string().min(1, "Selecciona un docente."),
  diaSemana: z.enum(diasSemana, { required_error: "Selecciona un día." }),
  horaInicio: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato HH:MM requerido."),
  horaFin: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato HH:MM requerido."),
  tipoDisponibilidad: z.enum(tiposDisponibilidad, { required_error: "Selecciona el tipo de disponibilidad." }),
  notas: z.string().optional().nullable(),
}).refine(data => data.horaFin > data.horaInicio, {
  message: "La hora de fin debe ser posterior a la hora de inicio.",
  path: ["horaFin"],
});
type DisponibilidadDocente = z.infer<typeof disponibilidadDocenteSchema> & { docenteNombre?: string };

const disponibilidadEspacioSchema = z.object({
  id: z.string().optional(),
  espacioId: z.string().min(1, "Selecciona un espacio físico."),
  diaSemana: z.enum(diasSemana, { required_error: "Selecciona un día." }),
  horaInicio: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato HH:MM requerido."),
  horaFin: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato HH:MM requerido."),
  tipoDisponibilidad: z.enum(tiposDisponibilidadEspacio, { required_error: "Selecciona el tipo de disponibilidad." }),
  notas: z.string().optional().nullable(),
}).refine(data => data.horaFin > data.horaInicio, {
  message: "La hora de fin debe ser posterior a la hora de inicio.",
  path: ["horaFin"],
});
type DisponibilidadEspacio = z.infer<typeof disponibilidadEspacioSchema> & { espacioNombre?: string };

interface ProgramMock { id: string; nombre: string; }
interface DocenteMock { id: string; nombre: string; source?: string; }
interface AulaMock { id: string; nombre: string; tipo: string; capacidad?: number; }

const GestionDatosHorariosPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Datos externos
  const [programas, setProgramas] = useState<ProgramMock[]>([]);
  const [docentes, setDocentes] = useState<DocenteMock[]>([]);
  const [espacios, setEspacios] = useState<AulaMock[]>([]);

  // Asignaturas
  const [asignaturas, setAsignaturas] = useState<HorarioAsignatura[]>([]);
  const [isAsignaturaModalOpen, setIsAsignaturaModalOpen] = useState(false);
  const [editingAsignatura, setEditingAsignatura] = useState<HorarioAsignatura | null>(null);

  const asignaturaForm = useForm<HorarioAsignatura>({
    resolver: zodResolver(horarioAsignaturaSchema),
    defaultValues: {
      codigo: "", nombre: "", programaIds: [], semestreNivel: 1, creditos: 0,
      intensidadHorariaTeoricaSemanal: 0, intensidadHorariaPracticaSemanal: 0, intensidadHorariaLaboratorioSemanal: 0,
      estimadoEstudiantesPorGrupo: 30, numeroGrupos: 1, requisitosAula: "",
      prerrequisitos: "", correquisitos: "", bloquesHorariosPreferidos: "", bloquesHorariosNoDisponibles: "",
    },
  });

  // Disponibilidad Docentes
  const [disponibilidadesDocentes, setDisponibilidadesDocentes] = useState<DisponibilidadDocente[]>([]);
  const [isDisponibilidadDocenteModalOpen, setIsDisponibilidadDocenteModalOpen] = useState(false);
  const [editingDisponibilidadDocente, setEditingDisponibilidadDocente] = useState<DisponibilidadDocente | null>(null);

  const disponibilidadDocenteForm = useForm<DisponibilidadDocente>({
    resolver: zodResolver(disponibilidadDocenteSchema),
    defaultValues: { docenteId: "", diaSemana: undefined, horaInicio: "07:00", horaFin: "09:00", tipoDisponibilidad: "Disponible", notas: "" },
  });

  // Disponibilidad Espacios Físicos
  const [disponibilidadesEspacios, setDisponibilidadesEspacios] = useState<DisponibilidadEspacio[]>([]);
  const [isDisponibilidadEspacioModalOpen, setIsDisponibilidadEspacioModalOpen] = useState(false);
  const [editingDisponibilidadEspacio, setEditingDisponibilidadEspacio] = useState<DisponibilidadEspacio | null>(null);

  const disponibilidadEspacioForm = useForm<DisponibilidadEspacio>({
    resolver: zodResolver(disponibilidadEspacioSchema),
    defaultValues: { espacioId: "", diaSemana: undefined, horaInicio: "07:00", horaFin: "18:00", tipoDisponibilidad: "Disponible", notas: "" },
  });

  // Carga de datos
  const cargarTodo = useCallback(async () => {
    setLoading(true);
    try {
      const [asigRes, dispDocRes, dispEspRes, docRes, aulaRes, progRes] = await Promise.all([
        getAsignaturas(),
        getDisponibilidadesDocente(),
        getDisponibilidadesEspacio(),
        getDocentesParaHorarios(),
        getAulas(),
        getProgramasEducativos(),
      ]);

      if (asigRes.success && asigRes.data) {
        const asigs = (asigRes.data as any[]).map(a => ({
          ...a,
          programaIds: (a.programaIds as string).split(",").map((s: string) => s.trim()),
        }));
        setAsignaturas(asigs);
      }
      if (dispDocRes.success && dispDocRes.data) setDisponibilidadesDocentes(dispDocRes.data as any);
      if (dispEspRes.success && dispEspRes.data) setDisponibilidadesEspacios(dispEspRes.data as any);
      if (docRes.success && docRes.data) setDocentes(docRes.data as any);
      if (aulaRes.success && aulaRes.data) setEspacios(aulaRes.data as any);
      if (progRes.success && progRes.data) setProgramas(progRes.data as any);
    } catch (err) {
      console.error("Error cargando datos:", err);
      toast({ title: "Error al cargar datos", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  // Efectos de reset para forms
  useEffect(() => {
    if (editingAsignatura) {
      asignaturaForm.reset({ ...editingAsignatura, programaIds: editingAsignatura.programaIds || [] });
    } else {
      asignaturaForm.reset({
        codigo: "", nombre: "", programaIds: [], semestreNivel: 1, creditos: 0,
        intensidadHorariaTeoricaSemanal: 0, intensidadHorariaPracticaSemanal: 0, intensidadHorariaLaboratorioSemanal: 0,
        estimadoEstudiantesPorGrupo: 30, numeroGrupos: 1, requisitosAula: "",
        prerrequisitos: "", correquisitos: "", bloquesHorariosPreferidos: "", bloquesHorariosNoDisponibles: "",
      });
    }
  }, [editingAsignatura, asignaturaForm]);

  useEffect(() => {
    if (editingDisponibilidadDocente) disponibilidadDocenteForm.reset(editingDisponibilidadDocente);
    else disponibilidadDocenteForm.reset({ docenteId: "", diaSemana: undefined, horaInicio: "07:00", horaFin: "09:00", tipoDisponibilidad: "Disponible", notas: "" });
  }, [editingDisponibilidadDocente, disponibilidadDocenteForm]);

  useEffect(() => {
    if (editingDisponibilidadEspacio) disponibilidadEspacioForm.reset(editingDisponibilidadEspacio);
    else disponibilidadEspacioForm.reset({ espacioId: "", diaSemana: undefined, horaInicio: "07:00", horaFin: "18:00", tipoDisponibilidad: "Disponible", notas: "" });
  }, [editingDisponibilidadEspacio, disponibilidadEspacioForm]);

  // Handlers asignaturas
  const handleAsignaturaSubmit = async (values: HorarioAsignatura) => {
    setSaving(true);
    try {
      const payload = {
        codigo: values.codigo,
        nombre: values.nombre,
        creditos: values.creditos || 0,
        semestreNivel: values.semestreNivel || 1,
        intensidadHorariaTeoricaSemanal: values.intensidadHorariaTeoricaSemanal ?? null,
        intensidadHorariaPracticaSemanal: values.intensidadHorariaPracticaSemanal ?? null,
        intensidadHorariaLaboratorioSemanal: values.intensidadHorariaLaboratorioSemanal ?? null,
        estimadoEstudiantesPorGrupo: values.estimadoEstudiantesPorGrupo ?? null,
        numeroGrupos: values.numeroGrupos || 1,
        requisitosAula: values.requisitosAula || null,
        prerrequisitos: values.prerrequisitos || null,
        correquisitos: values.correquisitos || null,
        bloquesHorariosPreferidos: values.bloquesHorariosPreferidos || null,
        bloquesHorariosNoDisponibles: values.bloquesHorariosNoDisponibles || null,
        programaIds: (values.programaIds || []).join(","),
      };

      const res = editingAsignatura
        ? await updateAsignatura(editingAsignatura.id!, payload)
        : await createAsignatura(payload);

      if (res.success) {
        toast({ title: editingAsignatura ? "Asignatura actualizada" : "Asignatura creada" });
        setIsAsignaturaModalOpen(false);
        setEditingAsignatura(null);
        cargarTodo();
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error al guardar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const openAsignaturaModal = (asignatura?: HorarioAsignatura) => { setEditingAsignatura(asignatura || null); setIsAsignaturaModalOpen(true); };

  const handleDeleteAsignatura = async (id: string) => {
    const res = await deleteAsignatura(id);
    if (res.success) {
      toast({ title: "Asignatura eliminada" });
      cargarTodo();
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  // Handlers disponibilidad docente
  const handleDisponibilidadDocenteSubmit = async (values: DisponibilidadDocente) => {
    setSaving(true);
    try {
      const payload = {
        docenteId: values.docenteId,
        diaSemana: values.diaSemana,
        horaInicio: values.horaInicio,
        horaFin: values.horaFin,
        tipoDisponibilidad: values.tipoDisponibilidad,
        notas: values.notas || null,
      };
      const res = editingDisponibilidadDocente
        ? await updateDisponibilidadDocente(editingDisponibilidadDocente.id!, payload)
        : await createDisponibilidadDocente(payload);

      if (res.success) {
        toast({ title: "Disponibilidad guardada" });
        setIsDisponibilidadDocenteModalOpen(false);
        setEditingDisponibilidadDocente(null);
        cargarTodo();
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    } finally {
      setSaving(false);
    }
  };

  const openDisponibilidadDocenteModal = (disp?: DisponibilidadDocente) => { setEditingDisponibilidadDocente(disp || null); setIsDisponibilidadDocenteModalOpen(true); };

  const handleDeleteDisponibilidadDocente = async (id: string) => {
    const res = await deleteDisponibilidadDocente(id);
    if (res.success) {
      toast({ title: "Disponibilidad eliminada" });
      cargarTodo();
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  // Handlers disponibilidad espacio
  const handleDisponibilidadEspacioSubmit = async (values: DisponibilidadEspacio) => {
    setSaving(true);
    try {
      const payload = {
        espacioId: values.espacioId,
        diaSemana: values.diaSemana,
        horaInicio: values.horaInicio,
        horaFin: values.horaFin,
        tipoDisponibilidad: values.tipoDisponibilidad,
        notas: values.notas || null,
      };
      const res = editingDisponibilidadEspacio
        ? await updateDisponibilidadEspacio(editingDisponibilidadEspacio.id!, payload)
        : await createDisponibilidadEspacio(payload);

      if (res.success) {
        toast({ title: "Disponibilidad guardada" });
        setIsDisponibilidadEspacioModalOpen(false);
        setEditingDisponibilidadEspacio(null);
        cargarTodo();
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    } finally {
      setSaving(false);
    }
  };

  const openDisponibilidadEspacioModal = (disp?: DisponibilidadEspacio) => { setEditingDisponibilidadEspacio(disp || null); setIsDisponibilidadEspacioModalOpen(true); };

  const handleDeleteDisponibilidadEspacio = async (id: string) => {
    const res = await deleteDisponibilidadEspacio(id);
    if (res.success) {
      toast({ title: "Disponibilidad eliminada" });
      cargarTodo();
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="container pt-20 flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Cargando datos de horarios...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container pt-10">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
            Gestión de Datos de Entrada para Horarios
          </h1>
          <p className="text-muted-foreground text-sm mb-8">
            Datos persistidos en la base de datos. Usa los datos de Programas, Docentes y Aulas existentes.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={cargarTodo} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refrescar
        </Button>
      </div>

      <Tabs defaultValue="asignaturas" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="asignaturas">Asignaturas ({asignaturas.length})</TabsTrigger>
          <TabsTrigger value="disponibilidad-docentes">Disponibilidad Docentes ({disponibilidadesDocentes.length})</TabsTrigger>
          <TabsTrigger value="disponibilidad-espacios">Disponibilidad Espacios ({disponibilidadesEspacios.length})</TabsTrigger>
        </TabsList>

        {/* Pestaña Asignaturas */}
        <TabsContent value="asignaturas">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Asignaturas</CardTitle>
                <Button onClick={() => openAsignaturaModal()} size="sm" disabled={saving}><PlusCircle className="mr-2 h-4 w-4" /> Añadir Asignatura</Button>
              </div>
              <CardDescription>Define las asignaturas que se incluirán en los horarios. Persistido en BD.</CardDescription>
            </CardHeader>
            <CardContent>
              {asignaturas.length > 0 ? (
                <Table aria-label="Tabla de Asignaturas">
                  <TableHeader><TableRow><TableHead>Código</TableHead><TableHead>Nombre</TableHead><TableHead>Programas</TableHead><TableHead>Sem.</TableHead><TableHead>Créd.</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {asignaturas.map(asig => (
                      <TableRow key={asig.id}>
                        <TableCell>{asig.codigo}</TableCell><TableCell>{asig.nombre}</TableCell>
                        <TableCell>{(asig.programaIds || []).map(pid => programas.find(p => p.id === pid)?.nombre || pid).join(', ')}</TableCell>
                        <TableCell>{asig.semestreNivel}</TableCell><TableCell>{asig.creditos}</TableCell>
                        <TableCell className="space-x-1">
                          <Button variant="ghost" size="icon" onClick={() => openAsignaturaModal(asig)} disabled={saving} aria-label={`Editar asignatura ${asig.nombre}`} title="Editar asignatura"><FileEdit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteAsignatura(asig.id!)} disabled={saving} aria-label={`Eliminar asignatura ${asig.nombre}`} title="Eliminar asignatura"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : <p className="text-muted-foreground text-center py-8">No hay asignaturas definidas.</p>}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pestaña Disponibilidad Docentes */}
        <TabsContent value="disponibilidad-docentes">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Disponibilidad de Docentes</CardTitle>
                <Button onClick={() => openDisponibilidadDocenteModal()} size="sm" disabled={saving}><PlusCircle className="mr-2 h-4 w-4" /> Añadir Disponibilidad</Button>
              </div>
              <CardDescription>Define los bloques horarios en los que los docentes están disponibles o no. Persistido en BD.</CardDescription>
            </CardHeader>
            <CardContent>
              {disponibilidadesDocentes.length > 0 ? (
                <Table aria-label="Tabla de Disponibilidad Docente">
                  <TableHeader><TableRow><TableHead>Docente</TableHead><TableHead>Día</TableHead><TableHead>Hora Inicio</TableHead><TableHead>Hora Fin</TableHead><TableHead>Tipo</TableHead><TableHead>Notas</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {[...disponibilidadesDocentes].sort((a, b) => {
                      const nombreA = docentes.find(d => d.id === a.docenteId)?.nombre || a.docenteId;
                      const nombreB = docentes.find(d => d.id === b.docenteId)?.nombre || b.docenteId;
                      return nombreA.localeCompare(nombreB);
                    }).map(disp => (
                      <TableRow key={disp.id}>
                        <TableCell>{docentes.find(d => d.id === disp.docenteId)?.nombre || disp.docenteId}</TableCell>
                        <TableCell>{disp.diaSemana}</TableCell><TableCell>{disp.horaInicio}</TableCell><TableCell>{disp.horaFin}</TableCell><TableCell>{disp.tipoDisponibilidad}</TableCell><TableCell>{disp.notas || "-"}</TableCell>
                        <TableCell className="space-x-1">
                          <Button variant="ghost" size="icon" onClick={() => openDisponibilidadDocenteModal(disp)} disabled={saving} aria-label="Editar disponibilidad docente" title="Editar disponibilidad docente"><FileEdit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteDisponibilidadDocente(disp.id!)} disabled={saving} aria-label="Eliminar disponibilidad docente" title="Eliminar disponibilidad docente"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : <p className="text-muted-foreground text-center py-8">No hay registros de disponibilidad docente.</p>}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pestaña Disponibilidad Espacios Físicos */}
        <TabsContent value="disponibilidad-espacios">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Disponibilidad de Espacios Físicos</CardTitle>
                <Button onClick={() => openDisponibilidadEspacioModal()} size="sm" disabled={saving}><PlusCircle className="mr-2 h-4 w-4" /> Añadir Disponibilidad</Button>
              </div>
              <CardDescription>Define los bloques horarios en los que los espacios físicos están disponibles o no. Persistido en BD.</CardDescription>
            </CardHeader>
            <CardContent>
              {disponibilidadesEspacios.length > 0 ? (
                <Table aria-label="Tabla de Disponibilidad de Espacios Físicos">
                  <TableHeader><TableRow><TableHead>Espacio Físico</TableHead><TableHead>Día</TableHead><TableHead>Hora Inicio</TableHead><TableHead>Hora Fin</TableHead><TableHead>Tipo</TableHead><TableHead>Notas</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {[...disponibilidadesEspacios].sort((a, b) => {
                      const nombreA = espacios.find(e => e.id === a.espacioId)?.nombre || a.espacioId;
                      const nombreB = espacios.find(e => e.id === b.espacioId)?.nombre || b.espacioId;
                      return nombreA.localeCompare(nombreB);
                    }).map(disp => (
                      <TableRow key={disp.id}>
                        <TableCell>{espacios.find(e => e.id === disp.espacioId)?.nombre || disp.espacioId}</TableCell>
                        <TableCell>{disp.diaSemana}</TableCell><TableCell>{disp.horaInicio}</TableCell><TableCell>{disp.horaFin}</TableCell><TableCell>{disp.tipoDisponibilidad}</TableCell><TableCell>{disp.notas || "-"}</TableCell>
                        <TableCell className="space-x-1">
                          <Button variant="ghost" size="icon" onClick={() => openDisponibilidadEspacioModal(disp)} disabled={saving} aria-label="Editar disponibilidad de espacio" title="Editar disponibilidad de espacio"><FileEdit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteDisponibilidadEspacio(disp.id!)} disabled={saving} aria-label="Eliminar disponibilidad de espacio" title="Eliminar disponibilidad de espacio"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : <p className="text-muted-foreground text-center py-8">No hay registros de disponibilidad de espacios.</p>}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal Formulario Asignatura */}
      <Dialog open={isAsignaturaModalOpen} onOpenChange={setIsAsignaturaModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingAsignatura ? "Editar" : "Añadir Nueva"} Asignatura</DialogTitle></DialogHeader>
          <Form {...asignaturaForm}>
            <form onSubmit={asignaturaForm.handleSubmit(handleAsignaturaSubmit)} className="space-y-4 py-2 pr-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={asignaturaForm.control} name="codigo" render={({ field }) => (<FormItem><FormLabel>Código Asignatura*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={asignaturaForm.control} name="nombre" render={({ field }) => (<FormItem><FormLabel>Nombre Asignatura*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={asignaturaForm.control} name="programaIds" render={() => (
                <FormItem>
                  <FormLabel>Programas Académicos Vinculados*</FormLabel>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 border p-3 rounded-md">
                    {programas.map((prog) => (
                      <FormField key={prog.id} control={asignaturaForm.control} name="programaIds"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl><Checkbox checked={field.value?.includes(prog.id)} onCheckedChange={(checked) => checked ? field.onChange([...field.value || [], prog.id]) : field.onChange((field.value || []).filter(id => id !== prog.id))} /></FormControl>
                            <FormLabel className="font-normal text-sm">{prog.nombre}</FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div><FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <FormField control={asignaturaForm.control} name="semestreNivel" render={({ field }) => (<FormItem><FormLabel>Semestre/Nivel*</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={asignaturaForm.control} name="creditos" render={({ field }) => (<FormItem><FormLabel>Créditos*</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={asignaturaForm.control} name="estimadoEstudiantesPorGrupo" render={({ field }) => (<FormItem><FormLabel>Est. por Grupo</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={asignaturaForm.control} name="numeroGrupos" render={({ field }) => (<FormItem><FormLabel>Nº Grupos</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <h4 className="font-medium text-sm pt-2">Intensidad Horaria Semanal (Opcional)</h4>
              <div className="grid grid-cols-3 gap-4">
                <FormField control={asignaturaForm.control} name="intensidadHorariaTeoricaSemanal" render={({ field }) => (<FormItem><FormLabel>Teórica</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={asignaturaForm.control} name="intensidadHorariaPracticaSemanal" render={({ field }) => (<FormItem><FormLabel>Práctica</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={asignaturaForm.control} name="intensidadHorariaLaboratorioSemanal" render={({ field }) => (<FormItem><FormLabel>Laboratorio</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={asignaturaForm.control} name="requisitosAula" render={({ field }) => (<FormItem><FormLabel>Requisitos de Aula (Opcional)</FormLabel><FormControl><Textarea placeholder="Ej: Proyector, Laboratorio Quím." {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={asignaturaForm.control} name="prerrequisitos" render={({ field }) => (<FormItem><FormLabel>Prerrequisitos (Opcional)</FormLabel><FormControl><Input placeholder="Códigos separados por coma" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={asignaturaForm.control} name="correquisitos" render={({ field }) => (<FormItem><FormLabel>Correquisitos (Opcional)</FormLabel><FormControl><Input placeholder="Códigos separados por coma" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={asignaturaForm.control} name="bloquesHorariosPreferidos" render={({ field }) => (<FormItem><FormLabel>Bloques Horarios Preferidos (Opcional)</FormLabel><FormControl><Textarea placeholder="Ej: Lunes 8-10 AM, Martes después de 2 PM" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={asignaturaForm.control} name="bloquesHorariosNoDisponibles" render={({ field }) => (<FormItem><FormLabel>Bloques Horarios No Disponibles (Opcional)</FormLabel><FormControl><Textarea placeholder="Ej: Viernes en la tarde" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              <DialogFooter><DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose><Button type="submit" disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}{editingAsignatura ? "Guardar Cambios" : "Añadir Asignatura"}</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Modal Formulario Disponibilidad Docente */}
      <Dialog open={isDisponibilidadDocenteModalOpen} onOpenChange={setIsDisponibilidadDocenteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingDisponibilidadDocente ? "Editar" : "Añadir"} Disponibilidad Docente</DialogTitle></DialogHeader>
          <Form {...disponibilidadDocenteForm}>
            <form onSubmit={disponibilidadDocenteForm.handleSubmit(handleDisponibilidadDocenteSubmit)} className="space-y-4 py-2">
              <FormField control={disponibilidadDocenteForm.control} name="docenteId" render={({ field }) => (
                <FormItem><FormLabel>Docente*</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un docente" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {docentes.map(doc => (<SelectItem key={doc.id} value={doc.id}>{doc.nombre}</SelectItem>))}
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <FormField control={disponibilidadDocenteForm.control} name="diaSemana" render={({ field }) => (
                <FormItem><FormLabel>Día de la Semana*</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un día" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {diasSemana.map(dia => (<SelectItem key={dia} value={dia}>{dia}</SelectItem>))}
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <div className="grid grid-cols-2 gap-4">
                <FormField control={disponibilidadDocenteForm.control} name="horaInicio" render={({ field }) => (<FormItem><FormLabel>Hora Inicio*</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={disponibilidadDocenteForm.control} name="horaFin" render={({ field }) => (<FormItem><FormLabel>Hora Fin*</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={disponibilidadDocenteForm.control} name="tipoDisponibilidad" render={({ field }) => (
                <FormItem><FormLabel>Tipo de Disponibilidad*</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {tiposDisponibilidad.map(tipo => (<SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>))}
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <FormField control={disponibilidadDocenteForm.control} name="notas" render={({ field }) => (<FormItem><FormLabel>Notas (Opcional)</FormLabel><FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              <DialogFooter><DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose><Button type="submit" disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}{editingDisponibilidadDocente ? "Guardar Cambios" : "Añadir Bloque"}</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Modal Formulario Disponibilidad Espacio Físico */}
      <Dialog open={isDisponibilidadEspacioModalOpen} onOpenChange={setIsDisponibilidadEspacioModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editingDisponibilidadEspacio ? "Editar" : "Añadir"} Disponibilidad Espacio Físico</DialogTitle></DialogHeader>
          <Form {...disponibilidadEspacioForm}>
            <form onSubmit={disponibilidadEspacioForm.handleSubmit(handleDisponibilidadEspacioSubmit)} className="space-y-4 py-2">
              <FormField control={disponibilidadEspacioForm.control} name="espacioId" render={({ field }) => (
                <FormItem><FormLabel>Espacio Físico*</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un espacio" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {espacios.map(esp => (<SelectItem key={esp.id} value={esp.id}>{esp.nombre} ({esp.tipo})</SelectItem>))}
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <FormField control={disponibilidadEspacioForm.control} name="diaSemana" render={({ field }) => (
                <FormItem><FormLabel>Día de la Semana*</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un día" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {diasSemana.map(dia => (<SelectItem key={dia} value={dia}>{dia}</SelectItem>))}
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <div className="grid grid-cols-2 gap-4">
                <FormField control={disponibilidadEspacioForm.control} name="horaInicio" render={({ field }) => (<FormItem><FormLabel>Hora Inicio*</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={disponibilidadEspacioForm.control} name="horaFin" render={({ field }) => (<FormItem><FormLabel>Hora Fin*</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={disponibilidadEspacioForm.control} name="tipoDisponibilidad" render={({ field }) => (
                <FormItem><FormLabel>Tipo de Disponibilidad*</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tipo" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {tiposDisponibilidadEspacio.map(tipo => (<SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>))}
                    </SelectContent>
                  </Select><FormMessage />
                </FormItem>
              )}/>
              <FormField control={disponibilidadEspacioForm.control} name="notas" render={({ field }) => (<FormItem><FormLabel>Notas (Opcional)</FormLabel><FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              <DialogFooter><DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose><Button type="submit" disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}{editingDisponibilidadEspacio ? "Guardar Cambios" : "Añadir Bloque"}</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GestionDatosHorariosPage;