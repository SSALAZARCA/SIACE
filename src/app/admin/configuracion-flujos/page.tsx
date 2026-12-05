
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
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
  FormDescription,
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

// Constantes (idealmente vendrían de un archivo compartido)
const roles = [
  "Administrador General",
  "Director Unidad Educativa",
  "Coordinador de Programa",
  "Jefe Área (Investigación, Extensión, Bienestar, Internacionalización, Planeación/Gestión)",
  "Docente",
  "Estudiante",
  "Egresado",
  "Personal Administrativo",
  "Evaluador Interno/Externo",
] as const;

const funcionesSustantivas = [
  "Docencia",
  "Investigación",
  "Extensión",
  "Bienestar Universitario",
  "Internacionalización",
  "Gestión Institucional",
] as const;

// Esquema para un Paso del Flujo de Trabajo
const pasoWorkflowSchema = z.object({
  id: z.string().optional(),
  nombrePaso: z.string().min(1, "El nombre del paso es requerido."),
  orden: z.coerce.number().int().min(1, "El orden debe ser al menos 1."),
  rolResponsable: z.enum(roles, { required_error: "Selecciona un rol responsable." }),
  funcionesVinculadas: z.array(z.enum(funcionesSustantivas)).optional().default([]),
  descripcionPaso: z.string().optional(),
});
type PasoWorkflow = z.infer<typeof pasoWorkflowSchema>;

// Esquema para la Definición del Flujo de Trabajo
const workflowSchema = z.object({
  nombreFlujo: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres." }),
  descripcionFlujo: z.string().optional(),
  pasos: z.array(pasoWorkflowSchema).optional().default([]),
});
type WorkflowDefinition = z.infer<typeof workflowSchema> & { id: string };

const ConfiguracionFlujosPage = () => {
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([]);
  const [editingWorkflowId, setEditingWorkflowId] = useState<string | null>(null);

  const [isPasoModalOpen, setIsPasoModalOpen] = useState(false);
  const [editingPasoId, setEditingPasoId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof workflowSchema>>({
    resolver: zodResolver(workflowSchema),
    defaultValues: {
      nombreFlujo: "",
      descripcionFlujo: "",
      pasos: [],
    },
  });

  const pasoForm = useForm<z.infer<typeof pasoWorkflowSchema>>({
    resolver: zodResolver(pasoWorkflowSchema),
    defaultValues: {
      nombrePaso: "",
      orden: 1,
      rolResponsable: undefined,
      funcionesVinculadas: [],
      descripcionPaso: "",
    },
  });

  useEffect(() => {
    // Cargar flujos iniciales (simulado)
    const mockWorkflows: WorkflowDefinition[] = [
      {
        id: "wf1",
        nombreFlujo: "Proceso de Autoevaluación Programa Pregrado",
        descripcionFlujo: "Flujo estándar para la autoevaluación de programas.",
        pasos: [
          { id: "wf1-p1", nombrePaso: "Recolección de Datos", orden: 1, rolResponsable: "Coordinador de Programa", funcionesVinculadas: ["Docencia", "Investigación"], descripcionPaso: "Recopilar encuestas y evidencias." },
          { id: "wf1-p2", nombrePaso: "Análisis por Comité", orden: 2, rolResponsable: "Director Unidad Educativa", funcionesVinculadas: [], descripcionPaso: "Consolidar y analizar hallazgos." },
          { id: "wf1-p3", nombrePaso: "Elaboración Plan de Mejora", orden: 3, rolResponsable: "Coordinador de Programa", funcionesVinculadas: [], descripcionPaso: "Definir acciones correctivas." },
        ],
      },
      {
        id: "wf2",
        nombreFlujo: "Gestión de Proyectos de Investigación",
        descripcionFlujo: "Flujo para el ciclo de vida de proyectos de investigación.",
        pasos: [],
      },
    ];
    setWorkflows(mockWorkflows);
  }, []);

  const selectedWorkflow = workflows.find(wf => wf.id === editingWorkflowId);

  // --- Workflow ---
  function onSubmitWorkflow(values: z.infer<typeof workflowSchema>) {
    if (editingWorkflowId) {
      setWorkflows(prev => prev.map(wf => (wf.id === editingWorkflowId ? { ...wf, ...values } : wf)));
    } else {
      const newWorkflowId = `wf${Date.now()}`;
      const newWorkflow: WorkflowDefinition = { ...values, id: newWorkflowId, pasos: [] };
      setWorkflows(prev => [...prev, newWorkflow]);
      setEditingWorkflowId(newWorkflowId); // Auto-seleccionar el nuevo flujo
    }
    // No resetear el form si estamos editando, para mantener los pasos visibles.
    if (!editingWorkflowId) form.reset();
  }
  const handleEditWorkflow = (workflow: WorkflowDefinition) => { setEditingWorkflowId(workflow.id); form.reset(workflow); };
  const handleDeleteWorkflow = (id: string) => { setWorkflows(prev => prev.filter(wf => wf.id !== id)); if (id === editingWorkflowId) { setEditingWorkflowId(null); form.reset(); } };
  const handleCancelEditWorkflow = () => { setEditingWorkflowId(null); form.reset(); };

  // --- Paso Workflow ---
  const handleOpenPasoModal = (paso?: PasoWorkflow) => {
    if (paso) {
      setEditingPasoId(paso.id || null); // paso.id podría ser undefined si es uno recién añadido sin guardar aún
      pasoForm.reset(paso);
    } else {
      setEditingPasoId(null);
      pasoForm.reset({ nombrePaso: "", orden: (selectedWorkflow?.pasos?.length || 0) + 1, rolResponsable: undefined, funcionesVinculadas: [], descripcionPaso: "" });
    }
    setIsPasoModalOpen(true);
  };

  function onSubmitPaso(values: z.infer<typeof pasoWorkflowSchema>) {
    if (!editingWorkflowId) return;
    setWorkflows(prev => prev.map(wf => {
      if (wf.id === editingWorkflowId) {
        const updatedPasos = editingPasoId
          ? wf.pasos.map(p => (p.id === editingPasoId ? { ...p, ...values } : p))
          : [...wf.pasos, { ...values, id: `paso-${Date.now()}` }];
        // Reordenar pasos por el campo 'orden'
        updatedPasos.sort((a, b) => a.orden - b.orden);
        return { ...wf, pasos: updatedPasos };
      }
      return wf;
    }));
    setIsPasoModalOpen(false);
    setEditingPasoId(null);
  }

  const handleDeletePaso = (pasoId: string) => {
    if (!editingWorkflowId) return;
    setWorkflows(prev => prev.map(wf => {
      if (wf.id === editingWorkflowId) {
        const updatedPasos = wf.pasos.filter(p => p.id !== pasoId);
        return { ...wf, pasos: updatedPasos };
      }
      return wf;
    }));
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Configuración de Flujos de Trabajo
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Define y administra los flujos de trabajo para los procesos de evaluación y mejora.
      </p>

      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">{editingWorkflowId ? "Editar Flujo de Trabajo" : "Crear Nuevo Flujo de Trabajo"}</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmitWorkflow)} className="space-y-6">
            <FormField
              control={form.control}
              name="nombreFlujo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Flujo</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Evaluación de Docentes Semestral" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="descripcionFlujo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Breve descripción del propósito del flujo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-3">
              {editingWorkflowId && (<Button type="button" variant="outline" onClick={handleCancelEditWorkflow}>Cancelar Edición</Button>)}
              <Button type="submit">{editingWorkflowId ? "Guardar Cambios Flujo" : "Crear Flujo"}</Button>
            </div>
          </form>
        </Form>
      </div>

      {editingWorkflowId && selectedWorkflow && (
        <div className="mt-8 mb-6 p-6 border rounded-lg bg-card shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Pasos del Flujo: {selectedWorkflow.nombreFlujo}</h2>
            <Button onClick={() => handleOpenPasoModal()} size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Añadir Paso</Button>
          </div>
          {(selectedWorkflow.pasos && selectedWorkflow.pasos.length > 0) ? (
            <Table>
              <TableHeader><TableRow><TableHead>Orden</TableHead><TableHead>Nombre Paso</TableHead><TableHead>Rol Responsable</TableHead><TableHead>Funciones Vinculadas</TableHead><TableHead>Acciones</TableHead></TableRow></TableHeader>
              <TableBody>
                {selectedWorkflow.pasos.map((paso) => (
                  <TableRow key={paso.id}>
                    <TableCell>{paso.orden}</TableCell>
                    <TableCell>{paso.nombrePaso}</TableCell>
                    <TableCell>{paso.rolResponsable}</TableCell>
                    <TableCell>{paso.funcionesVinculadas?.join(', ') || "-"}</TableCell>
                    <TableCell className="space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenPasoModal(paso)} aria-label="Editar Paso"><FileEdit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeletePaso(paso.id!)} aria-label="Eliminar Paso"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : <p className="text-center text-muted-foreground mt-4">No hay pasos definidos para este flujo.</p>}
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Flujos de Trabajo Registrados</h2>
        <Table>
          <TableHeader><TableRow><TableHead>Nombre Flujo</TableHead><TableHead>Descripción</TableHead><TableHead className="text-center">Nº Pasos</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
          <TableBody>
            {workflows.map((wf) => (
              <TableRow key={wf.id}>
                <TableCell>{wf.nombreFlujo}</TableCell>
                <TableCell>{wf.descripcionFlujo || "-"}</TableCell>
                <TableCell className="text-center">{(wf.pasos || []).length}</TableCell>
                <TableCell className="text-right space-x-1">
                  <Button variant="ghost" size="icon" onClick={() => handleEditWorkflow(wf)} aria-label="Editar Flujo"><FileEdit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteWorkflow(wf.id)} aria-label="Eliminar Flujo"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {workflows.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay flujos de trabajo registrados.</p>}
      </div>

      {/* Modal para Pasos del Flujo de Trabajo */}
      <Dialog open={isPasoModalOpen} onOpenChange={setIsPasoModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{editingPasoId ? "Editar Paso del Flujo" : "Añadir Nuevo Paso al Flujo"}</DialogTitle></DialogHeader>
          <Form {...pasoForm}>
            <form onSubmit={pasoForm.handleSubmit(onSubmitPaso)} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
              <FormField control={pasoForm.control} name="nombrePaso" render={({ field }) => (<FormItem><FormLabel>Nombre del Paso</FormLabel><FormControl><Input placeholder="Ej: Revisión por Pares" {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={pasoForm.control} name="orden" render={({ field }) => (<FormItem><FormLabel>Orden del Paso</FormLabel><FormControl><Input type="number" min="1" {...field} /></FormControl><FormDescription>Número para secuenciar los pasos.</FormDescription><FormMessage /></FormItem>)} />
              <FormField
                control={pasoForm.control}
                name="rolResponsable"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rol Responsable</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un rol" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un rol</SelectItem>
                        {roles.filter(r => r && r.trim() !== "").map(rol => (<SelectItem key={rol} value={rol}>{rol}</SelectItem>))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={pasoForm.control}
                name="funcionesVinculadas"
                render={() => (
                  <FormItem>
                    <FormLabel>Funciones Sustantivas Vinculadas (Opcional)</FormLabel>
                    <div className="grid grid-cols-2 gap-2">
                      {funcionesSustantivas.filter(fs => fs && fs.trim() !== "").map((fs) => (
                        <FormField
                          key={fs}
                          control={pasoForm.control}
                          name="funcionesVinculadas"
                          render={({ field }) => (
                            <FormItem key={fs} className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(fs)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), fs])
                                      : field.onChange((field.value || [])?.filter(v => v !== fs));
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal text-sm">{fs}</FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={pasoForm.control} name="descripcionPaso" render={({ field }) => (<FormItem><FormLabel>Descripción del Paso (Opcional)</FormLabel><FormControl><Textarea placeholder="Detalles sobre la acción a realizar en este paso" {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary" onClick={() => setIsPasoModalOpen(false)}>Cancelar</Button></DialogClose>
                <Button type="submit">{editingPasoId ? "Guardar Cambios" : "Añadir Paso"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ConfiguracionFlujosPage;
    

    