"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2, Plus, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { getPAPMI, createPAPMI, updatePAPMI, deletePAPMI } from "@/app/actions/papmi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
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

const tiposMeta = ["Cualitativa", "Cuantitativa"] as const;
const periodicidades = ["Mensual", "Trimestral", "Semestral", "Anual"] as const;
const estadosPAPMI = ["Pendiente", "EnCurso", "Completado", "Cancelado"] as const;

const formSchema = z.object({
  cicloId: z.string().min(1, { message: "Selecciona un ciclo de evaluación." }),
  meta: z.string().min(3, { message: "La meta debe tener al menos 3 caracteres." }),
  tipoMeta: z.enum(tiposMeta, { required_error: "Selecciona el tipo de meta." }),
  accion: z.string().min(3, { message: "La acción debe tener al menos 3 caracteres." }),
  responsable: z.string().min(2, { message: "El responsable es requerido." }),
  hallazgoId: z.string().optional(),
  fuenteRecursos: z.string().optional(),
  cronograma: z.string().optional(),
  indicadorSeguimiento: z.string().optional(),
  periodicidad: z.string().optional(),
  estado: z.enum(estadosPAPMI),
});

type PAPMIForm = z.infer<typeof formSchema>;

const PAPMIPage = () => {
  const [papsi, setPapsi] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PAPMIForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cicloId: "",
      meta: "",
      tipoMeta: undefined,
      accion: "",
      responsable: "",
      hallazgoId: "",
      fuenteRecursos: "",
      cronograma: "",
      indicadorSeguimiento: "",
      periodicidad: undefined,
      estado: "Pendiente",
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const data = await getPAPMI();
    setPapsi(data);
  }

  function onSubmit(values: PAPMIForm) {
    if (editingId) {
      updatePAPMI(editingId, values).then(() => {
        loadData();
        setEditingId(null);
        form.reset();
        setIsDialogOpen(false);
      });
    } else {
      createPAPMI(values).then(() => {
        loadData();
        form.reset();
        setIsDialogOpen(false);
      });
    }
  }

  function handleEdit(item: any) {
    setEditingId(item.id);
    form.reset({
      cicloId: item.cicloId || "",
      meta: item.meta || "",
      tipoMeta: item.tipoMeta || undefined,
      accion: item.accion || "",
      responsable: item.responsable || "",
      hallazgoId: item.hallazgoId || "",
      fuenteRecursos: item.fuenteRecursos || "",
      cronograma: item.cronograma || "",
      indicadorSeguimiento: item.indicadorSeguimiento || "",
      periodicidad: item.periodicidad || undefined,
      estado: item.estado || "Pendiente",
    });
    setIsDialogOpen(true);
  }

  function handleDelete(id: string) {
    deletePAPMI(id).then(() => loadData());
  }

  function openNewDialog() {
    setEditingId(null);
    form.reset();
    setIsDialogOpen(true);
  }

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        PAPMI — Plan de Acción para el Mejoramiento Institucional
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Decreto 1295/2024 Art. 23. Registra y da seguimiento a las acciones de mejora institucional.
      </p>

      {/* Resumen */}
      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total PAPMI</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{papsi.length}</div>
            <p className="text-xs text-muted-foreground">Acciones registradas.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {papsi.filter((p) => p.estado === "Pendiente").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Curso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {papsi.filter((p) => p.estado === "EnCurso").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {papsi.filter((p) => p.estado === "Completado").length}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end mb-4">
        <Button onClick={openNewDialog}>
          <Plus className="mr-2 h-4 w-4" /> Nuevo PAPMI
        </Button>
      </div>

      {/* Tabla */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Meta</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Acción</TableHead>
            <TableHead>Responsable</TableHead>
            <TableHead>Periodicidad</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {papsi.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="max-w-[200px] truncate">{item.meta}</TableCell>
              <TableCell>{item.tipoMeta}</TableCell>
              <TableCell className="max-w-[200px] truncate">{item.accion}</TableCell>
              <TableCell>{item.responsable}</TableCell>
              <TableCell>{item.periodicidad || "-"}</TableCell>
              <TableCell>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                    item.estado === "Completado"
                      ? "bg-green-100 text-green-800"
                      : item.estado === "EnCurso"
                      ? "bg-blue-100 text-blue-800"
                      : item.estado === "Cancelado"
                      ? "bg-red-100 text-red-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {item.estado}
                </span>
              </TableCell>
              <TableCell className="space-x-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                  <FileEdit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {papsi.length === 0 && (
        <p className="text-center text-muted-foreground mt-4">No hay acciones PAPMI registradas.</p>
      )}

      {/* Dialog CRUD */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar PAPMI" : "Nuevo PAPMI"}</DialogTitle>
            <DialogDescription>
              {editingId
                ? "Modifica los datos de la acción de mejora."
                : "Registra una nueva acción del Plan de Acción para el Mejoramiento Institucional."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="cicloId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ciclo de Evaluación *</FormLabel>
                      <FormControl>
                        <Input placeholder="ID del ciclo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tipoMeta"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Meta *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          {tiposMeta.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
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
                name="meta"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meta *</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe la meta del PAPMI..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="accion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Acción *</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe la acción a realizar..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="responsable"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsable *</FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre del responsable" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="estado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Estado" />
                        </SelectTrigger>
                        <SelectContent>
                          {estadosPAPMI.map((e) => (
                            <SelectItem key={e} value={e}>
                              {e}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fuenteRecursos"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fuente de Recursos</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Presupuesto propio, FONDO..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="periodicidad"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Periodicidad</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona periodicidad" />
                        </SelectTrigger>
                        <SelectContent>
                          {periodicidades.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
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
                name="indicadorSeguimiento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Indicador de Seguimiento</FormLabel>
                    <FormControl>
                      <Input placeholder="Indicador para medir el avance" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => setEditingId(null)}>
                    Cancelar
                  </Button>
                </DialogClose>
                <Button type="submit">{editingId ? "Guardar Cambios" : "Crear PAPMI"}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PAPMIPage;
