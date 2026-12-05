"use client";

import { MoreHorizontal, Trash, Activity } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";

import { actualizarEstadoRecurso, eliminarRecurso } from "./actions";


export function TablaRecursos({ recursosIniciales, isEncargado }: { recursosIniciales: any[], isEncargado: boolean }) {
  const [recursos, setRecursos] = useState(recursosIniciales);
  const { toast } = useToast();

  const handleEstadoChange = async (id: string, nuevoEstado: string) => {
    // Optimistic update
    const prev = [...recursos];
    setRecursos(recursos.map(r => r.id === id ? { ...r, estado: nuevoEstado } : r));

    try {
      await actualizarEstadoRecurso(id, nuevoEstado);
      toast({ title: "Estado actualizado", description: `El recurso ahora está ${nuevoEstado}` });
    } catch (error) {
      setRecursos(prev);
      toast({ title: "Error", description: "No se pudo actualizar el estado", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este recurso?")) return;
    
    const prev = [...recursos];
    setRecursos(recursos.filter(r => r.id !== id));

    try {
      await eliminarRecurso(id);
      toast({ title: "Recurso eliminado" });
    } catch (error) {
      setRecursos(prev);
      toast({ title: "Error", description: "No se pudo eliminar el recurso", variant: "destructive" });
    }
  };

  if (recursos.length === 0) {
    return (
      <div className="text-center p-12 border-2 border-dashed rounded-lg bg-slate-50 border-slate-200">
        <p className="text-slate-500 font-medium">No hay recursos registrados en el inventario.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50">
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Cantidad</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recursos.map((recurso) => (
            <TableRow key={recurso.id} className="hover:bg-slate-50/50">
              <TableCell className="font-medium text-slate-800">
                {recurso.nombre}
                {recurso.descripcion && <p className="text-xs text-slate-400 mt-1 font-normal truncate max-w-xs">{recurso.descripcion}</p>}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-slate-50 text-slate-600 font-semibold border-slate-200">
                  {recurso.tipo}
                </Badge>
              </TableCell>
              <TableCell className="font-bold text-slate-600">{recurso.cantidad}</TableCell>
              <TableCell>
                <Badge 
                  variant="secondary" 
                  className={`font-semibold ${
                    recurso.estado === 'Disponible' ? 'bg-green-100 text-green-700' :
                    recurso.estado === 'En Uso' ? 'bg-blue-100 text-blue-700' :
                    recurso.estado === 'Dado de Baja' ? 'bg-red-100 text-red-700' :
                    'bg-amber-100 text-amber-700' // Mantenimiento
                  }`}
                >
                  {recurso.estado}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                {isEncargado && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEstadoChange(recurso.id, 'Disponible')}>
                        <Activity className="mr-2 h-4 w-4 text-green-600" /> Marcar Disponible
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEstadoChange(recurso.id, 'En Uso')}>
                        <Activity className="mr-2 h-4 w-4 text-blue-600" /> Marcar En Uso
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEstadoChange(recurso.id, 'Mantenimiento')}>
                        <Activity className="mr-2 h-4 w-4 text-amber-600" /> En Mantenimiento
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleDelete(recurso.id)} className="text-red-600">
                        <Trash className="mr-2 h-4 w-4" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
