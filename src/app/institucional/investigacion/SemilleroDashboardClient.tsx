"use client";

import { Users, FileText, FolderKanban, Plus, Trash2, BookOpen } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { createSemilleroMember, deleteSemilleroMember, createSemilleroProyecto, deleteSemilleroProyecto, createSemilleroRecurso, deleteSemilleroRecurso } from "@/app/actions/semilleros";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

const roles = ["Investigador Principal", "Co-investigador", "Estudiante de Semillero", "Docente Asesor"];

export function SemilleroDashboardClient({ unidad }: { unidad: any }) {
  const { toast } = useToast();
  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);

  // Form schemas
  const memberForm = useForm({
    defaultValues: { name: "", email: "", password: "", role: "Estudiante de Semillero" }
  });

  const projectForm = useForm({
    defaultValues: { nombre: "", investigadorPrincipal: "", presupuesto: "" }
  });

  const resourceForm = useForm({
    defaultValues: { nombre: "", tipo: "Equipo", cantidad: "1", descripcion: "" }
  });

  const onAddMember = async (data: any) => {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => formData.append(k, v as string));
    const res = await createSemilleroMember(formData);
    if (res.success) {
      toast({ title: "Miembro añadido correctamente" });
      setMemberDialogOpen(false);
      memberForm.reset();
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const onAddProject = async (data: any) => {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => formData.append(k, v as string));
    const res = await createSemilleroProyecto(formData);
    if (res.success) {
      toast({ title: "Proyecto creado correctamente" });
      setProjectDialogOpen(false);
      projectForm.reset();
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const onAddResource = async (data: any) => {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => formData.append(k, v as string));
    const res = await createSemilleroRecurso(formData);
    if (res.success) {
      toast({ title: "Recurso registrado correctamente" });
      setResourceDialogOpen(false);
      resourceForm.reset();
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const handleDelete = async (action: any, id: string) => {
    if (confirm("¿Estás seguro de eliminar este registro?")) {
      await action(id);
      toast({ title: "Registro eliminado" });
    }
  };

  return (
    <Tabs defaultValue="resumen" className="w-full space-y-6">
      <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
        <TabsTrigger value="resumen" className="py-3">Resumen</TabsTrigger>
        <TabsTrigger value="proyectos" className="py-3">Proyectos</TabsTrigger>
        <TabsTrigger value="miembros" className="py-3">Miembros</TabsTrigger>
        <TabsTrigger value="recursos" className="py-3">Recursos</TabsTrigger>
        <TabsTrigger value="publicaciones" className="py-3">Publicaciones</TabsTrigger>
      </TabsList>

      <TabsContent value="resumen" className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileText className="h-4 w-4"/> Proyectos en Curso</CardTitle>
              <CardDescription>Seguimiento de investigaciones activas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{unidad.proyectos.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Registrados en la plataforma</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4"/> Miembros del Semillero</CardTitle>
              <CardDescription>Investigadores y estudiantes vinculados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{unidad.users.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Usuarios activos</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FolderKanban className="h-4 w-4"/> Recursos Asignados</CardTitle>
              <CardDescription>Equipos, laboratorios y presupuesto</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{unidad.recursos.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Elementos en inventario</p>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="proyectos">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Proyectos de Investigación</CardTitle>
              <CardDescription>Listado de proyectos gestionados por este semillero</CardDescription>
            </div>
            <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-2"/> Nuevo Proyecto</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Registrar Proyecto</DialogTitle></DialogHeader>
                <Form {...projectForm}>
                  <form onSubmit={projectForm.handleSubmit(onAddProject)} className="space-y-4">
                    <FormField control={projectForm.control} name="nombre" render={({field}) => (
                      <FormItem><FormLabel>Nombre del Proyecto</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>
                    )}/>
                    <FormField control={projectForm.control} name="investigadorPrincipal" render={({field}) => (
                      <FormItem><FormLabel>Investigador Principal</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>
                    )}/>
                    <FormField control={projectForm.control} name="presupuesto" render={({field}) => (
                      <FormItem><FormLabel>Presupuesto (Opcional)</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>
                    )}/>
                    <Button type="submit" className="w-full">Registrar Proyecto</Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table aria-label="Tabla de Proyectos del Semillero">
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Inv. Principal</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unidad.proyectos.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No hay proyectos registrados</TableCell></TableRow>}
                {unidad.proyectos.map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.nombre}</TableCell>
                    <TableCell>{p.investigadorPrincipal}</TableCell>
                    <TableCell>{p.estado}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(deleteSemilleroProyecto, p.id)} aria-label={`Eliminar proyecto ${p.nombre}`} title="Eliminar proyecto"><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="miembros">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Gestión de Miembros</CardTitle>
              <CardDescription>Estudiantes, docentes e investigadores del semillero</CardDescription>
            </div>
            <Dialog open={memberDialogOpen} onOpenChange={setMemberDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-2"/> Añadir Miembro</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Crear Usuario / Miembro</DialogTitle></DialogHeader>
                <Form {...memberForm}>
                  <form onSubmit={memberForm.handleSubmit(onAddMember)} className="space-y-4">
                    <FormField control={memberForm.control} name="name" render={({field}) => (
                      <FormItem><FormLabel>Nombre Completo</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>
                    )}/>
                    <FormField control={memberForm.control} name="email" render={({field}) => (
                      <FormItem><FormLabel>Correo Electrónico</FormLabel><FormControl><Input type="email" {...field}/></FormControl></FormItem>
                    )}/>
                    <FormField control={memberForm.control} name="password" render={({field}) => (
                      <FormItem><FormLabel>Contraseña de Acceso</FormLabel><FormControl><Input type="password" {...field}/></FormControl></FormItem>
                    )}/>
                    <FormField control={memberForm.control} name="role" render={({field}) => (
                      <FormItem>
                        <FormLabel>Rol en el Semillero</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un rol"/></SelectTrigger></FormControl>
                          <SelectContent>{roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                        </Select>
                      </FormItem>
                    )}/>
                    <Button type="submit" className="w-full">Registrar Miembro</Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table aria-label="Tabla de Miembros del Semillero">
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Correo</TableHead>
                  <TableHead>Rol Asignado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unidad.users.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell>
                      {u.role !== "Encargado de Unidad" && (
                         <Button variant="ghost" size="icon" onClick={() => handleDelete(deleteSemilleroMember, u.id)} aria-label={`Eliminar miembro ${u.name}`} title="Eliminar miembro"><Trash2 className="h-4 w-4 text-destructive"/></Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="recursos">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recursos e Inventario</CardTitle>
              <CardDescription>Equipos, laboratorios y presupuesto asignado</CardDescription>
            </div>
            <Dialog open={resourceDialogOpen} onOpenChange={setResourceDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-2"/> Registrar Recurso</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Nuevo Recurso</DialogTitle></DialogHeader>
                <Form {...resourceForm}>
                  <form onSubmit={resourceForm.handleSubmit(onAddResource)} className="space-y-4">
                    <FormField control={resourceForm.control} name="nombre" render={({field}) => (
                      <FormItem><FormLabel>Nombre del Recurso</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>
                    )}/>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={resourceForm.control} name="tipo" render={({field}) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                            <SelectContent>
                              <SelectItem value="Equipo">Equipo Tecnológico</SelectItem>
                              <SelectItem value="Laboratorio">Espacio / Laboratorio</SelectItem>
                              <SelectItem value="Software">Licencia Software</SelectItem>
                              <SelectItem value="Presupuesto">Fondo / Presupuesto</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}/>
                      <FormField control={resourceForm.control} name="cantidad" render={({field}) => (
                        <FormItem><FormLabel>Cantidad</FormLabel><FormControl><Input type="number" {...field}/></FormControl></FormItem>
                      )}/>
                    </div>
                    <Button type="submit" className="w-full">Añadir Recurso</Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table aria-label="Tabla de Recursos e Inventario del Semillero">
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unidad.recursos.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No hay recursos registrados</TableCell></TableRow>}
                {unidad.recursos.map((r: any) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.nombre}</TableCell>
                    <TableCell>{r.tipo}</TableCell>
                    <TableCell>{r.cantidad}</TableCell>
                    <TableCell>{r.estado}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(deleteSemilleroRecurso, r.id)} aria-label={`Eliminar recurso ${r.nombre}`} title="Eliminar recurso"><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="publicaciones">
        <div className="mt-8 text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground bg-muted/5">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-20" />
          <h3 className="text-lg font-medium text-foreground">Repositorio de Publicaciones</h3>
          <p className="mt-2 max-w-sm mx-auto">
            Próximamente podrás subir artículos, ponencias y pósteres asociados a tus proyectos de investigación.
          </p>
        </div>
      </TabsContent>
    </Tabs>
  );
}
