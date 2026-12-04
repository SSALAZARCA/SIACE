"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusCircle } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import {
    getEstudiantes, createEstudianteUser, getCohortes, createCohorte, getAulasByPrograma, createAulaForCohorte
} from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


const estudianteSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
  email: z.string().email("Correo inválido"),
  identificacion: z.string().min(4, "Identificación requerida"),
  cohorteId: z.string().min(1, "Debe seleccionar un corte/cohorte")
});

const cohorteSchema = z.object({
  nombre: z.string().min(2, "Nombre requerido (Ej: 2024-1)")
});

const aulaSchema = z.object({
  nombre: z.string().min(1, "Nombre de aula requerido"),
  capacidad: z.coerce.number().min(1, "Capacidad mínima 1"),
  tipo: z.string().min(1, "Seleccione un tipo"),
  cohorteId: z.string().min(1, "Debe asignar a un corte/cohorte")
});

export default function GestionAcademicaPage() {
  const { data: session } = useSession();
  const [estudiantes, setEstudiantes] = useState<any[]>([]);
  const [cohortes, setCohortes] = useState<any[]>([]);
  const [aulas, setAulas] = useState<any[]>([]);

  const formEstudiante = useForm<z.infer<typeof estudianteSchema>>({
    resolver: zodResolver(estudianteSchema),
    defaultValues: { name: "", email: "", identificacion: "", cohorteId: "" }
  });

  const formCohorte = useForm<z.infer<typeof cohorteSchema>>({
    resolver: zodResolver(cohorteSchema),
    defaultValues: { nombre: "" }
  });

  const formAula = useForm<z.infer<typeof aulaSchema>>({
    resolver: zodResolver(aulaSchema),
    defaultValues: { nombre: "", capacidad: 30, tipo: "Aula regular", cohorteId: "" }
  });

  const fetchData = async () => {
    const [e, c, a] = await Promise.all([getEstudiantes(), getCohortes(), getAulasByPrograma()]);
    setEstudiantes(e);
    setCohortes(c);
    setAulas(a);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmitEstudiante = async (values: z.infer<typeof estudianteSchema>) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("identificacion", values.identificacion);
    formData.append("cohorteId", values.cohorteId);
    
    const res = await createEstudianteUser(formData);
    if (res.success) {
      formEstudiante.reset();
      fetchData();
    } else {
      alert(res.error);
    }
  };

  const onSubmitCohorte = async (values: z.infer<typeof cohorteSchema>) => {
    const res = await createCohorte(values.nombre);
    if (res.success) {
      formCohorte.reset();
      fetchData();
    } else {
      alert(res.error);
    }
  };

  const onSubmitAula = async (values: z.infer<typeof aulaSchema>) => {
    const res = await createAulaForCohorte(values.nombre, values.capacidad, values.tipo, values.cohorteId);
    if (res.success) {
      formAula.reset();
      fetchData();
    } else {
      alert(res.error);
    }
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Gestión Académica
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8 text-muted-foreground">
        Panel exclusivo para Personal Administrativo. Administra Cortes (Cohortes), Aulas asignadas a cortes y registro de Estudiantes.
      </p>

      <Tabs defaultValue="cohortes" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cohortes">Cortes (Cohortes)</TabsTrigger>
          <TabsTrigger value="aulas">Aulas por Corte</TabsTrigger>
          <TabsTrigger value="estudiantes">Estudiantes</TabsTrigger>
        </TabsList>

        <TabsContent value="cohortes">
          <Card>
            <CardHeader>
              <CardTitle>Cortes / Cohortes</CardTitle>
              <CardDescription>Crea los periodos o grupos de estudiantes.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Nueva Corte</h3>
                    <Form {...formCohorte}>
                      <form onSubmit={formCohorte.handleSubmit(onSubmitCohorte)} className="space-y-4">
                        <FormField control={formCohorte.control} name="nombre" render={({ field }) => (
                          <FormItem><FormLabel>Nombre de la Corte</FormLabel><FormControl><Input placeholder="Ej: 2024-1, Grupo Nocturno..." {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" /> Añadir Corte</Button>
                      </form>
                    </Form>
                  </div>
                  <div>
                    <Table>
                      <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Creado</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {cohortes.map(c => (
                           <TableRow key={c.id}>
                             <TableCell>{c.nombre}</TableCell>
                             <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                           </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {cohortes.length === 0 && <p className="text-muted-foreground mt-4 text-sm">No hay cortes registrados.</p>}
                  </div>
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="aulas">
          <Card>
            <CardHeader>
              <CardTitle>Aulas Físicas por Corte</CardTitle>
              <CardDescription>Reserva aulas específicas para uso exclusivo de una corte para la gestión de horarios.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Nueva Aula</h3>
                    <Form {...formAula}>
                      <form onSubmit={formAula.handleSubmit(onSubmitAula)} className="space-y-4">
                        <FormField control={formAula.control} name="nombre" render={({ field }) => (
                          <FormItem><FormLabel>Nombre/Número</FormLabel><FormControl><Input placeholder="Ej: 101-B" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={formAula.control} name="capacidad" render={({ field }) => (
                          <FormItem><FormLabel>Capacidad</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={formAula.control} name="tipo" render={({ field }) => (
                          <FormItem><FormLabel>Tipo de Aula</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue placeholder="Seleccione..." /></SelectTrigger></FormControl>
                              <SelectContent>
                                <SelectItem value="Aula regular">Aula regular</SelectItem>
                                <SelectItem value="Laboratorio">Laboratorio</SelectItem>
                                <SelectItem value="Auditorio">Auditorio</SelectItem>
                              </SelectContent>
                            </Select>
                          <FormMessage /></FormItem>
                        )} />
                        <FormField control={formAula.control} name="cohorteId" render={({ field }) => (
                          <FormItem><FormLabel>Corte Asignada</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue placeholder="Seleccione corte..." /></SelectTrigger></FormControl>
                              <SelectContent>
                                {cohortes.map(c => <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          <FormMessage /></FormItem>
                        )} />
                        <Button type="submit" disabled={cohortes.length === 0}><PlusCircle className="mr-2 h-4 w-4" /> Asignar Aula</Button>
                      </form>
                    </Form>
                  </div>
                  <div>
                    <Table>
                      <TableHeader><TableRow><TableHead>Aula</TableHead><TableHead>Tipo</TableHead><TableHead>Capacidad</TableHead><TableHead>Corte</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {aulas.map(a => (
                           <TableRow key={a.id}>
                             <TableCell>{a.nombre}</TableCell>
                             <TableCell>{a.tipo}</TableCell>
                             <TableCell>{a.capacidad}</TableCell>
                             <TableCell>{a.cohorte?.nombre}</TableCell>
                           </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {aulas.length === 0 && <p className="text-muted-foreground mt-4 text-sm">No hay aulas registradas.</p>}
                  </div>
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="estudiantes">
          <Card>
            <CardHeader>
              <CardTitle>Registro de Estudiantes</CardTitle>
              <CardDescription>Crea los estudiantes y ubícalos en su corte.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="col-span-1 border-r pr-6">
                    <h3 className="text-lg font-medium mb-4">Matricular</h3>
                    <Form {...formEstudiante}>
                      <form onSubmit={formEstudiante.handleSubmit(onSubmitEstudiante)} className="space-y-4">
                        <FormField control={formEstudiante.control} name="name" render={({ field }) => (
                          <FormItem><FormLabel>Nombre Completo</FormLabel><FormControl><Input placeholder="Pedro Pérez" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={formEstudiante.control} name="identificacion" render={({ field }) => (
                          <FormItem><FormLabel>Identificación</FormLabel><FormControl><Input placeholder="12345678" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={formEstudiante.control} name="email" render={({ field }) => (
                          <FormItem><FormLabel>Correo (Acceso)</FormLabel><FormControl><Input type="email" placeholder="pedro@ejemplo.com" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={formEstudiante.control} name="cohorteId" render={({ field }) => (
                          <FormItem><FormLabel>Corte Asignada</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue placeholder="Seleccione corte..." /></SelectTrigger></FormControl>
                              <SelectContent>
                                {cohortes.map(c => <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          <FormMessage /></FormItem>
                        )} />
                        <Button type="submit" disabled={cohortes.length === 0} className="w-full">Matricular Estudiante</Button>
                      </form>
                    </Form>
                  </div>
                  <div className="col-span-2">
                    <Table>
                      <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Nombre</TableHead><TableHead>Corte</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {estudiantes.map(e => (
                           <TableRow key={e.id}>
                             <TableCell>{e.identificacion}</TableCell>
                             <TableCell>{e.nombre}</TableCell>
                             <TableCell>{e.cohorte?.nombre}</TableCell>
                           </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {estudiantes.length === 0 && <p className="text-muted-foreground mt-4 text-center">No hay estudiantes matriculados.</p>}
                  </div>
               </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
