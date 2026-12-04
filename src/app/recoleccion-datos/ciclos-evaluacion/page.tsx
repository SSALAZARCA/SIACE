
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FileEdit, Trash2, CalendarIcon, ListChecks } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox"; 
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
  { id: "prog3", nombre: "Curso de Comando" },
];

const modelosEvaluacionMock = [
  { id: "mod1", nombreModelo: "Modelo Acreditación CNA 2024" },
  { id: "mod2", nombreModelo: "Modelo Autoevaluación Interna" },
];

// --- Datos Simulados de Flujos de Trabajo ---
const rolesMock = [ 
  "Administrador General", "Director Unidad Educativa", "Coordinador de Programa", 
  "Jefe Área (Investigación, Extensión, Bienestar, Internacionalización, Planeación/Gestión)", 
  "Docente", "Estudiante", "Egresado", "Personal Administrativo", "Evaluador Interno/Externo"
] as const;

const funcionesSustantivasMock = [ 
  "Docencia", "Investigación", "Extensión", "Bienestar Universitario", 
  "Internacionalización", "Gestión Institucional"
] as const;

interface PasoWorkflowSimulado {
  id: string;
  nombrePaso: string;
  orden: number;
  rolResponsable: typeof rolesMock[number];
  funcionesVinculadas: Array<typeof funcionesSustantivasMock[number]>;
  descripcionPaso?: string;
}
interface WorkflowSimulado {
  id: string;
  nombreFlujo: string;
  descripcionFlujo?: string;
  pasos: PasoWorkflowSimulado[];
}
const workflowsMock: WorkflowSimulado[] = [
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
    pasos: [
      { id: "wf2-p1", nombrePaso: "Presentación Propuesta", orden: 1, rolResponsable: "Docente", funcionesVinculadas: ["Investigación"], descripcionPaso: "Elaborar y presentar propuesta de proyecto." },
      { id: "wf2-p2", nombrePaso: "Revisión Comité Ética", orden: 2, rolResponsable: "Jefe Área (Investigación, Extensión, Bienestar, Internacionalización, Planeación/Gestión)", funcionesVinculadas: ["Investigación"], descripcionPaso: "Evaluar implicaciones éticas." },
      { id: "wf2-p3", nombrePaso: "Ejecución y Seguimiento", orden: 3, rolResponsable: "Docente", funcionesVinculadas: ["Investigación"], descripcionPaso: "Desarrollar proyecto y reportar avances." },
      { id: "wf2-p4", nombrePaso: "Informe Final y Divulgación", orden: 4, rolResponsable: "Docente", funcionesVinculadas: ["Investigación", "Extensión"], descripcionPaso: "Presentar resultados y socializar." },
    ],
  },
];
// --- FIN: Datos Simulados de Flujos de Trabajo ---

const estadosCiclo = ["Planificado", "Activo", "Finalizado", "Cerrado"] as const;
const tiposCiclo = ["Autoevaluación", "Evaluación Externa", "Seguimiento"] as const;

const formSchema = z.object({
  nombre: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres." }),
  tipoCiclo: z.enum(tiposCiclo),
  modeloEvaluacionId: z.string().min(1, { message: "Debes seleccionar un modelo de evaluación." }),
  programasAplicablesIds: z.array(z.string()).min(1, { message: "Selecciona al menos un programa." }),
  fechaInicio: z.date({ required_error: "La fecha de inicio es requerida." }),
  fechaFin: z.date({ required_error: "La fecha de fin es requerida." }),
  descripcion: z.string().optional(),
  estado: z.enum(estadosCiclo),
  workflowId: z.string().optional(), 
});

type CicloEvaluacion = z.infer<typeof formSchema> & { id: string };

const CiclosEvaluacionPage = () => {
  const [ciclos, setCiclos] = useState<CicloEvaluacion[]>([]);
  const [editingCicloId, setEditingCicloId] = useState<string | null>(null);
  const [isWorkflowModalOpen, setIsWorkflowModalOpen] = useState(false);
  const [selectedCicloForWorkflow, setSelectedCicloForWorkflow] = useState<CicloEvaluacion | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: "",
      tipoCiclo: undefined,
      modeloEvaluacionId: "--PLACEHOLDER--",
      programasAplicablesIds: [],
      fechaInicio: undefined,
      fechaFin: undefined,
      descripcion: "",
      estado: undefined,
      workflowId: "--PLACEHOLDER--",
    },
  });

  useEffect(() => {
    const mockCiclos: CicloEvaluacion[] = [
       { id: "ciclo1", nombre: "Autoevaluación 2024-I", tipoCiclo: "Autoevaluación", modeloEvaluacionId: "mod2", programasAplicablesIds: ["prog1", "prog2"], fechaInicio: new Date(2024, 0, 15), fechaFin: new Date(2024, 5, 30), estado: "Activo", descripcion: "Proceso de autoevaluación semestral.", workflowId: "wf1" },
       { id: "ciclo2", nombre: "Evaluación Externa Ing. Sistemas", tipoCiclo: "Evaluación Externa", modeloEvaluacionId: "mod1", programasAplicablesIds: ["prog1"], fechaInicio: new Date(2024, 8, 1), fechaFin: new Date(2024, 8, 15), estado: "Planificado", descripcion: "Visita de pares externos CNA." },
    ];
    setCiclos(mockCiclos);
  }, []);

  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingCicloId) {
       setCiclos(prev => prev.map(c => c.id === editingCicloId ? { ...values, id: editingCicloId } : c));
       setEditingCicloId(null);
     } else {
       const newCicloId = `ciclo${Date.now()}`;
       const newCiclo: CicloEvaluacion = { ...values, id: newCicloId };
       setCiclos(prev => [...prev, newCiclo]);
     }
     form.reset({
        nombre: "", tipoCiclo: undefined, modeloEvaluacionId: "--PLACEHOLDER--", programasAplicablesIds: [],
        fechaInicio: undefined, fechaFin: undefined, descripcion: "", estado: undefined, workflowId: "--PLACEHOLDER--",
     });
  }

   const handleEdit = (ciclo: CicloEvaluacion) => {
    setEditingCicloId(ciclo.id);
    form.reset({
        ...ciclo,
        fechaInicio: ciclo.fechaInicio instanceof Date ? ciclo.fechaInicio : new Date(ciclo.fechaInicio),
        fechaFin: ciclo.fechaFin instanceof Date ? ciclo.fechaFin : new Date(ciclo.fechaFin),
        workflowId: ciclo.workflowId || "--PLACEHOLDER--",
        modeloEvaluacionId: ciclo.modeloEvaluacionId || "--PLACEHOLDER--",
    });
  };

  const handleDelete = (id: string) => {
     setCiclos(prev => prev.filter(c => c.id !== id));
     if (id === editingCicloId) {
        setEditingCicloId(null);
        form.reset({
            nombre: "", tipoCiclo: undefined, modeloEvaluacionId: "--PLACEHOLDER--", programasAplicablesIds: [],
            fechaInicio: undefined, fechaFin: undefined, descripcion: "", estado: undefined, workflowId: "--PLACEHOLDER--",
        });
     }
  };

   const handleCancelEdit = () => {
    setEditingCicloId(null);
    form.reset({
        nombre: "", tipoCiclo: undefined, modeloEvaluacionId: "--PLACEHOLDER--", programasAplicablesIds: [],
        fechaInicio: undefined, fechaFin: undefined, descripcion: "", estado: undefined, workflowId: "--PLACEHOLDER--",
    });
  };

  const handleViewWorkflow = (ciclo: CicloEvaluacion) => {
    setSelectedCicloForWorkflow(ciclo);
    setIsWorkflowModalOpen(true);
  };
  
  const workflowDetails = selectedCicloForWorkflow?.workflowId 
    ? workflowsMock.find(wf => wf.id === selectedCicloForWorkflow.workflowId) 
    : null;

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Listado de Ciclos de Evaluación
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Administra los periodos o ciclos en los que se realizan procesos de evaluación.
      </p>

       <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
             {editingCicloId ? "Editar Ciclo" : "Crear Nuevo Ciclo"}
         </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="nombre" render={({ field }) => ( <FormItem> <FormLabel>Nombre del Ciclo</FormLabel> <FormControl> <Input placeholder="Ej: Autoevaluación 2024-II" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
              <FormField control={form.control} name="tipoCiclo" 
                render={({ field }) => ( 
                  <FormItem> 
                    <FormLabel>Tipo de Ciclo</FormLabel> 
                    <Select 
                      onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} 
                      value={field.value === undefined || field.value === null ? "--PLACEHOLDER--" : field.value} 
                      required
                    > 
                      <SelectTrigger> <SelectValue placeholder="Selecciona el tipo" /> </SelectTrigger>
                      <SelectContent> 
                        <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un tipo</SelectItem> 
                        {tiposCiclo.filter(t => t && t.trim() !== "").map(tipo => ( <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem> ))} 
                      </SelectContent> 
                    </Select> 
                    <FormMessage /> 
                  </FormItem> 
                )}
              />
            </div>
            <FormField control={form.control} name="modeloEvaluacionId" 
              render={({ field }) => ( 
                <FormItem> 
                  <FormLabel>Modelo de Evaluación Asociado</FormLabel> 
                  <Select 
                    onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} 
                    value={field.value === undefined || field.value === null || field.value === "" ? "--PLACEHOLDER--" : field.value} 
                    required
                  > 
                    <SelectTrigger> <SelectValue placeholder="Selecciona un modelo" /> </SelectTrigger>
                    <SelectContent> 
                      <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un modelo</SelectItem> 
                      {modelosEvaluacionMock.filter(m => m.id && m.id.trim() !== "").map(mod => ( <SelectItem key={mod.id} value={mod.id}>{mod.nombreModelo}</SelectItem> ))} 
                    </SelectContent> 
                  </Select> 
                  <FormMessage /> 
                </FormItem> 
              )}
            />
            <FormField control={form.control} name="workflowId" 
              render={({ field }) => ( 
                <FormItem> 
                  <FormLabel>Flujo de Trabajo Asociado (Opcional)</FormLabel> 
                  <Select 
                    onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} 
                    value={field.value === undefined || field.value === null || field.value === "" ? "--PLACEHOLDER--" : field.value}
                  > 
                     <SelectTrigger> <SelectValue placeholder="Selecciona un flujo de trabajo" /> </SelectTrigger> 
                    <SelectContent> 
                      <SelectItem value="--PLACEHOLDER--">Ninguno</SelectItem> 
                      {workflowsMock.filter(wf => wf.id && wf.id.trim() !== "").map(wf => ( <SelectItem key={wf.id} value={wf.id}>{wf.nombreFlujo}</SelectItem> ))} 
                    </SelectContent> 
                  </Select> 
                  <FormMessage /> 
                </FormItem> 
              )}
            />
            <FormField control={form.control} name="programasAplicablesIds" render={() => ( <FormItem> <FormLabel>Programas Educativos Aplicables</FormLabel> <FormDescription> Selecciona los programas que cubre este ciclo. </FormDescription> <div className="grid grid-cols-2 md:grid-cols-3 gap-2"> {programasEducativosMock.filter(p => p.id && p.id.trim() !== "").map((prog) => ( <FormField key={prog.id} control={form.control} name="programasAplicablesIds" render={({ field }) => { return ( <FormItem key={prog.id} className="flex flex-row items-start space-x-3 space-y-0"> <FormControl> <Checkbox checked={field.value?.includes(prog.id)} onCheckedChange={(checked) => { return checked ? field.onChange([...(field.value || []), prog.id]) : field.onChange( (field.value || [])?.filter( (value) => value !== prog.id ) ) }} /> </FormControl> <FormLabel className="font-normal"> {prog.nombre} </FormLabel> </FormItem> ) }} /> ))} </div> <FormMessage /> </FormItem> )}/>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
                control={form.control}
                name="fechaInicio"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Inicio</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}
                        >
                          <span className="flex items-center justify-between w-full">
                            <span>{field.value ? format(field.value, "PPP", { locale: es }) : "Seleccionar fecha"}</span>
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fechaFin"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Fin</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}
                        >
                          <span className="flex items-center justify-between w-full">
                            <span>{field.value ? format(field.value, "PPP", { locale: es }) : "Seleccionar fecha"}</span>
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es}/>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField control={form.control} name="descripcion" render={({ field }) => ( <FormItem> <FormLabel>Descripción (Opcional)</FormLabel> <FormControl> <Textarea placeholder="Detalles adicionales sobre el ciclo" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="estado" 
              render={({ field }) => ( 
                <FormItem> 
                  <FormLabel>Estado</FormLabel> 
                  <Select 
                    onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} 
                    value={field.value === undefined || field.value === null ? "--PLACEHOLDER--" : field.value} 
                    required
                  > 
                    <SelectTrigger> <SelectValue placeholder="Selecciona el estado actual" /> </SelectTrigger>
                    <SelectContent> 
                      <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un estado</SelectItem> 
                      {estadosCiclo.filter(e => e && e.trim() !== "").map(est => ( <SelectItem key={est} value={est}>{est}</SelectItem> ))} 
                    </SelectContent> 
                  </Select> 
                  <FormMessage /> 
                </FormItem> 
              )}
            />
            <div className="flex justify-end gap-3"> {editingCicloId && ( <Button type="button" variant="outline" onClick={handleCancelEdit}> Cancelar Edición </Button> )} <Button type="submit"> {editingCicloId ? "Guardar Cambios" : "Crear Ciclo"} </Button> </div>
          </form>
        </Form>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Ciclos de Evaluación Registrados</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Modelo</TableHead>
              <TableHead>Programas</TableHead>
              <TableHead>Flujo de Trabajo</TableHead>
              <TableHead>Fecha Inicio</TableHead>
              <TableHead>Fecha Fin</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ciclos.map((ciclo) => {
               const modelo = modelosEvaluacionMock.find(m => m.id === ciclo.modeloEvaluacionId);
               const programas = programasEducativosMock.filter(p => ciclo.programasAplicablesIds.includes(p.id)).map(p => p.nombre);
               const workflow = workflowsMock.find(wf => wf.id === ciclo.workflowId);
               return (
                 <TableRow key={ciclo.id}>
                   <TableCell>{ciclo.nombre}</TableCell>
                   <TableCell>{ciclo.tipoCiclo}</TableCell>
                   <TableCell>{modelo ? modelo.nombreModelo : "N/A"}</TableCell>
                   <TableCell>{programas.join(", ") || "N/A"}</TableCell>
                   <TableCell>{workflow ? workflow.nombreFlujo : "N/A"}</TableCell>
                   <TableCell>{ciclo.fechaInicio instanceof Date ? format(ciclo.fechaInicio, "PPP", { locale: es }) : 'Fecha inválida'}</TableCell>
                   <TableCell>{ciclo.fechaFin instanceof Date ? format(ciclo.fechaFin, "PPP", { locale: es }) : 'Fecha inválida'}</TableCell>
                   <TableCell>{ciclo.estado}</TableCell>
                   <TableCell className="space-x-1">
                     <Button variant="ghost" size="icon" onClick={() => handleEdit(ciclo)} aria-label="Editar Ciclo"><FileEdit className="h-4 w-4" /></Button>
                     {workflow && (<Button variant="ghost" size="icon" onClick={() => handleViewWorkflow(ciclo)} aria-label="Ver Pasos del Flujo"><ListChecks className="h-4 w-4 text-blue-600" /></Button>)}
                     <Button variant="ghost" size="icon" onClick={() => handleDelete(ciclo.id)} aria-label="Eliminar Ciclo"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                   </TableCell>
                 </TableRow>
               );
             })}
          </TableBody>
        </Table>
         {ciclos.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay ciclos registrados.</p>}
      </div>

      <Dialog open={isWorkflowModalOpen} onOpenChange={setIsWorkflowModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Pasos del Flujo: {workflowDetails?.nombreFlujo}</DialogTitle>
            <DialogDescription>
              Ciclo de Evaluación: {selectedCicloForWorkflow?.nombre}
            </DialogDescription>
          </DialogHeader>
          {workflowDetails && workflowDetails.pasos.length > 0 ? (
            <div className="max-h-[60vh] overflow-y-auto py-4 pr-2">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Orden</TableHead>
                    <TableHead>Nombre Paso</TableHead>
                    <TableHead>Rol Responsable</TableHead>
                    <TableHead>Descripción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workflowDetails.pasos.sort((a,b) => a.orden - b.orden).map(paso => (
                    <TableRow key={paso.id}>
                      <TableCell>{paso.orden}</TableCell>
                      <TableCell>{paso.nombrePaso}</TableCell>
                      <TableCell>{paso.rolResponsable}</TableCell>
                      <TableCell>{paso.descripcionPaso || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              {workflowDetails ? "Este flujo no tiene pasos definidos." : "No se pudo cargar la información del flujo."}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary" onClick={() => { setIsWorkflowModalOpen(false); setSelectedCicloForWorkflow(null); }}>Cerrar</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default CiclosEvaluacionPage;
    
