
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2, Building2, University } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { getUnidades, createUnidad, deleteUnidad } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";


// Define allowed entity types including IES General
const entityTypes = ["IES General", "Unidad Académica", "Unidad Administrativa", "Unidad de Investigación"] as const;
const naturalezaJuridicaOptions = ["Pública", "Privada"] as const;
const tipologiaOptions = ["Institución Universitaria/Escuela Tecnológica", "Universidad"] as const;


// Unified Schema for IES and Sub-Entities
const entitySchema = z.object({
  nombre: z.string().min(3, {
    message: "El nombre debe tener al menos 3 caracteres.",
  }),
  tipo: z.enum(entityTypes, { required_error: "Selecciona el tipo de entidad." }),
  descripcion: z.string().optional(),
  mision: z.string().optional(),
  vision: z.string().optional(),
  // Fields specific to "IES General", now optional
  naturalezaJuridica: z.enum(naturalezaJuridicaOptions).optional(),
  tipologia: z.enum(tipologiaOptions).optional(),
  peiFile: z.any().optional(), // Simplified file handling for now
  organigramaFile: z.any().optional(), // Simplified file handling for now
  encargadoEmail: z.string().optional().or(z.literal("")),
  encargadoPassword: z.string().optional().or(z.literal("")),
});

// Unified Type
type Entidad = z.infer<typeof entitySchema> & {
  id: string;
  // Store file names for display if files are handled externally
  peiFileName?: string;
  organigramaFileName?: string;
};

// Mock file names (assuming these might exist for the IES General entry)
const currentPeiFileName = "PEI_V3.pdf";
const currentOrganigramaFileName = "Organigrama_2024.png";

const GestionUnidadesPage = () => {
  const [entidades, setEntidades] = useState<Entidad[]>([]);
  const [editingEntidadId, setEditingEntidadId] = useState<string | null>(null);
  const [currentFiles, setCurrentFiles] = useState<{ pei?: string; organigrama?: string }>({});


  const form = useForm<z.infer<typeof entitySchema>>({
    resolver: zodResolver(entitySchema),
    defaultValues: {
      nombre: "",
      tipo: undefined,
      descripcion: "",
      mision: "",
      vision: "",
      naturalezaJuridica: undefined,
      tipologia: undefined,
      peiFile: undefined,
      organigramaFile: undefined,
      encargadoEmail: "",
      encargadoPassword: "",
    },
  });

  const selectedType = form.watch("tipo");

  const [isLoading, setIsLoading] = useState(true);

  const fetchUnidades = async () => {
    setIsLoading(true);
    const data = await getUnidades();
    setEntidades(data as Entidad[]);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUnidades();
  }, []);

  async function onSubmit(values: z.infer<typeof entitySchema>) {
     const peiFileToUpload = values.peiFile?.[0];
     const organigramaFileToUpload = values.organigramaFile?.[0];

     const entityData = {
        ...values,
     };
     delete entityData.peiFile;
     delete entityData.organigramaFile;

     if (editingEntidadId) {
        // TODO: Update action
        console.log("Entidad editada:", { ...entityData, id: editingEntidadId });
        setEditingEntidadId(null);
     } else {
        const formData = new FormData();
        Object.entries(entityData).forEach(([key, value]) => {
          if (value) formData.append(key, value);
        });
        await createUnidad(formData);
        await fetchUnidades();
     }
     form.reset({
        nombre: "",
        tipo: undefined,
        descripcion: "",
        mision: "",
        vision: "",
        naturalezaJuridica: undefined,
        tipologia: undefined,
        peiFile: undefined,
        organigramaFile: undefined,
        encargadoEmail: "",
        encargadoPassword: "",
     });
      setCurrentFiles({});
  }

  const handleEdit = (entidad: Entidad) => {
    setEditingEntidadId(entidad.id);
    form.reset({
        ...entidad,
        peiFile: undefined,
        organigramaFile: undefined,
        encargadoEmail: "",
        encargadoPassword: "",
    });
    if (entidad.tipo === "IES General") {
        setCurrentFiles({ pei: entidad.peiFileName, organigrama: entidad.organigramaFileName });
    } else {
        setCurrentFiles({});
    }
  };

  const handleDelete = async (id: string) => {
     const entidadToDelete = entidades.find(e => e.id === id);
     if (entidadToDelete?.tipo === "IES General") {
         alert("No se puede eliminar la entidad principal IES General.");
         return;
     }

     const res = await deleteUnidad(id);
     if (res.success) {
       await fetchUnidades();
       console.log("Entidad eliminada:", id);
     }
     
     if (id === editingEntidadId) {
        setEditingEntidadId(null);
        form.reset({
          nombre: "",
          tipo: undefined,
          descripcion: "",
          mision: "",
          vision: "",
          naturalezaJuridica: undefined,
          tipologia: undefined,
          peiFile: undefined,
          organigramaFile: undefined,
          encargadoEmail: "",
          encargadoPassword: "",
       });
        setCurrentFiles({});
     }
  };

   const handleCancelEdit = () => {
    setEditingEntidadId(null);
    form.reset({
      nombre: "",
      tipo: undefined,
      descripcion: "",
      mision: "",
      vision: "",
      naturalezaJuridica: undefined,
      tipologia: undefined,
      peiFile: undefined,
      organigramaFile: undefined,
      encargadoEmail: "",
      encargadoPassword: "",
   });
    setCurrentFiles({});
  };

  return (
    <div className="container pt-20">
       <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
         Administración General y Entidades Clave (IES/Unidades/Áreas)
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Gestiona la información general de la Institución de Educación Superior (IES) y administra las unidades académicas, áreas clave y centros.
      </p>

      <Card className="mb-12">
           <CardHeader>
             <CardTitle className="flex items-center gap-2">
               {editingEntidadId ? <FileEdit className="h-5 w-5 text-primary" /> : <University className="h-5 w-5 text-primary" />}
               {editingEntidadId ? "Editar Entidad" : "Crear Nueva Entidad"}
             </CardTitle>
           </CardHeader>
           <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="nombre"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre de la Entidad</FormLabel>
                            <FormControl>
                              <Input placeholder="Nombre (Ej: Escuela de Ingeniería, Institución General EJEC)" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                        <FormField
                          control={form.control}
                          name="tipo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tipo de Entidad</FormLabel>
                              <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} required>
                                <FormControl><SelectTrigger><SelectValue placeholder="Selecciona el tipo..." /></SelectTrigger></FormControl>
                              <SelectContent>
                                  <SelectItem value="--PLACEHOLDER--" disabled>Selecciona el tipo...</SelectItem>
                                {entityTypes.filter(type => type !== "IES General" && type && type.trim() !== "").map(type => (
                                  <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription className="text-xs text-muted-foreground">
                              Elige la categoría que mejor describa a la entidad.
                            </FormDescription>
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
                          <Textarea placeholder="Breve descripción de la entidad" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="mision"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Misión {selectedType !== "IES General" && "(Opcional)"}</FormLabel>
                        <FormControl>
                          <Textarea rows={4} placeholder="Misión de la entidad/IES" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="vision"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Visión {selectedType !== "IES General" && "(Opcional)"}</FormLabel>
                        <FormControl>
                          <Textarea rows={4} placeholder="Visión de la entidad/IES" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {selectedType === "IES General" && (
                    <>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t mt-6">
                           <FormField
                              control={form.control}
                              name="naturalezaJuridica"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Naturaleza Jurídica</FormLabel>
                                  <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} >
                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                      <SelectItem value="--PLACEHOLDER--" disabled>Selecciona...</SelectItem>
                                      {naturalezaJuridicaOptions.filter(option => option && option.trim() !== "").map(option => (
                                        <SelectItem key={option} value={option}>{option}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                             <FormField
                              control={form.control}
                              name="tipologia"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Tipología</FormLabel>
                                  <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} >
                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                      <SelectItem value="--PLACEHOLDER--" disabled>Selecciona...</SelectItem>
                                       {tipologiaOptions.filter(option => option && option.trim() !== "").map(option => (
                                        <SelectItem key={option} value={option}>{option}</SelectItem>
                                      ))}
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
                              name="peiFile"
                              render={({ field: { onChange, value, ...rest } }) => (
                                <FormItem>
                                  <FormLabel>Proyecto Educativo Institucional (PEI)</FormLabel>
                                   <FormControl>
                                        <Input id="peiFile" type="file" accept=".pdf" onChange={(e) => onChange(e.target.files)} {...rest} />
                                    </FormControl>
                                  <FormDescription className="text-xs text-muted-foreground">
                                    {(editingEntidadId && currentFiles.pei) ? `(Actual: ${currentFiles.pei})` : '(PDF)'}
                                    {editingEntidadId && " Sube uno nuevo para reemplazar."}
                                  </FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="organigramaFile"
                               render={({ field: { onChange, value, ...rest } }) => (
                                <FormItem>
                                  <FormLabel>Organigrama Institucional</FormLabel>
                                   <FormControl>
                                        <Input id="organigramaFile" type="file" accept="image/*,.pdf" onChange={(e) => onChange(e.target.files)} {...rest} />
                                   </FormControl>
                                  <FormDescription className="text-xs text-muted-foreground">
                                      {(editingEntidadId && currentFiles.organigrama) ? `(Actual: ${currentFiles.organigrama})` : '(Imagen o PDF)'}
                                      {editingEntidadId && " Sube uno nuevo para reemplazar."}
                                  </FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                       </div>
                    </>
                  )}

                  {!editingEntidadId && selectedType && selectedType !== "IES General" && (
                    <div className="border-t pt-4 mt-6">
                      <h3 className="text-sm font-semibold mb-3">Cuenta de Encargado/Director de la Unidad (Opcional)</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="encargadoEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email del Encargado</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="encargado@unidad.edu.co" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="encargadoPassword"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contraseña</FormLabel>
                              <FormControl>
                                <Input type="password" placeholder="******" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}

                    <div className="flex justify-end gap-3">
                        {editingEntidadId && (
                           <Button type="button" variant="outline" onClick={handleCancelEdit}>
                               Cancelar Edición
                           </Button>
                        )}
                        <Button type="submit">
                           {editingEntidadId ? "Guardar Cambios" : "Crear Entidad"}
                        </Button>
                    </div>
                </form>
              </Form>
           </CardContent>
         </Card>

      <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
             <Building2 className="h-6 w-6 text-primary" />
             Entidades Registradas (IES, Unidades, Áreas, Centros)
           </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Descripción</TableHead>
                 <TableHead>Archivos</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entidades.map((entidad) => (
                <TableRow key={entidad.id}>
                  <TableCell>{entidad.nombre}</TableCell>
                  <TableCell>{entidad.tipo}</TableCell>
                  <TableCell>{entidad.descripcion || "-"}</TableCell>
                   <TableCell className="text-xs text-muted-foreground">
                       {entidad.tipo === 'IES General' && (
                           <>
                             {entidad.peiFileName && <div>PEI: {entidad.peiFileName}</div>}
                             {entidad.organigramaFileName && <div>Org: {entidad.organigramaFileName}</div>}
                             {!entidad.peiFileName && !entidad.organigramaFileName && "-"}
                           </>
                       )}
                        {entidad.tipo !== 'IES General' && "-"}
                    </TableCell>
                  <TableCell className="space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(entidad)} aria-label="Editar">
                      <FileEdit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(entidad.id)} aria-label="Eliminar" disabled={entidad.tipo === 'IES General'}>
                      <Trash2 className={`h-4 w-4 ${entidad.tipo !== 'IES General' ? 'text-destructive' : 'text-muted-foreground'}`} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
            {entidades.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay entidades registradas.</p>}
      </div>
    </div>
  );
};

export default GestionUnidadesPage;
    
