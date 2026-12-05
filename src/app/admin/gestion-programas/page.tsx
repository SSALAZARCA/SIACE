
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  FileEdit,
  Trash2,
  BookOpen,
  ClipboardList,
  Target,
  Settings2,
  Presentation,
  RefreshCcw,
  GraduationCap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { getProgramas, createPrograma, deletePrograma, getUnidades } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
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
import { Textarea } from "@/components/ui/textarea";


import { SubjectForm, type SubjectFormData } from "./components/SubjectForm";
import type { Subject, ProgramaEducativo } from "./types";


// Mock data - replace with actual data fetching
const unidadesAcademicasMock = [
  { id: "ua1", nombre: "Escuela de Ingeniería" },
  { id: "ua2", nombre: "Facultad de Ciencias Sociales" },
  { id: "ua4", nombre: "Centro de Investigación CISDE" },
];
const nivelesPrograma = ["Pregrado", "Especialización", "Maestría", "Doctorado", "Curso", "Diplomado"] as const;
const estatusPrograma = ["Activo", "Inactivo", "En Creación", "En Renovación"] as const;

// Definición local de programasEducativosMock
const programasEducativosMock = [
    { id: "prog1", nombre: "Ingeniería de Sistemas", unidadId: "ua1" },
    { id: "prog2", nombre: "Maestría en Seguridad y Defensa", unidadId: "ua4" },
    { id: "prog3", nombre: "Trabajo Social", unidadId: "ua2" },
];

// Mock data for subjects in Plan de Estudios Dialog
const planEstudiosMock: Subject[] = [
    { id: 'subj1', codigo: 'ING101', nombre: 'Introducción a la Ingeniería', creditos: 3, semestre: 1 },
    { id: 'subj2', codigo: 'CAL101', nombre: 'Cálculo Diferencial', creditos: 4, semestre: 1 },
    { id: 'subj3', codigo: 'FIS101', nombre: 'Física Mecánica', creditos: 4, semestre: 2 },
];



const formSchema = z.object({
  nombre: z.string().min(3, { message: "El nombre debe tener al menos 3 caracteres." }),
  codigoESNIES: z.string().optional(),
  unidadResponsableId: z.string().min(1, { message: "Selecciona la unidad responsable." }),
  nivel: z.string(),
  descripcion: z.string().optional(),
  perfilEgreso: z.string().optional(),
  justificacion: z.string().optional(),
  normatividad: z.string().optional(),
  estatus: z.string().optional(),
});

const GestionProgramasPage = () => {
  const [programas, setProgramas] = useState<any[]>([]);
  const [unidadesAcademicas, setUnidadesAcademicas] = useState<any[]>([]);
  const [editingProgramaId, setEditingProgramaId] = useState<string | null>(null);
  const [selectedProgramaCurriculum, setSelectedProgramaCurriculum] = useState<any | null>(null);
  const [planEstudiosData, setPlanEstudiosData] = useState<Subject[]>([]);
  const [isPlanEstudiosDialogOpen, setIsPlanEstudiosDialogOpen] = useState(false);

  // States for Subject Form Dialog
  const [isSubjectFormOpen, setIsSubjectFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [clientReady, setClientReady] = useState(false);
  const [selectedUnidadIdActual, setSelectedUnidadIdActual] = useState<string | undefined>(undefined);
  const [filteredProgramasForm, setFilteredProgramasForm] = useState<any[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: "",
      codigoESNIES: "",
      unidadResponsableId: undefined,
      nivel: undefined,
      descripcion: "",
      perfilEgreso: "",
      justificacion: "",
      normatividad: "",
      estatus: undefined,
    },
  });

  const fetchData = async () => {
    const p = await getProgramas();
    const u = await getUnidades();
    setProgramas(p);
    setUnidadesAcademicas(u);
  };

  useEffect(() => {
    setClientReady(true);
    fetchData();
  }, []);

  const watchedUnidadAcademicaId = form.watch("unidadResponsableId");
  useEffect(() => {
    if (clientReady) {
      setSelectedUnidadIdActual(watchedUnidadAcademicaId);
    }
  }, [watchedUnidadAcademicaId, clientReady]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
     const dataToSave = {
        ...values,
        codigoSnies: values.codigoESNIES,
        unidadId: values.unidadResponsableId
     };
     delete (dataToSave as any).codigoESNIES;
     delete (dataToSave as any).unidadResponsableId;

     if (editingProgramaId) {
       // TODO Update action
       console.log("Programa editado:", { ...values, id: editingProgramaId });
       setEditingProgramaId(null);
     } else {
        const formData = new FormData();
        Object.entries(dataToSave).forEach(([key, value]) => {
            if (value) formData.append(key, value as string);
        });
        await createPrograma(formData);
        await fetchData();
     }
     form.reset({
      nombre: "",
      codigoESNIES: "",
      unidadResponsableId: undefined,
      nivel: undefined,
      descripcion: "",
      perfilEgreso: "",
      justificacion: "",
      normatividad: "",
      estatus: undefined,
     });
  }

  const handleEdit = (programa: any) => {
    setEditingProgramaId(programa.id);
    setSelectedProgramaCurriculum(null);
    form.reset({
      ...programa,
      codigoESNIES: programa.codigoSnies,
      unidadResponsableId: programa.unidadId
    });
  };

  const handleDelete = async (id: string) => {
     const res = await deletePrograma(id);
     if (res.success) {
         await fetchData();
     }
     if (id === editingProgramaId) {
        setEditingProgramaId(null);
        form.reset();
     }
     if (selectedProgramaCurriculum?.id === id) {
        setSelectedProgramaCurriculum(null);
     }
  };

  const handleCancelEdit = () => {
    setEditingProgramaId(null);
    form.reset({
      nombre: "",
      codigoESNIES: "",
      unidadResponsableId: undefined,
      nivel: undefined,
      descripcion: "",
      perfilEgreso: "",
      justificacion: "",
      normatividad: "",
      estatus: undefined,
     });
  };

  const handleGestionCurricular = (programa: ProgramaEducativo) => {
      setSelectedProgramaCurriculum(programa);
      setEditingProgramaId(null);
      form.reset({
        nombre: "",
        codigoESNIES: "",
        unidadResponsableId: undefined,
        nivel: undefined,
        descripcion: "",
        perfilEgreso: "",
        justificacion: "",
        normatividad: "",
        estatus: undefined,
       });
      
      console.log("Cargando currículo para:", programa.nombre);
      setPlanEstudiosData(planEstudiosMock);
  };

  
  const handleOpenPlanEstudios = () => {
      
      if (selectedProgramaCurriculum && planEstudiosData.length === 0) {
         console.log("Recargando plan de estudios para:", selectedProgramaCurriculum.nombre);
         setPlanEstudiosData(planEstudiosMock);
      }
      setIsPlanEstudiosDialogOpen(true);
  };

  
  const handleOpenAddSubjectForm = () => {
      setEditingSubject(null);
      setIsSubjectFormOpen(true);
  };

  const handleOpenEditSubjectForm = (subject: Subject) => {
      setEditingSubject(subject);
      setIsSubjectFormOpen(true);
  };

 const handleSubjectFormSubmit = (data: SubjectFormData) => {
    if (editingSubject) {
      
      setPlanEstudiosData(prev => prev.map(s =>
        s.id === editingSubject.id ? { ...s, ...data } : s
      ));
      console.log("Materia editada:", { ...editingSubject, ...data });
    } else {
      
      const newSubject: Subject = {
        id: `subj${Date.now()}`,
        ...data,
      };
      setPlanEstudiosData(prev => [...prev, newSubject]);
      console.log("Materia añadida:", newSubject);
    }
    
  };


  
  const handleDeleteSubject = (subjectId: string) => {
      console.log("Intentando eliminar materia con ID:", subjectId);
      const subjectToDelete = planEstudiosData.find(s => s.id === subjectId);
      if (!subjectToDelete) {
          console.error("Materia no encontrada para eliminar:", subjectId);
          return;
      }

      
      if (confirm(`¿Está seguro de eliminar la materia "${subjectToDelete.nombre}" (Código: ${subjectToDelete.codigo})?`)) {
          setPlanEstudiosData(prev => {
              const newState = prev.filter(s => s.id !== subjectId);
              console.log("Estado después de eliminar:", newState);
              return newState;
            });
        console.log("Materia eliminada (actualización de estado solicitada):", subjectId);
      }
  };


  
  const handleSilabos = () => alert("Funcionalidad para gestionar los Sílabos no implementada. Permite cargar/editar documentos por curso.");
  const handleResultadosAprendizaje = () => alert("Funcionalidad para gestionar los Resultados de Aprendizaje no implementada. Permite definir/editar.");
  const handleMecanismosEvaluacion = () => alert("Funcionalidad para gestionar los Mecanismos de Evaluación no implementada. Permite definir/editar.");
  const handleMediosEducativos = () => alert("Funcionalidad para gestionar los Medios Educativos no implementada. Permite listar/editar.");
  const handleActualizacionCurricular = () => alert("Funcionalidad para iniciar el proceso de Actualización Curricular no implementada. Inicia un flujo de trabajo.");


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Programas Educativos
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Administra los programas educativos ofrecidos por las diferentes unidades académicas.
      </p>

      
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">
            {editingProgramaId ? "Editar Programa Educativo" : "Crear Nuevo Programa Educativo"}
        </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Programa</FormLabel>
                    <FormControl>
                      <Input placeholder="Nombre completo del programa" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="codigoESNIES"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código SNIES (Opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Código registro calificado" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unidadResponsableId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidad Responsable</FormLabel>
                    <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona la unidad" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                         <SelectItem value="--PLACEHOLDER--" disabled>Selecciona una unidad</SelectItem>
                        {unidadesAcademicas.filter(ua => ua.id && ua.id.trim() !== "").map(ua => (
                          <SelectItem key={ua.id} value={ua.id}>{ua.nombre}</SelectItem>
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
                    name="nivel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nivel</FormLabel>
                        <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el nivel" /></SelectTrigger></FormControl>
                          <SelectContent>
                             <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un nivel</SelectItem>
                            {nivelesPrograma.filter(nivel => nivel && nivel.trim() !== "").map(nivel => <SelectItem key={nivel} value={nivel}>{nivel}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="estatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Estatus</FormLabel>
                        <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el estatus" /></SelectTrigger></FormControl>
                          <SelectContent>
                             <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un estatus</SelectItem>
                            {estatusPrograma.filter(est => est && est.trim() !== "").map(est => <SelectItem key={est} value={est}>{est}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
             </div>

            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Breve descripción del programa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="perfilEgreso"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Perfil de Egreso (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Competencias y características del egresado" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="justificacion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Justificación (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Pertinencia del programa para el Ejército y el país" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="normatividad"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Normatividad Aplicable (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Leyes, decretos, resoluciones..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

             <div className="flex justify-end gap-3">
                 {editingProgramaId && (
                    <Button type="button" variant="outline" onClick={handleCancelEdit}>
                        Cancelar Edición
                    </Button>
                 )}
                 <Button type="submit">
                    {editingProgramaId ? "Guardar Cambios" : "Crear Programa"}
                 </Button>
             </div>
          </form>
        </Form>
      </div>

      
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Programas Registrados</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Código SNIES</TableHead>
              <TableHead>Unidad Responsable</TableHead>
              <TableHead>Nivel</TableHead>
              <TableHead>Estatus</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {programas.map((programa) => {
                 const unidad = unidadesAcademicas.find(u => u.id === programa.unidadId);
                 return (
                   <TableRow key={programa.id}>
                     <TableCell>{programa.nombre}</TableCell>
                     <TableCell>{programa.codigoESNIES || "-"}</TableCell>
                     <TableCell>{unidad ? unidad.nombre : "N/A"}</TableCell>
                     <TableCell>{programa.nivel}</TableCell>
                     <TableCell>{programa.estatus}</TableCell>
                     <TableCell className="space-x-1">
                       <Button variant="ghost" size="icon" onClick={() => handleEdit(programa)} aria-label="Editar">
                         <FileEdit className="h-4 w-4" />
                       </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleGestionCurricular(programa)} aria-label="Gestionar Currículo">
                         <GraduationCap className="h-4 w-4 text-blue-600" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete(programa.id)} aria-label="Eliminar">
                         <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                     </TableCell>
                   </TableRow>
                 );
             })}
          </TableBody>
        </Table>
         {programas.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay programas registrados.</p>}
      </div>

        
        {selectedProgramaCurriculum && (
            <Card className="mt-12">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-6 w-6 text-primary" />
                        Gestión Curricular ({selectedProgramaCurriculum.nombre})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        
                         <Dialog open={isPlanEstudiosDialogOpen} onOpenChange={setIsPlanEstudiosDialogOpen}>
                             <DialogTrigger asChild>
                                 <Button variant="outline" className="flex items-center justify-start gap-2" onClick={handleOpenPlanEstudios}>
                                     <BookOpen className="h-4 w-4" /> Plan Estudios
                                 </Button>
                             </DialogTrigger>
                             <DialogContent className="sm:max-w-[800px]">
                                 <DialogHeader>
                                 <DialogTitle>Plan de Estudios - {selectedProgramaCurriculum.nombre}</DialogTitle>
                                 <DialogDescription>
                                     Gestiona las materias, créditos y estructura del plan de estudios.
                                 </DialogDescription>
                                 </DialogHeader>
                                 
                                 <div className="my-4 max-h-[60vh] overflow-y-auto">
                                      <Table>
                                         <TableHeader>
                                             <TableRow>
                                                 <TableHead>Código</TableHead>
                                                 <TableHead>Nombre Materia</TableHead>
                                                 <TableHead>Créditos</TableHead>
                                                 <TableHead>Semestre</TableHead>
                                                 <TableHead>Acciones</TableHead>
                                             </TableRow>
                                         </TableHeader>
                                         <TableBody>
                                             {planEstudiosData.map((subject) => (
                                                 <TableRow key={subject.id}>
                                                     <TableCell>{subject.codigo}</TableCell>
                                                     <TableCell>{subject.nombre}</TableCell>
                                                     <TableCell>{subject.creditos}</TableCell>
                                                     <TableCell>{subject.semestre}</TableCell>
                                                      <TableCell className="space-x-1">
                                                         
                                                         <Button variant="ghost" size="sm" onClick={() => handleOpenEditSubjectForm(subject)}>Editar</Button>
                                                         
                                                         <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive/90" onClick={() => handleDeleteSubject(subject.id)}>Eliminar</Button>
                                                     </TableCell>
                                                 </TableRow>
                                             ))}
                                             {planEstudiosData.length === 0 && (
                                                 <TableRow>
                                                     <TableCell colSpan={5} className="text-center text-muted-foreground">No hay materias registradas.</TableCell>
                                                 </TableRow>
                                             )}
                                         </TableBody>
                                     </Table>
                                 </div>
                                 <DialogFooter className="sm:justify-between">
                                      
                                      <Button variant="outline" onClick={handleOpenAddSubjectForm}>Añadir Materia</Button>
                                      <DialogClose asChild>
                                          <Button type="button" variant="secondary">
                                            Cerrar
                                          </Button>
                                      </DialogClose>
                                 </DialogFooter>
                             </DialogContent>
                         </Dialog>

                        
                        <Button variant="outline" className="flex items-center justify-start gap-2" onClick={handleSilabos}>
                            <ClipboardList className="h-4 w-4" /> Sílabos
                        </Button>
                        <Button variant="outline" className="flex items-center justify-start gap-2" onClick={handleResultadosAprendizaje}>
                            <Target className="h-4 w-4" /> Resultados Aprendizaje
                        </Button>
                        <Button variant="outline" className="flex items-center justify-start gap-2" onClick={handleMecanismosEvaluacion}>
                            <Settings2 className="h-4 w-4" /> Mecanismos Evaluación
                        </Button>
                        <Button variant="outline" className="flex items-center justify-start gap-2" onClick={handleMediosEducativos}>
                            <Presentation className="h-4 w-4" /> Medios Educativos
                        </Button>
                        <Button variant="outline" className="flex items-center justify-start gap-2" onClick={handleActualizacionCurricular}>
                            <RefreshCcw className="h-4 w-4" /> Actualización
                        </Button>
                    </div>
                     <div className="mt-6 flex justify-end">
                        <Button variant="secondary" onClick={() => setSelectedProgramaCurriculum(null)}>Cerrar Gestión Curricular</Button>
                     </div>
                </CardContent>
            </Card>
        )}

       
        <SubjectForm
            isOpen={isSubjectFormOpen}
            onOpenChange={setIsSubjectFormOpen}
            onSubmit={handleSubjectFormSubmit}
            initialData={editingSubject}
        />


    </div>
  );
};

export default GestionProgramasPage;

    

    
