"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

import { crearProceso } from "./actions";

export function NuevoProcesoForm({ usuariosUnidad }: { usuariosUnidad: any[] }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleCrearProceso = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const titulo = formData.get("titulo") as string;
    const prioridad = formData.get("prioridad") as string;
    const tipo = formData.get("tipo") as string;
    const responsableId = formData.get("responsableId") as string;
    const fechaLimiteStr = formData.get("fechaLimite") as string;
    
    const fechaLimite = fechaLimiteStr ? new Date(fechaLimiteStr) : undefined;

    try {
      await crearProceso({
        titulo,
        prioridad,
        tipo,
        fechaLimite,
        responsableId: responsableId || undefined
      });
      toast({ title: "Proceso creado", description: "El proceso se añadió al tablero." });
      setOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "No se pudo crear", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="shadow-md rounded-full px-6 font-semibold transition-transform hover:scale-105 active:scale-95">
          <Plus className="mr-2 h-5 w-5" />
          Nuevo Proceso
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Proceso</DialogTitle>
          <DialogDescription>
            Añade un nuevo trámite, solicitud o documento al flujo de trabajo.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCrearProceso} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="titulo">Título del Proceso</Label>
            <Input id="titulo" name="titulo" required placeholder="Ej. Solicitud de Aval" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="prioridad">Prioridad</Label>
              <Select name="prioridad" defaultValue="Media">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Alta">Alta</SelectItem>
                  <SelectItem value="Media">Media</SelectItem>
                  <SelectItem value="Baja">Baja</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select name="tipo" defaultValue="Gestión Documental">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aval Institucional">Aval Institucional</SelectItem>
                  <SelectItem value="Gestión Documental">Gestión Documental</SelectItem>
                  <SelectItem value="Certificaciones">Certificaciones</SelectItem>
                  <SelectItem value="Recursos">Recursos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsableId">Asignar Responsable</Label>
            <Select name="responsableId">
              <SelectTrigger><SelectValue placeholder="Seleccionar miembro" /></SelectTrigger>
              <SelectContent>
                {usuariosUnidad.map(u => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fechaLimite">Fecha Límite</Label>
            <Input id="fechaLimite" name="fechaLimite" type="date" />
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Crear Proceso"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
