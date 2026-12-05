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

import { crearRecurso } from "./actions";

export function NuevoRecursoForm({ isEncargado }: { isEncargado: boolean }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  if (!isEncargado) return null;

  const handleCrearRecurso = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const nombre = formData.get("nombre") as string;
    const tipo = formData.get("tipo") as string;
    const descripcion = formData.get("descripcion") as string;
    const cantidadStr = formData.get("cantidad") as string;
    const estado = formData.get("estado") as string;
    
    const cantidad = parseInt(cantidadStr, 10);

    try {
      await crearRecurso({
        nombre,
        tipo,
        descripcion,
        cantidad,
        estado
      });
      toast({ title: "Recurso añadido", description: "El recurso ha sido registrado en el inventario." });
      setOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "No se pudo añadir", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="shadow-md rounded-full px-6 font-semibold transition-transform hover:scale-105 active:scale-95 bg-indigo-600 hover:bg-indigo-700 text-white">
          <Plus className="mr-2 h-5 w-5" />
          Añadir Recurso
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Registrar Nuevo Recurso</DialogTitle>
          <DialogDescription>
            Añade un equipo, software, material o presupuesto a la unidad.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCrearRecurso} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del Recurso</Label>
            <Input id="nombre" name="nombre" required placeholder="Ej. Laptop Dell XPS 15" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select name="tipo" defaultValue="Equipo">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Laboratorio">Laboratorio</SelectItem>
                  <SelectItem value="Equipo">Equipo</SelectItem>
                  <SelectItem value="Software">Software</SelectItem>
                  <SelectItem value="Presupuesto">Presupuesto</SelectItem>
                  <SelectItem value="Materiales">Materiales</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cantidad">Cantidad</Label>
              <Input id="cantidad" name="cantidad" type="number" required min="1" defaultValue="1" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estado">Estado Inicial</Label>
            <Select name="estado" defaultValue="Disponible">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Disponible">Disponible</SelectItem>
                <SelectItem value="En Uso">En Uso</SelectItem>
                <SelectItem value="Mantenimiento">Mantenimiento</SelectItem>
                <SelectItem value="Dado de Baja">Dado de Baja</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción (Opcional)</Label>
            <Input id="descripcion" name="descripcion" placeholder="Detalles, número de serie..." />
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700">
              {loading ? "Guardando..." : "Guardar Recurso"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
