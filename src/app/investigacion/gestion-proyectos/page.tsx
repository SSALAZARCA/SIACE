
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format, isValid, parseISO } from "date-fns";
import { es as esLocale } from "date-fns/locale";
import { FileEdit, Trash2, CalendarIcon, Upload, File as FileIcon, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";


// Mock data
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
];
const usuariosMock = [ 
    { id: "usr1", nombre: "Juan Pérez" },
    { id: "usr5", nombre: "Luisa Martínez" },
];

const formSchema = z.object({
  nombre: z.string().min(5, { message: "El nombre debe tener al menos 5 caracteres." }),
  descripcionProyecto: z.string().optional(),
  lineaInvestigacion: z.string().optional(),
  grupoInvestigacion: z.string().optional(),
  programaRef: z.string().min(1, { message: "Selecciona el programa educativo." }),
  fechaInicio: z.date({ required_error: "La fecha de inicio es requerida." }).nullable().optional(),
  fechaTermino: z.date().nullable().optional(), 
  responsableRef: z.string().min(1, { message: "Selecciona un responsable." }),
});

const soporteFormSchema = z.object({
    mesReporte: z.string().min(1, "Mes del reporte es requerido."),
    anoReporte: z.coerce.number().int().min(2000, "Año inválido.").max(new Date().getFullYear() + 5, "Año futuro inválido.").optional(),
    periodoReporteInicio: z.date().optional().nullable(),
    periodoReporteFin: z.date().optional().nullable(),
    fechaElaboracion: z.date({ required_error: "Fecha de elaboración requerida."}).optional().nullable(),
    elaboradoPor: z.string().min(1, "Elaborado por es requerido."),
    porcentajeAvanceReportado: z.coerce.number().min(0, "Debe ser >= 0").max(100, "Debe ser <= 100"),
    actividadesRealizadas: z.string().optional(),
    dificultadesEncontradas: z.string().optional(),
    proximosPasos: z.string().optional(),
    descripcionAdicional: z.string().optional(),
    archivoSoporte: z.any().refine((files) => files?.length >= 1, "El archivo PDF es requerido.").optional(),
});


type SoporteProyecto = {
    id: string;
    nombreArchivo: string;
    urlArchivo: string;
    fechaCarga: Date;
    mesReporte: string;
    anoReporte?: number;
    periodoReporteInicio?: Date | null;
    periodoReporteFin?: Date | null;
    fechaElaboracion?: Date | null;
    elaboradoPor: string;
    porcentajeAvanceReportado: number;
    actividadesRealizadas?: string;
    dificultadesEncontradas?: string;
    proximosPasos?: string;
    descripcionAdicional?: string;
};

type ProyectoInvestigacion = z.infer<typeof formSchema> & {
    id: string;
    soportes?: SoporteProyecto[];
    alertaPendiente?: boolean;
    porcentajeAvance: number;
};


const GestionProyectosPage = () => {
  const [proyectos, setProyectos] = useState<ProyectoInvestigacion[]>([]);
  const [editingProyectoId, setEditingProyectoId] = useState<string | null>(null);
  const [selectedProyecto, setSelectedProyecto] = useState<ProyectoInvestigacion | null>(null);
  const [isUploadingSoporte, setIsUploadingSoporte] = useState(false);
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    setClientReady(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: "",
      descripcionProyecto: "",
      lineaInvestigacion: "",
      grupoInvestigacion: "",
      programaRef: undefined, 
      fechaInicio: undefined, 
      fechaTermino: undefined, 
      responsableRef: undefined, 
    },
  });

  const soporteForm = useForm<z.infer<typeof soporteFormSchema>>({
      resolver: zodResolver(soporteFormSchema),
      defaultValues: {
          mesReporte: "",
          anoReporte: undefined, 
          periodoReporteInicio: undefined,
          periodoReporteFin: undefined,
          fechaElaboracion: undefined, 
          elaboradoPor: "",
          porcentajeAvanceReportado: 0,
          actividadesRealizadas: "",
          dificultadesEncontradas: "",
          proximosPasos: "",
          descripcionAdicional: "",
          archivoSoporte: undefined,
      }
  });
  
  useEffect(() => {
    if (selectedProyecto && typeof window !== 'undefined') { 
      soporteForm.setValue('fechaElaboracion', new Date());
      soporteForm.setValue('anoReporte', new Date().getFullYear());
      const responsable = usuariosMock.find(u => u.id === selectedProyecto.responsableRef);
      if (responsable) {
        soporteForm.setValue('elaboradoPor', responsable.nombre);
      }
      soporteForm.setValue('porcentajeAvanceReportado', selectedProyecto.porcentajeAvance || 0);
    }
  }, [selectedProyecto, soporteForm]);


  const safeFormatDate = (dateSource: Date | string | undefined | null): string => {
    if (!dateSource) {
        return 'N/A';
    }
    try {
      let dateObj: Date;
      if (dateSource instanceof Date) {
        dateObj = dateSource;
      } else if (typeof dateSource === 'string' && dateSource.trim() !== "") {
        dateObj = parseISO(dateSource);
      } else {
        return 'Fecha inválida (tipo)';
      }

      if (!isValid(dateObj)) {
        return 'Fecha inválida';
      }
      
      const formatOptions: { locale?: any } = {};
      if (esLocale) { 
        formatOptions.locale = esLocale;
      }
      return format(dateObj, "PPP", formatOptions);
    } catch (error) {
      console.error("Error formatting date:", error, "Input:", dateSource);
      return 'Error fecha';
    }
  };

  useEffect(() => {
    const hoy = new Date();
    const primerDiaMesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    const mockProyectos: ProyectoInvestigacion[] = [
      { id: "proyInv1", nombre: "Desarrollo App Móvil X", descripcionProyecto: "Una aplicación para mejorar la logística interna.", lineaInvestigacion: "Ingeniería de Software", grupoInvestigacion: "GISI", programaRef: "prog1", fechaInicio: parseISO("2024-01-15"), responsableRef: "usr1", porcentajeAvance: 75, soportes: [
          { id: "sop1", nombreArchivo: "Acta_Kickoff.pdf", urlArchivo: "#", fechaCarga: parseISO("2024-01-20"), mesReporte: "Enero", anoReporte: 2024, fechaElaboracion: parseISO("2024-01-19"), elaboradoPor: "Juan Pérez", porcentajeAvanceReportado: 10, actividadesRealizadas: "Reunión inicial, definición de alcance.", proximosPasos: "Desarrollo de mockups."},
          { id: "sop2", nombreArchivo: "Informe_Febrero.docx", urlArchivo: "#", fechaCarga: parseISO("2024-02-28"), mesReporte: "Febrero", anoReporte: 2024, fechaElaboracion: parseISO("2024-02-27"), elaboradoPor: "Juan Pérez", porcentajeAvanceReportado: 40, actividadesRealizadas: "Diseño de mockups, inicio desarrollo frontend."},
          { id: "sop3", nombreArchivo: "Avance_Marzo.pdf", urlArchivo: "#", fechaCarga: parseISO("2024-03-30"), mesReporte: "Marzo", anoReporte: 2024, fechaElaboracion: parseISO("2024-03-29"), elaboradoPor: "Juan Pérez", porcentajeAvanceReportado: 75, actividadesRealizadas: "Desarrollo backend, pruebas iniciales."},
      ]},
      { id: "proyInv2", nombre: "Análisis Ciberseguridad Infraestructuras Críticas", programaRef: "prog2", fechaInicio: parseISO("2023-09-01"), fechaTermino: parseISO("2024-08-31"), responsableRef: "usr5", porcentajeAvance: 40, soportes: [
          { id: "sop4", nombreArchivo: "Resultados_Abril.pdf", urlArchivo: "#", fechaCarga: parseISO("2024-04-15"), mesReporte: "Abril", anoReporte: 2024, fechaElaboracion: parseISO("2024-04-14"), elaboradoPor: "Luisa Martínez", porcentajeAvanceReportado: 40, actividadesRealizadas: "Recolección de datos, análisis preliminar."},
      ]},
    ];

     const proyectosActualizados = mockProyectos.map(p => {
         const ultimoSoporte = p.soportes?.sort((a, b) => new Date(b.fechaCarga).getTime() - new Date(a.fechaCarga).getTime())[0];
         const tieneSoporteMesActual = ultimoSoporte && new Date(ultimoSoporte.fechaCarga) >= primerDiaMesActual;
         const isActive = !p.fechaTermino || (new Date(p.fechaTermino) >= hoy);
         return {
             ...p,
             alertaPendiente: isActive && !tieneSoporteMesActual
         };
     });
    setProyectos(proyectosActualizados);
  }, []);


  function onSubmit(values: z.infer<typeof formSchema>) {
     if (editingProyectoId) {
       setProyectos(prev => prev.map(p => p.id === editingProyectoId ? { ...p, ...values, id: editingProyectoId } : p));
       setEditingProyectoId(null);
       console.log("Proyecto editado:", { ...values, id: editingProyectoId });
     } else {
       const newProyectoId = `proyInv${proyectos.length + 1}`;
       const newProyecto: ProyectoInvestigacion = { ...values, id: newProyectoId, porcentajeAvance: 0, soportes: [], alertaPendiente: true };
       setProyectos(prev => [newProyecto, ...prev]);
       console.log("Proyecto creado:", newProyecto);
     }
     form.reset();
     setSelectedProyecto(null);
  }

  const handleEdit = (proyecto: ProyectoInvestigacion) => {
    setEditingProyectoId(proyecto.id);
    setSelectedProyecto(null);
    form.reset({
        nombre: proyecto.nombre,
        descripcionProyecto: proyecto.descripcionProyecto,
        lineaInvestigacion: proyecto.lineaInvestigacion,
        grupoInvestigacion: proyecto.grupoInvestigacion,
        programaRef: proyecto.programaRef,
        fechaInicio: proyecto.fechaInicio ? (proyecto.fechaInicio instanceof Date ? proyecto.fechaInicio : parseISO(proyecto.fechaInicio as any) ) : undefined,
        fechaTermino: proyecto.fechaTermino ? (proyecto.fechaTermino instanceof Date ? proyecto.fechaTermino : parseISO(proyecto.fechaTermino as any) ) : undefined,
        responsableRef: proyecto.responsableRef,
    });
  };

  const handleDelete = (id: string) => {
     setProyectos(prev => prev.filter(p => p.id !== id));
     console.log("Proyecto eliminado:", id);
     if (id === editingProyectoId) {
        setEditingProyectoId(null);
        form.reset();
     }
      if (id === selectedProyecto?.id) {
         setSelectedProyecto(null);
     }
  };

  const handleCancelEdit = () => {
    setEditingProyectoId(null);
    form.reset();
  };

  const handleVerSoportes = (proyecto: ProyectoInvestigacion) => {
      setSelectedProyecto(proyecto);
      setEditingProyectoId(null);
      form.reset(); 
      soporteForm.reset({ 
        mesReporte: "",
        anoReporte: clientReady ? new Date().getFullYear() : undefined, 
        periodoReporteInicio: undefined,
        periodoReporteFin: undefined,
        fechaElaboracion: clientReady ? new Date() : undefined, 
        elaboradoPor: usuariosMock.find(u => u.id === proyecto.responsableRef)?.nombre || "", 
        porcentajeAvanceReportado: proyecto.porcentajeAvance || 0, 
        actividadesRealizadas: "",
        dificultadesEncontradas: "",
        proximosPasos: "",
        descripcionAdicional: "",
        archivoSoporte: undefined,
      });
  };

  const onSoporteSubmit = async (values: z.infer<typeof soporteFormSchema>) => {
      if (!selectedProyecto) return;

      setIsUploadingSoporte(true);
      const archivo = values.archivoSoporte?.[0];
      if (!archivo) {
          console.error("No hay archivo de soporte seleccionado");
          soporteForm.setError("archivoSoporte", { type: "manual", message: "El archivo PDF es requerido." });
          setIsUploadingSoporte(false);
          return;
      }
      console.log(`Subiendo soporte para ${selectedProyecto.nombre}: ${archivo.name}`);

      await new Promise(resolve => setTimeout(resolve, 1500));
      const downloadURL = `https://fake-storage.com/soportes/${selectedProyecto.id}/${archivo.name}`;
      
      const newSoporte: SoporteProyecto = {
          id: `sop${Date.now()}`,
          nombreArchivo: archivo.name,
          urlArchivo: downloadURL,
          fechaCarga: new Date(),
          mesReporte: values.mesReporte,
          anoReporte: values.anoReporte,
          periodoReporteInicio: values.periodoReporteInicio,
          periodoReporteFin: values.periodoReporteFin,
          fechaElaboracion: values.fechaElaboracion,
          elaboradoPor: values.elaboradoPor,
          porcentajeAvanceReportado: values.porcentajeAvanceReportado,
          actividadesRealizadas: values.actividadesRealizadas,
          dificultadesEncontradas: values.dificultadesEncontradas,
          proximosPasos: values.proximosPasos,
          descripcionAdicional: values.descripcionAdicional,
      };

      const updatedProyectos = proyectos.map(p => {
          if (p.id === selectedProyecto.id) {
              const updatedSoportes = [...(p.soportes || []), newSoporte];
              const hoy = new Date();
              const primerDiaMesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
              const tieneSoporteMesActual = updatedSoportes.some(s => new Date(s.fechaCarga) >= primerDiaMesActual);
              const isActive = !p.fechaTermino || (new Date(p.fechaTermino) >= hoy);
              return { 
                  ...p, 
                  soportes: updatedSoportes, 
                  alertaPendiente: isActive && !tieneSoporteMesActual,
                  porcentajeAvance: values.porcentajeAvanceReportado 
                };
          }
          return p;
      });
      setProyectos(updatedProyectos);

      setSelectedProyecto(prevSelected => {
             if (!prevSelected || prevSelected.id !== selectedProyecto.id) return prevSelected;
              const updatedSoportes = [...(prevSelected.soportes || []), newSoporte];
               const hoy = new Date();
              const primerDiaMesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
               const tieneSoporteMesActual = updatedSoportes.some(s => new Date(s.fechaCarga) >= primerDiaMesActual);
               const isActive = !prevSelected.fechaTermino || (new Date(prevSelected.fechaTermino) >= hoy);
             return { 
                 ...prevSelected, 
                 soportes: updatedSoportes, 
                 alertaPendiente: isActive && !tieneSoporteMesActual,
                 porcentajeAvance: values.porcentajeAvanceReportado 
                };
         });

      setIsUploadingSoporte(false);
      console.log("Soporte añadido:", newSoporte);
      soporteForm.reset({ 
        mesReporte: "",
        anoReporte: clientReady ? new Date().getFullYear() : undefined,
        periodoReporteInicio: undefined,
        periodoReporteFin: undefined,
        fechaElaboracion: clientReady ? new Date() : undefined,
        elaboradoPor: usuariosMock.find(u => u.id === selectedProyecto.responsableRef)?.nombre || "", 
        porcentajeAvanceReportado: values.porcentajeAvanceReportado, 
        actividadesRealizadas: "",
        dificultadesEncontradas: "",
        proximosPasos: "",
        descripcionAdicional: "",
        archivoSoporte: undefined,
      });
  };

  const handleDeleteSoporte = (soporteId: string) => {
       if (!selectedProyecto) return;
       console.log(`Eliminando soporte ${soporteId} del proyecto ${selectedProyecto.nombre}`);
       
       const updatedProyectos = proyectos.map(p => {
          if (p.id === selectedProyecto.id) {
              const updatedSoportes = (p.soportes || []).filter(s => s.id !== soporteId);
               const hoy = new Date();
              const primerDiaMesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
               const tieneSoporteMesActual = updatedSoportes.some(s => new Date(s.fechaCarga) >= primerDiaMesActual);
               const isActive = !p.fechaTermino || (new Date(p.fechaTermino) >= hoy);
              return { ...p, soportes: updatedSoportes, alertaPendiente: isActive && !tieneSoporteMesActual };
          }
          return p;
       });
       setProyectos(updatedProyectos);

        setSelectedProyecto(prevSelected => {
           if (!prevSelected || prevSelected.id !== selectedProyecto.id) return prevSelected;
           const updatedSoportes = (prevSelected.soportes || []).filter(s => s.id !== soporteId);
           const hoy = new Date();
           const primerDiaMesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
           const tieneSoporteMesActual = updatedSoportes.some(s => new Date(s.fechaCarga) >= primerDiaMesActual);
           const isActive = !prevSelected.fechaTermino || (new Date(prevSelected.fechaTermino) >= hoy);
           return { ...prevSelected, soportes: updatedSoportes, alertaPendiente: isActive && !tieneSoporteMesActual };
       });
  };
  

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Proyectos de Investigación
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Administra los proyectos de investigación formales y sus soportes mensuales.
      </p>

       <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">
          {editingProyectoId ? "Editar Proyecto" : "Crear Nuevo Proyecto"}
        </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Proyecto</FormLabel>
                  <FormControl>
                    <Input placeholder="Título completo del proyecto" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="descripcionProyecto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción del Proyecto (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Breve descripción del proyecto" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="lineaInvestigacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Línea de Investigación (Si aplica)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Inteligencia Artificial" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="grupoInvestigacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grupo de Investigación (Si aplica)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: GISI, CTIM" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="programaRef"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Programa Educativo</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona programa" /></SelectTrigger></FormControl>
                          <SelectContent>
                             <SelectItem value="--PLACEHOLDER--" disabled>Selecciona programa</SelectItem>
                            {programasEducativosMock.filter(p => p.id && p.id.trim() !== "").map(prog => <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                     control={form.control}
                     name="responsableRef"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Investigador Principal</FormLabel>
                         <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"} required>
                           <FormControl><SelectTrigger><SelectValue placeholder="Selecciona responsable" /></SelectTrigger></FormControl>
                           <SelectContent>
                             <SelectItem value="--PLACEHOLDER--" disabled>Selecciona responsable</SelectItem>
                             {usuariosMock.filter(u => u.id && u.id.trim() !== "").map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
                           </SelectContent>
                         </Select>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                 <FormField
                    control={form.control}
                    name="fechaInicio"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha de Inicio</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                >
                                {clientReady && field.value ? safeFormatDate(field.value) : (field.value ? "..." : <span>Seleccionar fecha</span>)}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={esLocale} />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                 />
                 <FormField
                    control={form.control}
                    name="fechaTermino"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha Término Prevista (Opcional)</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                >
                                {clientReady && field.value ? safeFormatDate(field.value) : (field.value ? "..." : <span>Seleccionar fecha</span>)}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={esLocale} />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                 />
             </div>

             <div className="flex justify-end gap-3">
               {editingProyectoId && (
                 <Button type="button" variant="outline" onClick={handleCancelEdit}>
                   Cancelar Edición
                 </Button>
               )}
               <Button type="submit">
                 {editingProyectoId ? "Guardar Cambios" : "Crear Proyecto"}
               </Button>
             </div>
          </form>
        </Form>
       </div>

       <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Proyectos Registrados</h2>
         <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre Proyecto</TableHead>
              <TableHead>Programa</TableHead>
              <TableHead>Fecha Inicio</TableHead>
               <TableHead>Fecha Fin</TableHead>
               <TableHead>Responsable</TableHead>
               <TableHead>Avance (%)</TableHead>
              <TableHead>Alerta Soporte</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
           <TableBody>
             {proyectos.map((proyecto) => {
                 const programa = programasEducativosMock.find(p => p.id === proyecto.programaRef);
                 const responsable = usuariosMock.find(u => u.id === proyecto.responsableRef);
                 return (
                   <TableRow key={proyecto.id}>
                     <TableCell>{proyecto.nombre}</TableCell>
                     <TableCell>{programa?.nombre || "N/A"}</TableCell>
                     <TableCell>{clientReady ? safeFormatDate(proyecto.fechaInicio) : "..."}</TableCell>
                     <TableCell>{clientReady ? safeFormatDate(proyecto.fechaTermino) : "..."}</TableCell>
                     <TableCell>{responsable?.nombre || "N/A"}</TableCell>
                     <TableCell className="text-center">{proyecto.porcentajeAvance ?? 0}%</TableCell>
                      <TableCell className="text-center">
                         {proyecto.alertaPendiente && (
                           <span title="Falta soporte mensual"><AlertCircle className="h-5 w-5 text-destructive mx-auto" /></span>
                         )}
                      </TableCell>
                     <TableCell className="space-x-1">
                       <Button variant="outline" size="sm" onClick={() => handleVerSoportes(proyecto)}>Soportes ({(proyecto.soportes || []).length})</Button>
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(proyecto)} aria-label="Editar Proyecto">
                         <FileEdit className="h-4 w-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete(proyecto.id)} aria-label="Eliminar Proyecto">
                         <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                     </TableCell>
                   </TableRow>
                 );
             })}
           </TableBody>
         </Table>
           {proyectos.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay proyectos registrados.</p>}
       </div>

        {selectedProyecto && (
            <Card className="mt-12">
                <CardHeader>
                    <CardTitle>Soportes y Seguimiento del Proyecto: {selectedProyecto.nombre}</CardTitle>
                     <CardDescription>Carga el informe de avance mensual y actualiza el porcentaje de progreso del proyecto.</CardDescription>
                     {selectedProyecto.alertaPendiente && (
                         <Alert variant="destructive" className="mt-2">
                             <AlertCircle className="h-4 w-4" />
                             <AlertTitle>Alerta</AlertTitle>
                             <AlertDescription>
                                Este proyecto no tiene un soporte cargado para el mes en curso o el último soporte es de un mes anterior. Por favor, carga el informe de avance correspondiente.
                             </AlertDescription>
                          </Alert>
                     )}
                </CardHeader>
                <CardContent>
                    <div className="mb-6 p-4 border rounded-md">
                        <h3 className="text-md font-semibold mb-4">Cargar Nuevo Soporte/Informe de Avance</h3>
                        <Form {...soporteForm}>
                            <form onSubmit={soporteForm.handleSubmit(onSoporteSubmit)} className="space-y-6">
                                <Card className="p-4">
                                    <CardHeader className="p-2"><CardTitle className="text-base">Información del Informe y Avance General</CardTitle></CardHeader>
                                    <CardContent className="p-2 space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormField control={soporteForm.control} name="mesReporte" render={({ field }) => (
                                                <FormItem><FormLabel>Mes del Reporte</FormLabel><FormControl><Input placeholder="Ej: Mayo" {...field} /></FormControl><FormMessage /></FormItem>
                                            )}/>
                                            <FormField control={soporteForm.control} name="anoReporte" render={({ field }) => (
                                                <FormItem><FormLabel>Año del Reporte</FormLabel><FormControl><Input type="number" placeholder="Ej: 2024" {...field} /></FormControl><FormMessage /></FormItem>
                                            )}/>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <FormField control={soporteForm.control} name="periodoReporteInicio" render={({ field }) => (
                                                <FormItem className="flex flex-col"><FormLabel>Periodo Reportado: Inicio (Opcional)</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{clientReady && field.value ? safeFormatDate(field.value) : (field.value ? "..." : <span>Seleccionar fecha</span>)}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={esLocale} /></PopoverContent></Popover><FormMessage /></FormItem>
                                            )}/>
                                            <FormField control={soporteForm.control} name="periodoReporteFin" render={({ field }) => (
                                                <FormItem className="flex flex-col"><FormLabel>Periodo Reportado: Fin (Opcional)</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{clientReady && field.value ? safeFormatDate(field.value) : (field.value ? "..." : <span>Seleccionar fecha</span>)}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={esLocale} /></PopoverContent></Popover><FormMessage /></FormItem>
                                            )}/>
                                        </div>
                                         <FormField control={soporteForm.control} name="fechaElaboracion" render={({ field }) => (
                                            <FormItem className="flex flex-col"><FormLabel>Fecha de Elaboración del Informe</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{clientReady && field.value ? safeFormatDate(field.value) : (field.value ? "..." : <span>Seleccionar fecha</span>)}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value instanceof Date ? field.value : undefined} onSelect={field.onChange} initialFocus locale={esLocale} /></PopoverContent></Popover><FormMessage /></FormItem>
                                        )}/>
                                        <FormField control={soporteForm.control} name="elaboradoPor" render={({ field }) => (
                                            <FormItem><FormLabel>Elaborado Por</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                        <FormField control={soporteForm.control} name="porcentajeAvanceReportado" render={({ field }) => (
                                            <FormItem><FormLabel>Porcentaje de Avance General del Proyecto (Actualizado con este informe)</FormLabel><FormControl><Input type="number" min="0" max="100" placeholder="0-100" {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                    </CardContent>
                                </Card>
                                 <Card className="p-4 mt-4">
                                    <CardHeader className="p-2"><CardTitle className="text-base">Información del Proyecto (Referencia)</CardTitle></CardHeader>
                                    <CardContent className="p-2 space-y-2 text-sm">
                                        <p><strong>Nombre Proyecto:</strong> {selectedProyecto.nombre}</p>
                                        <p><strong>ID Proyecto:</strong> {selectedProyecto.id}</p>
                                        <p><strong>Docente/Tutor Principal:</strong> {usuariosMock.find(u=>u.id === selectedProyecto.responsableRef)?.nombre || 'N/A'}</p>
                                    </CardContent>
                                </Card>

                                <FormField control={soporteForm.control} name="actividadesRealizadas" render={({ field }) => (
                                    <FormItem><FormLabel>Principales Actividades Realizadas en el Periodo (Opcional)</FormLabel><FormControl><Textarea placeholder="Detalle las actividades completadas..." {...field} rows={3} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={soporteForm.control} name="dificultadesEncontradas" render={({ field }) => (
                                    <FormItem><FormLabel>Dificultades Encontradas (Opcional)</FormLabel><FormControl><Textarea placeholder="Describa los obstáculos o problemas surgidos..." {...field} rows={3} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={soporteForm.control} name="proximosPasos" render={({ field }) => (
                                    <FormItem><FormLabel>Próximos Pasos / Plan Siguiente Periodo (Opcional)</FormLabel><FormControl><Textarea placeholder="Delinee el plan a seguir..." {...field} rows={3} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={soporteForm.control} name="descripcionAdicional" render={({ field }) => (
                                    <FormItem><FormLabel>Descripción Adicional del Soporte (Opcional)</FormLabel><FormControl><Textarea placeholder="Notas adicionales sobre este soporte..." {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={soporteForm.control} name="archivoSoporte" render={({ field: { onChange, value, ...rest }}) => ( 
                                    <FormItem><FormLabel>Archivo del Soporte (PDF)</FormLabel><FormControl><Input type="file" accept=".pdf" onChange={(e) => onChange(e.target.files)} {...rest} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <Button type="submit" disabled={isUploadingSoporte}>
                                    <Upload className="mr-2 h-4 w-4" />
                                    {isUploadingSoporte ? "Subiendo Informe..." : "Subir Informe de Avance"}
                                </Button>
                            </form>
                        </Form>
                    </div>

                     <h3 className="text-md font-semibold mb-2 mt-8">Soportes/Informes Cargados</h3>
                     {(selectedProyecto.soportes || []).length > 0 ? (
                         <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead>Mes/Año Reporte</TableHead>
                                    <TableHead>Elaborado Por</TableHead>
                                    <TableHead>Fecha Elaboración</TableHead>
                                    <TableHead>% Avance Reportado</TableHead>
                                    <TableHead>Archivo</TableHead>
                                    <TableHead>Fecha Carga</TableHead>
                                    <TableHead>Acciones</TableHead>
                                </TableRow>
                             </TableHeader>
                             <TableBody>
                                 {selectedProyecto.soportes?.sort((a, b) => new Date(b.fechaCarga).getTime() - new Date(a.fechaCarga).getTime()).map(soporte => ( 
                                     <TableRow key={soporte.id}>
                                         <TableCell>{soporte.mesReporte} {soporte.anoReporte}</TableCell>
                                         <TableCell>{soporte.elaboradoPor}</TableCell>
                                         <TableCell>{clientReady ? safeFormatDate(soporte.fechaElaboracion) : "..."}</TableCell>
                                         <TableCell className="text-center">{soporte.porcentajeAvanceReportado}%</TableCell>
                                         <TableCell>{soporte.nombreArchivo}</TableCell>
                                         <TableCell>{clientReady ? safeFormatDate(soporte.fechaCarga) : "..."}</TableCell>
                                         <TableCell>
                                             <Button variant="link" size="sm" asChild>
                                                 <a href={soporte.urlArchivo} target="_blank" rel="noopener noreferrer">
                                                     <FileIcon className="mr-1 h-3 w-3" /> Ver
                                                 </a>
                                             </Button>
                                              <Button variant="ghost" size="icon" onClick={() => handleDeleteSoporte(soporte.id)} aria-label="Eliminar Soporte" className="h-8 w-8">
                                                 <Trash2 className="h-4 w-4 text-destructive" />
                                             </Button>
                                         </TableCell>
                                     </TableRow>
                                 ))}
                             </TableBody>
                         </Table>
                     ) : (
                         <p className="text-sm text-muted-foreground">Aún no se han cargado soportes/informes para este proyecto.</p>
                     )}
                </CardContent>
                 <CardFooter className="flex justify-end">
                    <Button variant="outline" onClick={() => setSelectedProyecto(null)}>Cerrar Detalles</Button>
                </CardFooter>
            </Card>
        )}
    </div>
  );
};
export default GestionProyectosPage;
