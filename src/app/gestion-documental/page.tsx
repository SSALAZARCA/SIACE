"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { File as FileIcon, Trash2, Upload } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import {
  getDocumentosGestion,
  createDocumentoGestion,
  deleteDocumentoGestion,
  getUnidadesOrganizacionales,
  getProgramasEducativos,
  getCiclosEvaluacion,
  getPlanesMejoramiento,
} from "@/app/actions/calidad";
import { Button } from "@/components/ui/button";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";


const funcionesSustantivas = [
  "Docencia", "Investigación", "Extensión", "Bienestar Universitario", "Internacionalización", "Gestión Institucional", "No Aplica"
] as const;

const tiposDocumento = ["Informe", "Evidencia", "Norma", "Procedimiento", "Acta", "Política", "Plan de Estudios", "Convenio", "Otro"];

const formSchema = z.object({
  nombreDescriptivo: z.string().min(3, { message: "Nombre descriptivo requerido (mín. 3 caracteres)." }),
  tipoDocumento: z.string().min(1, { message: "Selecciona un tipo de documento." }),
  archivo: z.any().refine((files) => files?.length == 1, "El archivo es requerido."),
  unidadAcademicaId: z.string().optional(),
  programaId: z.string().optional(),
  cicloEvaluacionId: z.string().optional(),
  planMejoramientoId: z.string().optional(),
  tareaMejoramientoId: z.string().optional(),
  funcionSustantiva: z.enum(funcionesSustantivas).optional(),
});

interface DocDisplay {
  id: string;
  nombreDescriptivo: string;
  tipoDocumento: string;
  urlArchivo: string;
  nombreArchivoOriginal: string;
  fechaCarga: Date;
  usuarioCarga: string;
  funcionSustantiva?: string;
  unidadAcademicaId?: string;
  programaId?: string;
  cicloEvaluacionId?: string;
  planMejoramientoId?: string;
  tareaMejoramientoId?: string;
  tamaño?: number;
}

const GestionDocumentalPage = () => {
  const [documentos, setDocumentos] = useState<DocDisplay[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnidad, setFilterUnidad] = useState<string>("none");
  const [filterPrograma, setFilterPrograma] = useState<string>("none");
  const [filterFuncion, setFilterFuncion] = useState<string>("none");
  const [loading, setLoading] = useState(true);

  const [unidades, setUnidades] = useState<{ id: string; nombre: string }[]>([]);
  const [programas, setProgramas] = useState<{ id: string; nombre: string; unidadId: string }[]>([]);
  const [ciclos, setCiclos] = useState<{ id: string; nombre: string }[]>([]);
  const [planesMejoramiento, setPlanesMejoramiento] = useState<{ id: string; titulo: string }[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreDescriptivo: "",
      tipoDocumento: undefined,
      archivo: undefined,
      unidadAcademicaId: undefined,
      programaId: undefined,
      cicloEvaluacionId: undefined,
      planMejoramientoId: undefined,
      tareaMejoramientoId: undefined,
      funcionSustantiva: undefined,
    },
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [docs, uas, progs, cics, planes] = await Promise.all([
        getDocumentosGestion(),
        getUnidadesOrganizacionales(),
        getProgramasEducativos(),
        getCiclosEvaluacion(),
        getPlanesMejoramiento(),
      ]);

      setUnidades(uas.map((u: any) => ({ id: u.id, nombre: u.nombre })));
      setProgramas(progs.map((p: any) => ({ id: p.id, nombre: p.nombre, unidadId: p.unidadId })));
      setCiclos(cics.map((c: any) => ({ id: c.id, nombre: c.nombre })));
      setPlanesMejoramiento(planes.map((p: any) => ({ id: p.id, titulo: p.titulo })));

      setDocumentos(
        docs.map((d: any) => ({
          id: d.id,
          nombreDescriptivo: d.titulo,
          tipoDocumento: d.tipo || d.categoria || "Otro",
          urlArchivo: d.url,
          nombreArchivoOriginal: d.url.split("/").pop() || "archivo",
          fechaCarga: new Date(d.createdAt),
          usuarioCarga: d.autor?.name || "Desconocido",
          funcionSustantiva: d.funcionSustantiva || undefined,
          programaId: d.programaId || undefined,
        }))
      );
    } catch (error) {
      console.error("Error cargando datos documentales:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredDocumentos = documentos.filter(doc => {
    const unidadMatch = filterUnidad === "none" || !doc.unidadAcademicaId || doc.unidadAcademicaId === filterUnidad;
    const programaMatch = filterPrograma === "none" || !doc.programaId || doc.programaId === filterPrograma;
    const funcionMatch = filterFuncion === "none" || !doc.funcionSustantiva || doc.funcionSustantiva === filterFuncion;
    const searchMatch = !searchTerm ||
                        doc.nombreDescriptivo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        doc.nombreArchivoOriginal.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        doc.tipoDocumento.toLowerCase().includes(searchTerm.toLowerCase());
    return unidadMatch && programaMatch && funcionMatch && searchMatch;
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsUploading(true);
    const archivo = values.archivo?.[0];
    if (!archivo) {
      console.error("No file selected");
      setIsUploading(false);
      return;
    }

    try {
      const result = await createDocumentoGestion({
        titulo: values.nombreDescriptivo,
        tipo: values.tipoDocumento,
        url: `https://storage.siace.edu/${archivo.name}`,
        funcionSustantiva: values.funcionSustantiva === "No Aplica" ? undefined : values.funcionSustantiva,
        programaId: values.programaId,
        categoria: values.cicloEvaluacionId || undefined,
      });

      if (result) {
        await loadData();
      }
    } catch (error) {
      console.error("Error creando documento:", error);
    }

    form.reset();
    setIsUploading(false);
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteDocumentoGestion(id);
      setDocumentos(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error("Error eliminando documento:", error);
    }
  };

  const [filteredProgramasForm, setFilteredProgramasForm] = useState(programas);
  useEffect(() => {
    const selectedUnidadId = form.watch("unidadAcademicaId");
    if (selectedUnidadId && selectedUnidadId !== "none" && selectedUnidadId !== undefined) {
      setFilteredProgramasForm(programas.filter(p => p.unidadId === selectedUnidadId));
    } else {
      setFilteredProgramasForm(programas);
    }

    const currentProgramaId = form.getValues("programaId");
    if (currentProgramaId && selectedUnidadId && selectedUnidadId !== "none" && selectedUnidadId !== undefined && !programas.some(p => p.id === currentProgramaId && p.unidadId === selectedUnidadId)) {
      form.setValue("programaId", undefined);
    }
  }, [form, form.watch("unidadAcademicaId"), programas]);

  if (loading) {
    return <div className="container pt-20"><p>Cargando documentos...</p></div>;
  }

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión Documental
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Repositorio centralizado para documentos relevantes del sistema de calidad.
      </p>


      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Cargar Nuevo Documento</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                   control={form.control}
                   name="nombreDescriptivo"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Nombre Descriptivo</FormLabel>
                       <FormControl>
                         <Input placeholder="Ej: Informe Final Ciclo 2024-I" {...field} />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
                 <FormField
                   control={form.control}
                   name="tipoDocumento"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Tipo de Documento</FormLabel>
                       <Select onValueChange={field.onChange} value={field.value || "none"} required>
                         <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger></FormControl>
                         <SelectContent>
                          <SelectItem value="none" disabled>Selecciona un tipo</SelectItem>
                           {tiposDocumento.filter(tipo => tipo !== "").map(tipo => <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>)}
                         </SelectContent>
                       </Select>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
            </div>

             <FormField
                control={form.control}
                name="archivo"
                render={({ field: { onChange, value, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Seleccionar Archivo</FormLabel>
                    <FormControl>
                       <Input
                          type="file"
                          onChange={(e) => onChange(e.target.files)}
                          {...rest}
                          />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


            <details className="border p-4 rounded-md">
                 <summary className="cursor-pointer font-medium text-sm text-primary hover:underline">Opciones de Vinculación (Opcional)</summary>
                 <div className="mt-4 space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField
                            control={form.control}
                            name="unidadAcademicaId"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Unidad Académica</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value || "none"} >
                                <FormControl><SelectTrigger><SelectValue placeholder="Vincular a Unidad..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="none" disabled>Ninguna</SelectItem>
                                    {unidades.map((ua) => (
                                        <SelectItem key={ua.id} value={ua.id}>
                                          {ua.nombre}
                                        </SelectItem>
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
                              <FormLabel>Programa Educativo</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value || "none"} disabled={!form.watch("unidadAcademicaId") || form.watch("unidadAcademicaId") === "none"}>
                              <FormControl><SelectTrigger><SelectValue placeholder="Vincular a Programa..." /></SelectTrigger></FormControl>
                              <SelectContent>
                                  <SelectItem value="none" disabled>Ninguno</SelectItem>
                                  {filteredProgramasForm.map((prog) => (
                                      <SelectItem key={prog.id} value={prog.id}>
                                        {prog.nombre}
                                      </SelectItem>
                                  ))}
                              </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="cicloEvaluacionId"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Ciclo Evaluación</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value || "none"}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Vincular a Ciclo..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="none" disabled>Ninguno</SelectItem>
                                    {ciclos.map(c => <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="planMejoramientoId"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Plan de Mejoramiento</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value || "none"}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Vincular a Plan..." /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="none" disabled>Ninguno</SelectItem>
                                    {planesMejoramiento.map(p => <SelectItem key={p.id} value={p.id}>{p.titulo}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                     </div>
                     <FormField
                        control={form.control}
                        name="funcionSustantiva"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Función Sustantiva Principal</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value || "none"}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Asociar a Función..." /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="none" disabled>Ninguna</SelectItem>
                                {funcionesSustantivas.map(fs => <SelectItem key={fs} value={fs}>{fs}</SelectItem>)}
                            </SelectContent>
                            </Select>
                           <FormMessage />
                        </FormItem>
                        )}
                    />
                 </div>
            </details>

            <div className="flex justify-end">
              <Button type="submit" disabled={isUploading}>
                 <Upload className="mr-2 h-4 w-4" />
                {isUploading ? "Subiendo..." : "Cargar Documento"}
              </Button>
            </div>

          </form>
        </Form>
      </div>


       <div className="mt-8 mb-4 p-4 border rounded-lg bg-card shadow-sm flex flex-wrap items-end gap-4">
           <h3 className="w-full text-lg font-medium mb-2">Buscar y Filtrar Documentos</h3>
           <div className="flex-1 min-w-[200px]">
               <Label htmlFor="searchDoc">Buscar por Nombre/Tipo</Label>
               <Input
                 id="searchDoc"
                 type="text"
                 placeholder="Buscar..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="mt-1"
               />
           </div>
           <div className="min-w-[180px]">
                <Label htmlFor="filterUnidad">Unidad Académica</Label>
                <Select onValueChange={setFilterUnidad} value={filterUnidad}>
                    <SelectTrigger id="filterUnidad"><SelectValue placeholder="Todas" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none" disabled>Todas</SelectItem>
                        {unidades.map(ua => (
                            <SelectItem key={ua.id} value={ua.id}>{ua.nombre}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
           </div>
            <div className="min-w-[180px]">
                <Label htmlFor="filterPrograma">Programa Educativo</Label>
                <Select onValueChange={setFilterPrograma} value={filterPrograma}>
                    <SelectTrigger id="filterPrograma"><SelectValue placeholder="Todos" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none" disabled>Todos</SelectItem>
                        {programas.map(prog => (
                            <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
           </div>
            <div className="min-w-[180px]">
                 <Label htmlFor="filterFuncion">Función Sustantiva</Label>
                 <Select onValueChange={setFilterFuncion} value={filterFuncion}>
                     <SelectTrigger id="filterFuncion"><SelectValue placeholder="Todas" /></SelectTrigger>
                     <SelectContent>
                         <SelectItem value="none" disabled>Todas</SelectItem>
                         {funcionesSustantivas.map(fs => <SelectItem key={fs} value={fs}>{fs}</SelectItem>)}
                     </SelectContent>
                 </Select>
            </div>
           <Button variant="outline" onClick={() => { setSearchTerm(""); setFilterUnidad("none"); setFilterPrograma("none"); setFilterFuncion("none"); }}>
               Limpiar
            </Button>
       </div>


      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Repositorio de Documentos</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre Descriptivo</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Función Sust.</TableHead>
              <TableHead>Programa</TableHead>
              <TableHead>Fecha Carga</TableHead>
              <TableHead>Archivo Original</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDocumentos.map((doc) => {
                const programa = programas.find(p => p.id === doc.programaId);
                return (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{doc.nombreDescriptivo}</TableCell>
                    <TableCell>{doc.tipoDocumento}</TableCell>
                    <TableCell>{doc.funcionSustantiva || "-"}</TableCell>
                    <TableCell>{programa ? programa.nombre : "-"}</TableCell>
                    <TableCell>{doc.fechaCarga instanceof Date ? format(doc.fechaCarga, "Pp", { locale: es }) : 'Fecha inválida'}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{doc.nombreArchivoOriginal}</TableCell>
                    <TableCell className="space-x-1">
                       <Button variant="link" size="sm" asChild>
                           <a href={doc.urlArchivo} target="_blank" rel="noopener noreferrer">
                               <FileIcon className="mr-1 h-3 w-3" /> Ver/Descargar
                           </a>
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete(doc.id)} aria-label="Eliminar" className="h-8 w-8">
                        <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                    </TableCell>
                  </TableRow>
                );
            })}
          </TableBody>
        </Table>
         {filteredDocumentos.length === 0 && <p className="text-center text-muted-foreground mt-4">No se encontraron documentos con los filtros aplicados.</p>}
      </div>
    </div>
  );
};

export default GestionDocumentalPage;
