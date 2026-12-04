"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus, CalendarPlus, FileText, CheckCircle, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import {
  getEvaluadores,
  invitarEvaluador,
  actualizarEstadoEvaluador,
  getVisitasEvaluacion,
  asignarVisita,
  registrarInforme,
} from "@/app/actions/evaluacion-externa";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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

// ── Form Schemas ─────────────────────────────────────────────────

const invitacionSchema = z.object({
  nombre: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres." }),
  email: z.string().email({ message: "Ingresa un email válido." }),
  especialidad: z.string().optional(),
  institucionOrigen: z.string().optional(),
});

const visitaSchema = z.object({
  evaluadorId: z.string().min(1, { message: "Selecciona un evaluador." }),
  cicloId: z.string().min(1, { message: "El ID del ciclo es requerido." }),
  programaId: z.string().optional(),
  fechaInicio: z.string().min(1, { message: "La fecha de inicio es requerida." }),
  fechaFin: z.string().optional(),
});

const informeSchema = z.object({
  hallazgos: z.string().optional(),
  recomendaciones: z.string().optional(),
  informe: z.string().optional(),
  estado: z.enum(["Programada", "EnCurso", "Finalizada"]),
});

type InvitacionForm = z.infer<typeof invitacionSchema>;
type VisitaForm = z.infer<typeof visitaSchema>;
type InformeForm = z.infer<typeof informeSchema>;

// ── Page Component ───────────────────────────────────────────────

const EvaluacionExternaPage = () => {
  const [evaluadores, setEvaluadores] = useState<any[]>([]);
  const [visitas, setVisitas] = useState<any[]>([]);
  const [editingVisitaId, setEditingVisitaId] = useState<string | null>(null);
  const [isInformeDialogOpen, setIsInformeDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("evaluadores");

  const invitacionForm = useForm<InvitacionForm>({
    resolver: zodResolver(invitacionSchema),
    defaultValues: { nombre: "", email: "", especialidad: "", institucionOrigen: "" },
  });

  const visitaForm = useForm<VisitaForm>({
    resolver: zodResolver(visitaSchema),
    defaultValues: { evaluadorId: "", cicloId: "", programaId: "", fechaInicio: "", fechaFin: "" },
  });

  const informeForm = useForm<InformeForm>({
    resolver: zodResolver(informeSchema),
    defaultValues: { hallazgos: "", recomendaciones: "", informe: "", estado: "Programada" },
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [evs, vis] = await Promise.all([getEvaluadores(), getVisitasEvaluacion()]);
    setEvaluadores(evs);
    setVisitas(vis);
  }

  function onSubmitInvitacion(values: InvitacionForm) {
    invitarEvaluador(values).then(() => {
      loadData();
      invitacionForm.reset();
    });
  }

  function onSubmitVisita(values: VisitaForm) {
    const data = {
      evaluadorId: values.evaluadorId,
      cicloId: values.cicloId,
      programaId: values.programaId || undefined,
      fechaInicio: new Date(values.fechaInicio),
      fechaFin: values.fechaFin ? new Date(values.fechaFin) : undefined,
    };
    asignarVisita(data).then(() => {
      loadData();
      visitaForm.reset();
    });
  }

  function handleInforme(visitaId: string) {
    setEditingVisitaId(visitaId);
    const visita = visitas.find((v) => v.id === visitaId);
    if (visita) {
      informeForm.reset({
        hallazgos: visita.hallazgos || "",
        recomendaciones: visita.recomendaciones || "",
        informe: visita.informe || "",
        estado: (visita.estado as any) || "Programada",
      });
    }
    setIsInformeDialogOpen(true);
  }

  function onSubmitInforme(values: InformeForm) {
    if (!editingVisitaId) return;
    registrarInforme(editingVisitaId, {
      ...values,
      hallazgos: values.hallazgos || undefined,
      recomendaciones: values.recomendaciones || undefined,
      informe: values.informe || undefined,
    }).then(() => {
      loadData();
      setIsInformeDialogOpen(false);
      setEditingVisitaId(null);
      informeForm.reset();
    });
  }

  function handleAccept(id: string) {
    actualizarEstadoEvaluador(id, "Aceptado").then(() => loadData());
  }

  function handleReject(id: string) {
    actualizarEstadoEvaluador(id, "Rechazado").then(() => loadData());
  }

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Evaluación Externa
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Gestiona evaluadores externos, asigna visitas de evaluación e informes.
      </p>

      {/* KPIs */}
      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Evaluadores</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{evaluadores.length}</div>
            <p className="text-xs text-muted-foreground">Registrados.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visitas Programadas</CardTitle>
            <CalendarPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visitas.filter((v) => v.estado === "Programada").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Curso</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visitas.filter((v) => v.estado === "EnCurso").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Finalizadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visitas.filter((v) => v.estado === "Finalizada").length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="evaluadores">Evaluadores Externos</TabsTrigger>
          <TabsTrigger value="visitas">Visitas de Evaluación</TabsTrigger>
        </TabsList>

        {/* Tab Evaluadores */}
        <TabsContent value="evaluadores">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Invitar Evaluador Externo</CardTitle>
              <CardDescription>Registra un nuevo evaluador externo para la institución.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...invitacionForm}>
                <form onSubmit={invitacionForm.handleSubmit(onSubmitInvitacion)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={invitacionForm.control}
                      name="nombre"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre *</FormLabel>
                          <FormControl>
                            <Input placeholder="Nombre completo del evaluador" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={invitacionForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="correo@ejemplo.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={invitacionForm.control}
                      name="especialidad"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Especialidad</FormLabel>
                          <FormControl>
                            <Input placeholder="Ej: Acreditación CNA" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={invitacionForm.control}
                      name="institucionOrigen"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Institución de Origen</FormLabel>
                          <FormControl>
                            <Input placeholder="Universidad de origen" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit">
                      <UserPlus className="mr-2 h-4 w-4" /> Invitar Evaluador
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Especialidad</TableHead>
                <TableHead>Institución Origen</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {evaluadores.map((ev) => (
                <TableRow key={ev.id}>
                  <TableCell>{ev.nombre}</TableCell>
                  <TableCell>{ev.email}</TableCell>
                  <TableCell>{ev.especialidad || "-"}</TableCell>
                  <TableCell>{ev.institucionOrigen || "-"}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        ev.estado === "Aceptado" || ev.estado === "Activo"
                          ? "bg-green-100 text-green-800"
                          : ev.estado === "Rechazado"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {ev.estado}
                    </span>
                  </TableCell>
                  <TableCell className="space-x-1">
                    {ev.estado === "Pendiente" && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => handleAccept(ev.id)}>
                          Aceptar
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleReject(ev.id)}>
                          Rechazar
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {evaluadores.length === 0 && (
            <p className="text-center text-muted-foreground mt-4">No hay evaluadores externos registrados.</p>
          )}
        </TabsContent>

        {/* Tab Visitas */}
        <TabsContent value="visitas">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Asignar Visita de Evaluación</CardTitle>
              <CardDescription>Programa una visita con un evaluador externo.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...visitaForm}>
                <form onSubmit={visitaForm.handleSubmit(onSubmitVisita)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={visitaForm.control}
                      name="evaluadorId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Evaluador *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona un evaluador" />
                            </SelectTrigger>
                            <SelectContent>
                              {evaluadores
                                .filter((e) => e.estado === "Aceptado" || e.estado === "Activo")
                                .map((e) => (
                                  <SelectItem key={e.id} value={e.id}>
                                    {e.nombre}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={visitaForm.control}
                      name="cicloId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ID Ciclo Evaluación *</FormLabel>
                          <FormControl>
                            <Input placeholder="ID del ciclo" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={visitaForm.control}
                      name="programaId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ID Programa (opcional)</FormLabel>
                          <FormControl>
                            <Input placeholder="ID del programa" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={visitaForm.control}
                      name="fechaInicio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fecha Inicio *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={visitaForm.control}
                      name="fechaFin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fecha Fin</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit">
                      <CalendarPlus className="mr-2 h-4 w-4" /> Asignar Visita
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Evaluador</TableHead>
                <TableHead>Ciclo</TableHead>
                <TableHead>Programa</TableHead>
                <TableHead>Fecha Inicio</TableHead>
                <TableHead>Fecha Fin</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visitas.map((vis) => (
                <TableRow key={vis.id}>
                  <TableCell>{vis.evaluador?.nombre || "N/A"}</TableCell>
                  <TableCell>{vis.ciclo?.nombre || vis.cicloId}</TableCell>
                  <TableCell>{vis.programa?.nombre || "-"}</TableCell>
                  <TableCell>
                    {vis.fechaInicio
                      ? new Date(vis.fechaInicio).toLocaleDateString("es-CO")
                      : "-"}
                  </TableCell>
                  <TableCell>
                    {vis.fechaFin
                      ? new Date(vis.fechaFin).toLocaleDateString("es-CO")
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        vis.estado === "Finalizada"
                          ? "bg-green-100 text-green-800"
                          : vis.estado === "EnCurso"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {vis.estado}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleInforme(vis.id)}>
                      <FileText className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {visitas.length === 0 && (
            <p className="text-center text-muted-foreground mt-4">No hay visitas de evaluación programadas.</p>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog Informe */}
      <Dialog open={isInformeDialogOpen} onOpenChange={setIsInformeDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Registrar Informe de Evaluación</DialogTitle>
            <DialogDescription>Completa los hallazgos, recomendaciones e informe de la visita.</DialogDescription>
          </DialogHeader>
          <Form {...informeForm}>
            <form onSubmit={informeForm.handleSubmit(onSubmitInforme)} className="space-y-4">
              <FormField
                control={informeForm.control}
                name="estado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado de la Visita</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Programada">Programada</SelectItem>
                        <SelectItem value="EnCurso">En Curso</SelectItem>
                        <SelectItem value="Finalizada">Finalizada</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={informeForm.control}
                name="hallazgos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hallazgos</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe los hallazgos de la visita..." rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={informeForm.control}
                name="recomendaciones"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recomendaciones</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Recomendaciones del evaluador..." rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={informeForm.control}
                name="informe"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Informe Completo</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Informe detallado de la evaluación externa..." rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancelar
                  </Button>
                </DialogClose>
                <Button type="submit">Guardar Informe</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EvaluacionExternaPage;
