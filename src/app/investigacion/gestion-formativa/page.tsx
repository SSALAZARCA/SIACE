"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { File as FileIcon, Upload, Trash2, CalendarIcon,  AlertCircle } from "lucide-react";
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
import { Label } from "@/components/ui/label";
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
];
const usuariosMock = [ // Docentes y estudiantes
    { id: "usr1", nombre: "Juan Pérez (Docente)" },
    { id: "usr3", nombre: "Carlos López (Estudiante)" },
    { id: "usr5", nombre: "Luisa Martínez (Docente)" },
];
const tiposSustento = [
    "Acta de Capacitación en Investigación",
    "Documento de Asesoría de Proyecto Estudiantil",
    "Documento de Jurado de Proyecto",
    "Certificado Semillero",
    "Ponencia Evento Formativo",
    "Publicación Formativa",
    "Otro",
] as const;


const formSchema = z.object({
  tipoSustento: z.enum(tiposSustento),
  descripcion: z.string().min(3, { message: "La descripción es requerida (mín. 3 caracteres)." }),
  fechaActividad: z.date({ required_error: "La fecha de la actividad es requerida." }),
  programaRefs: z.array(z.string()).min(1, { message: "Selecciona al menos un programa." }), // Puede aplicar a varios
  docenteResponsableRef: z.string().optional(), // Docente que realizó la actividad/asesoría
  horasUtilizadas: z.number().int().positive().optional(), // Horas dedicadas a la actividad
  usuariosInvolucradosRefs: z.array(z.string()).optional(), // Estudiantes involucrados
  archivo: z.any().refine((files) => files?.length == 1, "El archivo es requerido."),
});

type SustentoFormativo = Omit<z.infer<typeof formSchema>, 'archivo'> & {
    id: string;
    urlArchivo: string;
    nombreArchivoOriginal: string;
    fechaCarga: Date;
    usuarioCarga: string; // ID o nombre del usuario que carga
    alertaPendiente?: boolean; // Para alarma mensual
};

const GestionFormativaPage = () => {
  const [sustentos, setSustentos] = useState<SustentoFormativo[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  // Filtros para la tabla
  const [filterTipo, setFilterTipo] = useState<string>("none");
  const [filterPrograma, setFilterPrograma] = useState<string>("none");
  const [filterFechaDesde, setFilterFechaDesde] = useState<Date | undefined>();
  const [filterFechaHasta, setFilterFechaHasta] = useState<Date | undefined>();


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tipoSustento: undefined,
      descripcion: "",
      fechaActividad: undefined,
      programaRefs: [],
      docenteResponsableRef: "", // Initialize with empty string
      horasUtilizadas: undefined,
      usuariosInvolucradosRefs: [],
      archivo: undefined,
    },
  });

  // Carga inicial y lógica de alerta (simulada)
  useEffect(() => {
    const hoy = new Date();
    const primerDiaMesActual = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    const mockSustentos: SustentoFormativo[] = [
      { id: "sf1", tipoSustento: "Acta de Capacitación en Investigación", descripcion: "Capacitación sobre bases de datos científicas", fechaActividad: new Date(2024, 2, 10), programaRefs: ["prog1"], urlArchivo: "#", nombreArchivoOriginal: "acta_capacitacion_bd.pdf", fechaCarga: new Date(2024, 2, 11), usuarioCarga: "usr1", docenteResponsableRef: "usr1", horasUtilizadas: 2 },
      { id: "sf2", tipoSustento: "Certificado Semillero", descripcion: "Participación activa semillero Ciberseguridad", fechaActividad: new Date(2024, 4, 1), programaRefs: ["prog1", "prog2"], usuariosInvolucradosRefs: ["usr3"], urlArchivo: "#", nombreArchivoOriginal: "cert_semillero_clopez.pdf", fechaCarga: new Date(2024, 4, 2), usuarioCarga: "usr5", docenteResponsableRef: "usr5" },
       // Simular uno sin carga reciente para alerta
      { id: "sf3", tipoSustento: "Documento de Asesoría de Proyecto Estudiantil", descripcion: "Asesoría Proyecto Grado", fechaActividad: new Date(2024, 2, 15), programaRefs: ["prog2"], usuariosInvolucradosRefs: ["usr3"], urlArchivo: "#", nombreArchivoOriginal: "asesoria_pg_usr3.docx", fechaCarga: new Date(2024, 2, 16), usuarioCarga: "usr1", docenteResponsableRef: "usr1", horasUtilizadas: 1},
    ];

    // Simular lógica de alerta: Verificar si falta sustento en el mes actual
     const sustentosActualizados = mockSustentos.map(s => {
         // La lógica de alerta aquí podría ser diferente, ¿basada en fecha de actividad o carga?
         // Simplificación: si la fecha de CARGA no es de este mes, mostrar alerta.
         const tieneSustentoMesActual = s.fechaCarga >= primerDiaMesActual;
         // Podría necesitar una lógica más compleja: ¿se espera un sustento por docente/programa/mes?
         return {
             ...s,
             // Ajustar lógica de alerta según necesidad real
             alertaPendiente: !tieneSustentoMesActual
         };
     });

    setSustentos(sustentosActualizados);
  }, []);

   // Filtrar sustentos basados en los estados de los filtros
   const filteredSustentos = sustentos.filter(s => {
        const tipoMatch = filterTipo === "none" || s.tipoSustento === filterTipo;
        const programaMatch = filterPrograma === "none" || s.programaRefs.includes(filterPrograma);
        const fechaDesdeMatch = !filterFechaDesde || s.fechaActividad >= filterFechaDesde;
        const fechaHastaMatch = !filterFechaHasta || s.fechaActividad <= filterFechaHasta;
        return tipoMatch && programaMatch && fechaDesdeMatch && fechaHastaMatch;
    }).sort((a, b) => b.fechaActividad.getTime() - a.fechaActividad.getTime()); // Ordenar por fecha


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsUploading(true);
    const archivo = values.archivo[0];
    console.log("Subiendo sustento:", archivo.name);

    // --- SIMULACIÓN DE CARGA ---
    await new Promise(resolve => setTimeout(resolve, 1500));
    const downloadURL = `https://fake-storage.com/formativa/${archivo.name}`;
    // --- FIN SIMULACIÓN ---

    const newSustentoId = `sf${sustentos.length + 1}`;
    const newSustento: SustentoFormativo = {
      ...values,
      id: newSustentoId,
      urlArchivo: downloadURL,
      nombreArchivoOriginal: archivo.name,
      fechaCarga: new Date(),
      usuarioCarga: "Usuario Actual", // Reemplazar con real
      alertaPendiente: false, // Asume que al cargar ya no hay alerta
      horasUtilizadas: values.horasUtilizadas ? Number(values.horasUtilizadas) : undefined,
    };

    setSustentos(prev => [newSustento, ...prev].sort((a, b) => b.fechaActividad.getTime() - a.fechaActividad.getTime()));
    console.log("Sustento cargado:", newSustento);
    form.reset();
    setIsUploading(false);
  }

  const handleDelete = (id: string) => {
     // Lógica para eliminar archivo de Storage...
     setSustentos(prev => prev.filter(s => s.id !== id));
     console.log("Sustento eliminado (simulado):", id);
   };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión Investigación Formativa
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Carga y consulta los documentos que sustentan las actividades de investigación formativa.
      </p>

      {/* Formulario de Carga */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Cargar Nuevo Sustento Formativo</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <FormField
                control={form.control}
                name="tipoSustento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Sustento</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "none"} required> {/* Ensure value is not empty */}
                       <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el tipo..." /></SelectTrigger></FormControl>
                       <SelectContent>
                         <SelectItem value="none" disabled>Selecciona un tipo</SelectItem>
                         {tiposSustento.map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                       </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="descripcion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Breve descripción del contenido o actividad" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                    control={form.control}
                    name="fechaActividad"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>Fecha de la Actividad/Documento</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn("w-[240px] pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                >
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
              {/* Selección múltiple de Programas */}
               <FormField
                control={form.control}
                name="programaRefs"
                 render={({ field }) => (
                  <FormItem>
                    <FormLabel>Programa(s) Educativo(s) Relacionado(s)</FormLabel>
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                       {programasEducativosMock.map((prog) => (
                           <FormField
                             key={prog.id}
                             control={form.control}
                             name="programaRefs"
                             render={({ field: checkboxField }) => (
                                 <FormItem key={prog.id} className="flex flex-row items-start space-x-3 space-y-0">
                                     <FormControl>
                                         <Checkbox
                                             checked={checkboxField.value?.includes(prog.id)}
                                             onCheckedChange={(checked) => {
                                                 return checked
                                                     ? checkboxField.onChange([...(checkboxField.value || []), prog.id])
                                                     : checkboxField.onChange(
                                                         (checkboxField.value || [])?.filter(v => v !== prog.id)
                                                     )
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="docenteResponsableRef"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Docente Responsable (Opcional)</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value || "none"}> {/* Ensure value is not empty */}
                            <FormControl><SelectTrigger><SelectValue placeholder="Selecciona docente" /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="none" disabled>Ninguno</SelectItem>
                                {usuariosMock.filter(u => u.nombre.includes('Docente')).map(usr => <SelectItem key={usr.id} value={usr.id}>{usr.nombre}</SelectItem>)}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="horasUtilizadas"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Horas Utilizadas (Opcional)</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="Horas dedicadas" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}/>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>


              {/* Selección múltiple de Usuarios (Opcional) */}
               <FormField
                control={form.control}
                name="usuariosInvolucradosRefs"
                 render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estudiantes Involucrados (Opcional)</FormLabel>
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                       {usuariosMock.filter(u => u.nombre.includes('Estudiante')).map((usr) => (
                           <FormField
                             key={usr.id}
                             control={form.control}
                             name="usuariosInvolucradosRefs"
                             render={({ field: checkboxField }) => (
                                 <FormItem key={usr.id} className="flex flex-row items-start space-x-3 space-y-0">
                                     <FormControl>
                                         <Checkbox
                                             checked={checkboxField.value?.includes(usr.id)}
                                             onCheckedChange={(checked) => {
                                                 return checked
                                                     ? checkboxField.onChange([...(checkboxField.value || []), usr.id])
                                                     : checkboxField.onChange(
                                                         (checkboxField.value || [])?.filter(v => v !== usr.id)
                                                     )
                                             }}
                                         />
                                     </FormControl>
                                     <FormLabel className="font-normal">{usr.nombre}</FormLabel>
                                 </FormItem>
                             )}
                           />
                       ))}
                     </div>
                     <FormMessage />
                  </FormItem>
                 )}
               />

              <FormField
                control={form.control}
                name="archivo"
                render={({ field: { onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Seleccionar Archivo de Sustento (PDF)</FormLabel>
                    <FormControl>
                       <Input type="file" accept=".pdf" onChange={(e) => onChange(e.target.files)} {...rest} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

             <div className="flex justify-end">
              <Button type="submit" disabled={isUploading}>
                <Upload className="mr-2 h-4 w-4" />
                {isUploading ? "Subiendo..." : "Cargar Sustento"}
              </Button>
            </div>

          </form>
        </Form>
      </div>

       {/* Filtros para la tabla */}
        <div className="mt-8 mb-4 p-4 border rounded-lg bg-card shadow-sm flex flex-wrap items-end gap-4">
            <h3 className="w-full text-lg font-medium mb-2">Filtrar Sustentos</h3>
            <div className="min-w-[180px]">
                <Label>Tipo de Sustento</Label>
                <Select onValueChange={setFilterTipo} value={filterTipo}>
                     <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                     <SelectContent>
                         <SelectItem value="none" disabled>Todos</SelectItem>
                         {tiposSustento.map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                     </SelectContent>
                 </Select>
            </div>
             <div className="min-w-[180px]">
                 <Label>Programa Educativo</Label>
                 <Select onValueChange={setFilterPrograma} value={filterPrograma}>
                     <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                     <SelectContent>
                         <SelectItem value="none" disabled>Todos</SelectItem>
                         {programasEducativosMock.map(prog => <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>)}
                     </SelectContent>
                 </Select>
            </div>
            <div className="min-w-[150px]">
                <Label>Fecha Desde</Label>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !filterFechaDesde && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filterFechaDesde ? format(filterFechaDesde, "P", { locale: es }) : <span>Seleccionar</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={filterFechaDesde} onSelect={setFilterFechaDesde} initialFocus locale={es} /></PopoverContent>
                </Popover>
            </div>
             <div className="min-w-[150px]">
                <Label>Fecha Hasta</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !filterFechaHasta && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filterFechaHasta ? format(filterFechaHasta, "P", { locale: es }) : <span>Seleccionar</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={filterFechaHasta} onSelect={setFilterFechaHasta} initialFocus locale={es} /></PopoverContent>
                </Popover>
            </div>
            <Button variant="outline" onClick={() => { setFilterTipo("none"); setFilterPrograma("none"); setFilterFechaDesde(undefined); setFilterFechaHasta(undefined); }}>
                Limpiar Filtros
            </Button>
        </div>

       {/* Tabla de Sustentos */}
       <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Sustentos Cargados</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tipo Sustento</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Fecha Actividad</TableHead>
              <TableHead>Docente Resp.</TableHead>
              <TableHead>Horas</TableHead>
              <TableHead>Alerta</TableHead>
              <TableHead>Archivo</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSustentos.map((sustento) => {
                const docenteResp = usuariosMock.find(u => u.id === sustento.docenteResponsableRef);
                return (
                  <TableRow key={sustento.id}>
                    <TableCell>{sustento.tipoSustento}</TableCell>
                    <TableCell>{sustento.descripcion}</TableCell>
                    <TableCell>{sustento.fechaActividad instanceof Date ? format(sustento.fechaActividad, "P", { locale: es }) : 'Fecha inválida'}</TableCell>
                    <TableCell>{docenteResp?.nombre || "-"}</TableCell>
                    <TableCell>{sustento.horasUtilizadas || "-"}</TableCell>
                     <TableCell className="text-center">
                         {sustento.alertaPendiente && (
                           <span title="Falta sustento mensual"><AlertCircle className="h-5 w-5 text-destructive" /></span>
                         )}
                      </TableCell>
                    <TableCell>{sustento.nombreArchivoOriginal}</TableCell>
                    <TableCell className="space-x-1">
                       <Button variant="link" size="sm" asChild>
                           <a href={sustento.urlArchivo} target="_blank" rel="noopener noreferrer">
                               <FileIcon className="mr-1 h-3 w-3" /> Ver/Descargar
                           </a>
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete(sustento.id)} aria-label="Eliminar" className="h-8 w-8">
                        <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                    </TableCell>
                  </TableRow>
                );
            })}
          </TableBody>
        </Table>
         {filteredSustentos.length === 0 && <p className="text-center text-muted-foreground mt-4">No se encontraron sustentos con los filtros aplicados.</p>}
       </div>

    </div>
  );
};

export default GestionFormativaPage;
