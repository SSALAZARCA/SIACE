
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import {
  getUsers,
  getUnidades,
  getProgramas,
  updateUserRole,
  deleteUser,
  createUser,
  toggleUserActive,
} from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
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


// Define roles (as specified in the prompt)
const roles = [
  "Administrador General",
  "Director Unidad Educativa",
  "Director de Programa",
  "Coordinador de Programa",
  "Jefe Área (Investigación, Extensión, Bienestar, Internacionalización, Planeación/Gestión)",
  "Docente",
  "Estudiante",
  "Egresado",
  "Personal Administrativo",
  "Evaluador Interno/Externo",
] as const;



const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: "El nombre es requerido." }),
  email: z.string().email({ message: "Correo electrónico inválido." }),
  role: z.enum(roles, { required_error: "Selecciona un rol." }),
  unidadId: z.string().optional(), 
  programaId: z.string().optional(),
  tipoDedicacion: z.string().optional(),
});

type UserFormData = z.infer<typeof formSchema>;
type User = any;


const GestionUsuariosPage = () => {
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [unidadesAcademicas, setUnidadesAcademicas] = useState<any[]>([]);
  const [programasEducativos, setProgramasEducativos] = useState<any[]>([]);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [filteredProgramasForm, setFilteredProgramasForm] = useState<any[]>([]);
  const [tempCreds, setTempCreds] = useState<{ email: string; password: string } | null>(null);
  const { data: session } = useSession();
  const isDirector = session?.user?.role === "Director de Programa";

  const form = useForm<UserFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "Invitado" as any,
      unidadId: undefined,
      programaId: undefined,
      tipoDedicacion: undefined,
    },
  });

  const fetchData = async () => {
    const u = await getUsers();
    const un = await getUnidades();
    const p = await getProgramas();
    setUsuarios(u);
    setUnidadesAcademicas(un);
    setProgramasEducativos(p);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (isDirector) {
      form.setValue("role", "Docente");
    }
  }, [isDirector, form]);

  useEffect(() => {
        const selectedUnidadId = form.watch("unidadId");
        if (selectedUnidadId && selectedUnidadId !== "--PLACEHOLDER--" && selectedUnidadId !== undefined) {
            setFilteredProgramasForm(programasEducativos.filter(p => p.unidadId === selectedUnidadId));
        } else {
            setFilteredProgramasForm([]); 
        }
        const currentProgramaId = form.getValues("programaId");
       if (currentProgramaId && selectedUnidadId && !programasEducativos.some(p => p.id === currentProgramaId && p.unidadId === selectedUnidadId)) {
            form.setValue("programaId", undefined);
        }
  }, [form, form.watch("unidadId"), programasEducativos]);

  async function onSubmit(values: UserFormData) {
     if (editingUserId) {
       await updateUserRole(editingUserId, values.role, values.unidadId, values.programaId);
       setEditingUserId(null);
       await fetchData();
     } else {
       const formData = new FormData();
       formData.append("name", values.name);
       formData.append("email", values.email);
       formData.append("role", values.role);
       if (values.unidadId) formData.append("unidadId", values.unidadId);
       if (values.programaId) formData.append("programaId", values.programaId);
       if (values.tipoDedicacion) formData.append("tipoDedicacion", values.tipoDedicacion);
       
       const res = await createUser(formData);
       if (res.success) {
           if (res.temporaryPassword) {
             setTempCreds({ email: values.email, password: res.temporaryPassword });
           }
           await fetchData();
       } else {
           alert(res.error);
           return;
       }
     }
     form.reset({
        name: "",
        email: "",
        role: isDirector ? "Docente" : ("Invitado" as any),
        unidadId: undefined,
        programaId: undefined,
        tipoDedicacion: undefined,
     });
  }

  const handleToggleActive = async (id: string, currentActivo: boolean) => {
    const res = await toggleUserActive(id, !currentActivo);
    if (res.success) {
      await fetchData();
    } else if (res.error) {
      alert(res.error);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUserId(user.id);
    form.reset({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as any,
        unidadId: user.unidadId || undefined,
        programaId: user.programaId || undefined,
    });
  };

  const handleDelete = async (id: string) => {
     const res = await deleteUser(id);
     if (res.success) {
         await fetchData();
     }
     if (id === editingUserId) {
        setEditingUserId(null);
        form.reset();
     }
  };

   const handleCancelEdit = () => {
    setEditingUserId(null);
    form.reset();
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión de Usuarios y Roles
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Administra los usuarios del sistema, sus roles y asociaciones.
      </p>

      {tempCreds && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div>
            <p className="font-semibold">Contraseña temporal generada (se muestra una sola vez):</p>
            <p className="text-muted-foreground mt-1">
              Usuario: <strong>{tempCreds.email}</strong> · Clave:{" "}
              <code className="px-2 py-0.5 rounded bg-background border font-mono">{tempCreds.password}</code>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setTempCreds(null)}>
            Entendido
          </Button>
        </div>
      )}

      {/* Formulario */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">
            {editingUserId ? "Editar Usuario" : "Crear Nuevo Usuario"}
        </h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                   control={form.control}
                   name="name"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Nombre y Apellido</FormLabel>
                       <FormControl>
                         <Input placeholder="Nombre del usuario" {...field} />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
                 <FormField
                   control={form.control}
                   name="email"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Correo Electrónico</FormLabel>
                       <FormControl>
                         <Input type="email" placeholder="correo@ejemplo.com" {...field} />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
            </div>

             <FormField
               control={form.control}
               name="role"
               render={({ field }) => (
                 <FormItem>
                   <FormLabel>Rol Asignado</FormLabel>
                   <Select onValueChange={(value) => field.onChange(value)} value={field.value || "Invitado"} disabled={isDirector}>
                     <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un rol" /></SelectTrigger></FormControl>
                     <SelectContent>
                       {roles.map(r => (
                         <SelectItem key={r} value={r}>{r}</SelectItem>
                       ))}
                       <SelectItem value="Invitado">Invitado</SelectItem>
                     </SelectContent>
                   </Select>
                   {isDirector && <FormDescription>Como Director de Programa solo puedes gestionar Docentes.</FormDescription>}
                   <FormMessage />
                 </FormItem>
               )}
             />

             {form.watch("role") === "Docente" && (
                <FormField
                  control={form.control}
                  name="tipoDedicacion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Dedicación</FormLabel>
                      <Select onValueChange={(value) => field.onChange(value)} value={field.value || ""}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona dedicación..." /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="Dedicación Exclusiva">Dedicación Exclusiva</SelectItem>
                          <SelectItem value="Tiempo Completo">Tiempo Completo</SelectItem>
                          <SelectItem value="Medio Tiempo">Medio Tiempo</SelectItem>
                          <SelectItem value="Ocasional">Ocasional</SelectItem>
                          <SelectItem value="Hora Cátedra">Hora Cátedra</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
             )}

            {/* Vinculación a Unidades / Programas */}
            {!isDirector && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                    control={form.control}
                    name="unidadId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Unidad Académica / Área Responsabilidad</FormLabel>
                        <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} >
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona unidad/área..." /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="--PLACEHOLDER--" disabled>Selecciona unidad/área...</SelectItem>
                            {unidadesAcademicas.filter(ua => ua.id && ua.id.trim() !== "").map((ua) => (
                                <SelectItem key={ua.id} value={ua.id}>{ua.nombre}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                       <FormDescription>
                            Vincula al usuario a una unidad o área específica (si aplica).
                       </FormDescription>
                       <FormMessage />
                    </FormItem>
                    )}
                />

                <FormField
                  control={form.control}
                  name="programaId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Programa Educativo Asociado</FormLabel>
                      <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} disabled={!form.watch("unidadId") || form.watch("unidadId") === "--PLACEHOLDER--"}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona programa..." /></SelectTrigger></FormControl>
                      <SelectContent>
                          <SelectItem value="--PLACEHOLDER--" disabled>Selecciona programa...</SelectItem>
                          {filteredProgramasForm.filter(prog => prog.id && prog.id.trim() !== "").map((prog) => (
                              <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>
                          ))}
                      </SelectContent>
                      </Select>
                       <FormDescription>
                            Programa específico al que pertenece (depende de la unidad).
                       </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            )}

             <div className="flex justify-end gap-3">
                 {editingUserId && (
                    <Button type="button" variant="outline" onClick={handleCancelEdit}>
                        Cancelar Edición
                    </Button>
                 )}
                 <Button type="submit">
                    {editingUserId ? "Guardar Cambios" : "Crear Usuario"}
                 </Button>
             </div>
          </form>
        </Form>
      </div>

      {/* Tabla de Usuarios */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Usuarios Registrados</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre Completo</TableHead>
              <TableHead>Correo</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usuarios.map((user) => {
                const isActivo = user.activo !== false;
                return (
                  <TableRow key={user.id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.role}</TableCell>
                    <TableCell>
                      <Badge variant={isActivo ? "default" : "destructive"}>
                        {isActivo ? "Activo" : "Suspendido"}
                      </Badge>
                    </TableCell>
                    <TableCell className="space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(user)} aria-label="Editar">
                        <FileEdit className="h-4 w-4" />
                    </Button>
                    {!isDirector && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(user.id, isActivo)}
                      >
                        {isActivo ? "Suspender" : "Activar"}
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(user.id)} aria-label="Eliminar">
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    </TableCell>
                  </TableRow>
                );
             })}
          </TableBody>
        </Table>
         {usuarios.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay usuarios registrados.</p>}
      </div>
    </div>
  );
};

export default GestionUsuariosPage;
    

    
