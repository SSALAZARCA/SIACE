"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";

import { createSuscripcion, updateSuscripcionStatus } from "./actions";


export default function SuscripcionesClient({ initialData, instituciones, planes }: { initialData: any[], instituciones: any[], planes: any[] }) {
  const [suscripciones, setSuscripciones] = useState(initialData);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      institucionId: formData.get("institucionId") as string,
      planId: formData.get("planId") as string,
      fechaInicio: new Date(),
    };

    const res = await createSuscripcion(data);
    setIsLoading(false);

    if (res.success) {
      toast({ title: "Suscripción Asignada", description: "Se ha asignado el plan exitosamente." });
      // Reload page to get relationships or manually construct
      window.location.reload(); 
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const toggleEstado = async (id: string, currentEstado: string) => {
    const newEstado = currentEstado === "Activo" ? "Vencido" : "Activo";
    const res = await updateSuscripcionStatus(id, newEstado);
    if (res.success) {
      setSuscripciones(suscripciones.map(s => s.id === id ? { ...s, estado: newEstado } : s));
      toast({ title: "Estado Actualizado" });
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Lista de Suscripciones</h2>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>+ Asignar Plan a Universidad</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nueva Suscripción</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="institucionId">Universidad (Cliente)</Label>
                <select id="institucionId" name="institucionId" required className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option value="">Selecciona una institución...</option>
                    {instituciones.map(inst => (
                        <option key={inst.id} value={inst.id}>{inst.nombre}</option>
                    ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="planId">Plan a Asignar</Label>
                <select id="planId" name="planId" required className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option value="">Selecciona un plan...</option>
                    {planes.map(plan => (
                        <option key={plan.id} value={plan.id}>{plan.nombre} (${plan.precio}/mes)</option>
                    ))}
                </select>
              </div>
              
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Guardando..." : "Asignar Suscripción"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Universidad</TableHead>
            <TableHead>Plan Actual</TableHead>
            <TableHead>Fecha Inicio</TableHead>
            <TableHead>Estado Pago</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suscripciones.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                No hay suscripciones registradas aún.
              </TableCell>
            </TableRow>
          ) : (
            suscripciones.map((susc) => (
              <TableRow key={susc.id}>
                <TableCell className="font-medium">{susc.institucion?.nombre}</TableCell>
                <TableCell>{susc.plan?.nombre} <span className="text-xs text-muted-foreground">(${susc.plan?.precio})</span></TableCell>
                <TableCell>{new Date(susc.fechaInicio).toLocaleDateString()}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${susc.estado === 'Activo' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {susc.estado}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => toggleEstado(susc.id, susc.estado)}>
                    {susc.estado === "Activo" ? "Marcar Vencido" : "Reactivar Pago"}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
