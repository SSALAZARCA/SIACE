"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { changePassword, getPerfil, updatePerfil } from "@/app/actions/perfil";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

// Mocks para obtener nombres legibles de los IDs
const unidadesAcademicasMock = [
  { id: "ua1", nombre: "Escuela de Ingeniería" },
  { id: "ua2", nombre: "Facultad de Ciencias Sociales" },
  { id: "ua3", nombre: "Dirección de Bienestar" },
  { id: "ua4", nombre: "Centro de Investigación CISDE" },
  { id: "ua5", nombre: "Oficina de Proyección Social" },
];

const programasEducativosMock = [
    { id: "prog1", nombre: "Ingeniería de Sistemas", unidadId: "ua1" },
    { id: "prog2", nombre: "Maestría en Seguridad y Defensa", unidadId: "ua4" },
    { id: "prog3", nombre: "Trabajo Social", unidadId: "ua2" },
];

// Esquema de validación para el formulario del perfil
const profileFormSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres."),
  apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres."),
  descripcion: z.string().optional(),
  asignaturasCalificadoCsv: z.string().optional(),
  // Campos adicionales para el perfil de docente
  unidadAcademicaId: z.string().optional(), 
  programaId: z.string().optional(), 
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

const PerfilPage = () => {
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filteredProgramas, setFilteredProgramas] = useState(programasEducativosMock);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPwd, setChangingPwd] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      nombre: "",
      apellido: "",
      descripcion: "",
      asignaturasCalificadoCsv: "",
      unidadAcademicaId: undefined,
      programaId: undefined,
    },
  });

  const selectedUnidadId = form.watch("unidadAcademicaId");

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = await getPerfil();
        if (user) {
          setUserData(user);
          form.reset({
            nombre: user.nombre || "",
            apellido: user.apellido || "",
            descripcion: user.descripcion || "",
            asignaturasCalificadoCsv: user.asignaturasCalificadoCsv || "",
            unidadAcademicaId: user.unidadId || undefined,
            programaId: user.programaId || undefined,
          });
        } else {
          router.push("/login");
        }
      } catch (error) {
        console.error("Error al cargar datos del usuario:", error);
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, [router, form]);

  // Efecto para filtrar programas cuando cambia la unidad académica
  useEffect(() => {
    if (selectedUnidadId && selectedUnidadId !== "--PLACEHOLDER--") {
        setFilteredProgramas(programasEducativosMock.filter(p => p.unidadId === selectedUnidadId));
    } else {
        setFilteredProgramas([]);
    }
    // Resetear el programa si la unidad cambia y el programa actual no pertenece a la nueva unidad
    const currentProgramaId = form.getValues("programaId");
    if (currentProgramaId && !programasEducativosMock.some(p => p.id === currentProgramaId && p.unidadId === selectedUnidadId)) {
        form.setValue("programaId", undefined);
    }
  }, [selectedUnidadId, form]);


  const onSubmit = async (data: ProfileFormData) => {
    try {
        const result = await updatePerfil({
            nombre: data.nombre,
            apellido: data.apellido,
            descripcion: data.descripcion,
            asignaturasCalificadoCsv: data.asignaturasCalificadoCsv,
        });
        if (result.success) {
            setUserData({ ...userData, ...data });
            toast({
                title: "Perfil Actualizado",
                description: "Tus datos han sido guardados correctamente.",
            });
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        toast({
            title: "Error",
            description: "No se pudo guardar el perfil. Intenta de nuevo.",
            variant: "destructive",
        });
    }
  };

  const isDocente = userData?.roles?.includes("Docente");

  if (isLoading) {
    return (
      <div className="container pt-20">
        <Card>
          <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!userData) {
    return null; // O un mensaje de error si prefieres
  }
  
  const getUnidadNombre = (id?: string) => unidadesAcademicasMock.find(u => u.id === id)?.nombre || "N/A";
  const getProgramaNombre = (id?: string) => programasEducativosMock.find(p => p.id === id)?.nombre || "N/A";


  return (
    <div className="container pt-20 pb-10">
      <h1 className="scroll-m-20 pb-4 text-3xl font-semibold tracking-tight first:mt-0">
        Perfil de Usuario
      </h1>
      <p className="text-muted-foreground mb-8">
        Visualiza y edita tu información personal y de perfil.
      </p>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>{userData.nombre} {userData.apellido}</CardTitle>
              <CardDescription>{userData.email}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm">Roles</h4>
                <div className="flex flex-wrap gap-1 mt-1">
                  {userData.roles?.map((rol: string) => (
                    <Badge key={rol} variant="secondary">{rol}</Badge>
                  ))}
                </div>
              </div>
               <div>
                  <h4 className="font-semibold text-sm">Identificación</h4>
                  <p className="text-sm text-muted-foreground">{userData.identificacion || "No especificada"}</p>
              </div>
              {userData.unidadAcademicaId && (
                <div>
                    <h4 className="font-semibold text-sm">Unidad/Área</h4>
                    <p className="text-sm text-muted-foreground">{getUnidadNombre(userData.unidadAcademicaId)}</p>
                </div>
              )}
               {userData.programaId && (
                <div>
                    <h4 className="font-semibold text-sm">Programa Asociado</h4>
                    <p className="text-sm text-muted-foreground">{getProgramaNombre(userData.programaId)}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
            <Card>
                 <CardHeader>
                    <CardTitle>Editar Perfil</CardTitle>
                    <CardDescription>
                        Modifica los campos permitidos y guarda los cambios. Los campos de identificación y roles son administrados por el sistema.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="nombre"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nombre</FormLabel>
                              <FormControl><Input {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="apellido"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Apellido</FormLabel>
                              <FormControl><Input {...field} /></FormControl>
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
                              <FormLabel>Descripción o Biografía (Opcional)</FormLabel>
                              <FormControl><Textarea placeholder="Breve descripción sobre ti..." {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                      />

                      {isDocente && (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                            <FormField
                                control={form.control}
                                name="unidadAcademicaId"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Unidad Académica / Área Responsabilidad</FormLabel>
                                    <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona unidad/área..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="--PLACEHOLDER--" disabled>Selecciona una opción</SelectItem>
                                        {unidadesAcademicasMock.map((ua) => (
                                            <SelectItem key={ua.id} value={ua.id}>{ua.nombre}</SelectItem>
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
                                  <FormLabel>Programa Educativo Asociado</FormLabel>
                                  <Select onValueChange={(value) => field.onChange(value === "--PLACEHOLDER--" ? undefined : value)} value={field.value || "--PLACEHOLDER--"} disabled={!selectedUnidadId || selectedUnidadId === "--PLACEHOLDER--"}>
                                  <FormControl><SelectTrigger><SelectValue placeholder="Selecciona programa..." /></SelectTrigger></FormControl>
                                  <SelectContent>
                                      <SelectItem value="--PLACEHOLDER--" disabled>Selecciona una opción</SelectItem>
                                      {filteredProgramas.map((prog) => (
                                          <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>
                                      ))}
                                      {filteredProgramas.length === 0 && selectedUnidadId && <SelectItem value="no-prog" disabled>No hay programas para esta unidad.</SelectItem>}
                                  </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                              control={form.control}
                              name="asignaturasCalificadoCsv"
                              render={({ field }) => (
                                  <FormItem>
                                      <FormLabel>Asignaturas Calificado para Impartir</FormLabel>
                                      <FormControl>
                                          <Textarea placeholder="Ej: MAT101, FIS202, PROG100" {...field} />
                                      </FormControl>
                                      <FormDescription>
                                          Ingresa los códigos de las asignaturas que puedes enseñar, separados por comas.
                                      </FormDescription>
                                      <FormMessage />
                                  </FormItem>
                              )}
                          />
                        </>
                      )}
                      
                      <div className="flex justify-end">
                        <Button type="submit">Guardar Cambios</Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Seguridad · Cambiar Contraseña</CardTitle>
                <CardDescription>
                  Actualiza tu contraseña periódicamente o reemplaza tu clave temporal asignada.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setChangingPwd(true);
                    const res = await changePassword({ currentPassword, newPassword });
                    setChangingPwd(false);
                    if (res.success) {
                      setCurrentPassword("");
                      setNewPassword("");
                      toast({
                        title: "Contraseña actualizada",
                        description: "Tu nueva contraseña se guardó correctamente.",
                      });
                    } else {
                      toast({
                        variant: "destructive",
                        title: "Error al cambiar contraseña",
                        description: res.error,
                      });
                    }
                  }}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Contraseña actual</Label>
                    <Input
                      id="current-password"
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Nueva contraseña (mín. 8 caracteres)</Label>
                    <Input
                      id="new-password"
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <Button type="submit" variant="outline" disabled={changingPwd}>
                      {changingPwd ? "Actualizando..." : "Actualizar Contraseña"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
};

export default PerfilPage;
