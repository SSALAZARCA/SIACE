
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { File as FileIcon, Trash2, Upload } from "lucide-react";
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

// Mock data - replace with actual data fetching
const ciclosEvaluacionMock = [
  { id: "ciclo1", nombre: "Autoevaluación 2024-I" },
  { id: "ciclo2", nombre: "Evaluación Externa Ing. Sistemas" },
];

const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
];

// Suponiendo una estructura simplificada de criterios/indicadores
const criteriosIndicadoresMock = [
  { id: "crit-d1", nombre: "Dominio del tema (Docencia)", funcionSustantiva: "Docencia" },
  { id: "crit-d2", nombre: "Metodología de enseñanza (Docencia)", funcionSustantiva: "Docencia" },
  { id: "crit-i1", nombre: "Publicaciones Indexadas (Investigación)", funcionSustantiva: "Investigación" },
  { id: "crit-e1", nombre: "Impacto Proyecto Social ABC (Extensión)", funcionSustantiva: "Extensión" },
];

const formSchema = z.object({
  nombreArchivo: z.string().min(2, { message: "El nombre es requerido." }),
  descripcion: z.string().optional(),
  cicloEvaluacionId: z.string().min(1, { message: "Selecciona un ciclo." }),
  programaId: z.string().optional(), // Programa al que pertenece la evidencia (si aplica)
  criterioIndicadorId: z.string().min(1, { message: "Selecciona un criterio/indicador." }),
  archivo: z.any().refine((files) => files?.length >= 1, "El archivo es requerido."), // Validación básica para la carga
});

// Tipar la evidencia incluyendo la URL del archivo después de subirlo
type Evidencia = Omit<z.infer<typeof formSchema>, 'archivo'> & {
    id: string;
    urlArchivo: string; // URL de Firebase Storage u otro
    nombreArchivoOriginal: string; // Nombre original del archivo subido
    fechaCarga: Date;
    funcionSustantiva: string; // Añadido para mostrar en tabla
};

const CargaEvidenciasPage = () => {
  const [evidencias, setEvidencias] = useState<Evidencia[]>([]);
  const [editingEvidenciaId, setEditingEvidenciaId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreArchivo: "",
      descripcion: "",
      cicloEvaluacionId: undefined,
      programaId: undefined,
      criterioIndicadorId: undefined,
      archivo: undefined,
    },
  });

  useEffect(() => {
    // Cargar evidencias iniciales (simulado)
    const mockEvidencias: Evidencia[] = [
       { id: "ev1", nombreArchivo: "Listado Publicaciones 2023", urlArchivo: "#", nombreArchivoOriginal: "pubs_2023.pdf", fechaCarga: new Date(2024, 2, 10), cicloEvaluacionId: "ciclo1", criterioIndicadorId: "crit-i1", funcionSustantiva: "Investigación", programaId: "prog1", descripcion: "Publicaciones Q1 y Q2" },
       { id: "ev2", nombreArchivo: "Acta Comité Curricular", urlArchivo: "#", nombreArchivoOriginal: "acta_05.docx", fechaCarga: new Date(2024, 3, 5), cicloEvaluacionId: "ciclo1", criterioIndicadorId: "crit-d1", funcionSustantiva: "Docencia", programaId: "prog2", descripcion: "Ajustes plan de estudios" },
    ];
    setEvidencias(mockEvidencias);
  }, []);

   // Obtener la función sustantiva basada en el criterio/indicador seleccionado
   const getFuncionSustantiva = (criterioId: string): string => {
     const criterio = criteriosIndicadoresMock.find(c => c.id === criterioId);
     return criterio ? criterio.funcionSustantiva : "Desconocida";
   };


  async function onSubmit(values: z.infer<typeof formSchema>) {
     setIsUploading(true);
     console.log("Subiendo archivo:", values.archivo[0].name);

     // --- SIMULACIÓN DE CARGA DE ARCHIVO ---
     // En una implementación real:
     // 1. Subir `values.archivo[0]` a Firebase Storage.
     // 2. Obtener la URL de descarga (`downloadURL`).
     // 3. Guardar los metadatos (incluyendo `downloadURL`) en Firestore.
     await new Promise(resolve => setTimeout(resolve, 1500)); // Simular demora
     const downloadURL = `https://fake-storage.com/${values.archivo[0].name}`;
     const nombreArchivoOriginal = values.archivo[0].name;
     // --- FIN SIMULACIÓN ---

     const funcionSustantiva = getFuncionSustantiva(values.criterioIndicadorId);

     const commonData = {
        ...values,
        urlArchivo: downloadURL,
        nombreArchivoOriginal: nombreArchivoOriginal,
        fechaCarga: new Date(),
        funcionSustantiva: funcionSustantiva,
     };


     if (editingEvidenciaId) {
       // Lógica de edición (requiere manejo de si se sube un nuevo archivo o no)
       // Por simplicidad, aquí reemplazamos todo
        setEvidencias(prev => prev.map(e => e.id === editingEvidenciaId ? { ...commonData, id: editingEvidenciaId } : e));
        setEditingEvidenciaId(null);
        console.log("Evidencia editada:", { ...commonData, id: editingEvidenciaId });
     } else {
       const newEvidenciaId = `ev${evidencias.length + 1}`;
       const newEvidencia: Evidencia = { ...commonData, id: newEvidenciaId };
       setEvidencias(prev => [...prev, newEvidencia]);
       console.log("Evidencia creada:", newEvidencia);
     }
     form.reset();
     setIsUploading(false);
  }

   const handleEdit = (evidencia: Evidencia) => {
    // La edición de archivos subidos es compleja, usualmente se reemplaza.
    // Aquí cargamos los metadatos, pero el campo 'archivo' se resetea.
    setEditingEvidenciaId(evidencia.id);
    form.reset({
        nombreArchivo: evidencia.nombreArchivo,
        descripcion: evidencia.descripcion,
        cicloEvaluacionId: evidencia.cicloEvaluacionId,
        programaId: evidencia.programaId,
        criterioIndicadorId: evidencia.criterioIndicadorId,
        archivo: undefined, // No se puede pre-cargar un archivo existente fácilmente
    });
    // Añadir lógica para mostrar el archivo actual si se está editando
  };

  const handleDelete = (id: string) => {
     // Aquí también habría que eliminar el archivo de Firebase Storage
     setEvidencias(prev => prev.filter(e => e.id !== id));
     console.log("Evidencia eliminada (simulado):", id);
     // Eliminar archivo de Storage...
     if (id === editingEvidenciaId) {
        setEditingEvidenciaId(null);
        form.reset();
     }
  };

   const handleCancelEdit = () => {
    setEditingEvidenciaId(null);
    form.reset();
  };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Carga de Evidencias Estructuradas
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Sube los documentos, imágenes u otros archivos que soportan el cumplimiento de indicadores.
      </p>

      {/* Formulario */}
       <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
         <h2 className="text-xl font-semibold mb-4">
             {editingEvidenciaId ? "Editar Evidencia" : "Cargar Nueva Evidencia"}
         </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                    control={form.control}
                    name="cicloEvaluacionId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ciclo de Evaluación</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "__NONE__"}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona el ciclo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="__NONE__">Selecciona un ciclo</SelectItem>
                            {ciclosEvaluacionMock.map(ciclo => (
                              <SelectItem key={ciclo.id} value={ciclo.id}>{ciclo.nombre}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                     control={form.control}
                     name="programaId"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Programa Educativo (Opcional)</FormLabel>
                         <Select onValueChange={field.onChange} value={field.value || "__NONE__"}>
                           <FormControl>
                             <SelectTrigger>
                               <SelectValue placeholder="Selecciona programa (si aplica)" />
                             </SelectTrigger>
                           </FormControl>
                           <SelectContent>
                              <SelectItem value="__NONE__">Ninguno</SelectItem>
                             {programasEducativosMock.map(prog => (
                               <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>
                             ))}
                           </SelectContent>
                         </Select>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
            </div>

             <FormField
                control={form.control}
                name="criterioIndicadorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Criterio/Indicador Vinculado</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "__NONE__"}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona criterio/indicador" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="__NONE__">Selecciona un criterio/indicador</SelectItem>
                        {criteriosIndicadoresMock.map(crit => (
                          <SelectItem key={crit.id} value={crit.id}>{crit.nombre}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                     <FormDescription>
                        La evidencia debe soportar un criterio o indicador específico.
                     </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />


             <FormField
               control={form.control}
               name="nombreArchivo"
               render={({ field }) => (
                 <FormItem>
                   <FormLabel>Nombre Descriptivo</FormLabel>
                   <FormControl>
                     <Input placeholder="Ej: Informe de Autoevaluación Cap. 3" {...field} />
                   </FormControl>
                    <FormDescription>
                       Nombre con el que se mostrará la evidencia en el sistema.
                    </FormDescription>
                   <FormMessage />
                 </FormItem>
               )}
             />
             <FormField
               control={form.control}
               name="descripcion"
               render={({ field }) => (
                 <FormItem>
                   <FormLabel>Descripción (Opcional)</FormLabel>
                   <FormControl>
                     <Textarea placeholder="Detalles sobre el contenido o relevancia de la evidencia" {...field} />
                   </FormControl>
                   <FormMessage />
                 </FormItem>
               )}
             />

             <FormField
                control={form.control}
                name="archivo"
                render={({ field: { onChange, value, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Seleccionar Archivo</FormLabel>
                    <FormControl>
                       {/* Input tipo file real */}
                       <Input
                          type="file"
                          onChange={(e) => onChange(e.target.files)} // Pasar el FileList
                          {...rest}
                          />
                    </FormControl>
                     {/* Mostrar nombre de archivo actual si se está editando */}
                     {editingEvidenciaId && evidencias.find(e => e.id === editingEvidenciaId)?.nombreArchivoOriginal && (
                       <FormDescription className="mt-2">
                         Archivo actual: {evidencias.find(e => e.id === editingEvidenciaId)?.nombreArchivoOriginal}. Sube uno nuevo para reemplazarlo.
                       </FormDescription>
                     )}
                    <FormMessage />
                  </FormItem>
                )}
              />


             <div className="flex justify-end gap-3">
                 {editingEvidenciaId && (
                    <Button type="button" variant="outline" onClick={handleCancelEdit} disabled={isUploading}>
                        Cancelar Edición
                    </Button>
                 )}
                 <Button type="submit" disabled={isUploading}>
                    <Upload className="mr-2 h-4 w-4" />
                    {isUploading ? "Subiendo..." : (editingEvidenciaId ? "Guardar Cambios" : "Cargar Evidencia")}
                 </Button>
             </div>
          </form>
        </Form>
      </div>


      {/* Tabla */}
       <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Evidencias Cargadas</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre Descriptivo</TableHead>
              <TableHead>Criterio/Indicador</TableHead>
               <TableHead>Función Sust.</TableHead>
               <TableHead>Programa</TableHead>
              <TableHead>Ciclo</TableHead>
              <TableHead>Fecha Carga</TableHead>
              <TableHead>Archivo Original</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {evidencias.map((evidencia) => {
                const criterio = criteriosIndicadoresMock.find(c => c.id === evidencia.criterioIndicadorId);
                const ciclo = ciclosEvaluacionMock.find(c => c.id === evidencia.cicloEvaluacionId);
                const programa = programasEducativosMock.find(p => p.id === evidencia.programaId);
                return (
                  <TableRow key={evidencia.id}>
                    <TableCell>{evidencia.nombreArchivo}</TableCell>
                    <TableCell>{criterio ? criterio.nombre : "N/A"}</TableCell>
                    <TableCell>{evidencia.funcionSustantiva}</TableCell>
                    <TableCell>{programa ? programa.nombre : "N/A"}</TableCell>
                    <TableCell>{ciclo ? ciclo.nombre : "N/A"}</TableCell>
                    <TableCell>{format(evidencia.fechaCarga, "Pp", { locale: es })}</TableCell>
                    <TableCell>{evidencia.nombreArchivoOriginal}</TableCell>
                    <TableCell className="space-x-1">
                       <Button variant="link" size="sm" asChild>
                           <a href={evidencia.urlArchivo} target="_blank" rel="noopener noreferrer">
                               <FileIcon className="mr-1 h-3 w-3" /> Descargar
                           </a>
                       </Button>
                      {/* <Button variant="ghost" size="icon" onClick={() => handleEdit(evidencia)} aria-label="Editar" className="h-8 w-8">
                        <FileEdit className="h-4 w-4" />
                      </Button> */}
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(evidencia.id)} aria-label="Eliminar" className="h-8 w-8">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
             })}
          </TableBody>
        </Table>
         {evidencias.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay evidencias cargadas.</p>}
      </div>

    </div>
  );
};

export default CargaEvidenciasPage;

    