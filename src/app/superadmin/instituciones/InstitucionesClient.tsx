"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";

import { createInstitucion, updateInstitucion } from "./actions";


export default function InstitucionesClient({ initialData }: { initialData: any[] }) {
  const [instituciones, setInstituciones] = useState(initialData);
  const [isOpen, setIsOpen] = useState(false);
  const [editingInst, setEditingInst] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      nombre: formData.get("nombre") as string,
      nit: formData.get("nit") as string,
      contacto: formData.get("contacto") as string,
      estado: "Activo",
      adminEmail: formData.get("adminEmail") as string,
      adminPassword: formData.get("adminPassword") as string
    };

    const res = await createInstitucion(data);
    setIsLoading(false);

    if (res.success) {
      toast({ title: "Institución Creada", description: "Se ha registrado la universidad exitosamente." });
      setInstituciones([res.data, ...instituciones]);
      setIsOpen(false);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const toggleEstado = async (id: string, currentEstado: string) => {
    const newEstado = currentEstado === "Activo" ? "Suspendido" : "Activo";
    const res = await updateInstitucion(id, { estado: newEstado });
    if (res.success) {
      setInstituciones(instituciones.map(inst => inst.id === id ? { ...inst, estado: newEstado } : inst));
      toast({ title: "Estado Actualizado", description: `La institución ahora está ${newEstado}` });
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingInst) return;
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      nombre: formData.get("nombre") as string,
      nit: formData.get("nit") as string,
      contacto: formData.get("contacto") as string,
      adminEmail: formData.get("adminEmail") as string,
      adminPassword: formData.get("adminPassword") as string,
    };

    const res = await updateInstitucion(editingInst.id, data);
    setIsLoading(false);

    if (res.success) {
      toast({ title: "Institución Actualizada", description: "Se han guardado los cambios." });
      setInstituciones(instituciones.map(inst => inst.id === editingInst.id ? res.data : inst));
      setEditingInst(null);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Lista de Instituciones</h2>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>+ Registrar Universidad</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nueva Universidad (Tenant)</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre de la Institución</Label>
                <Input id="nombre" name="nombre" required placeholder="Ej. Universidad Central" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nit">NIT o Documento</Label>
                <Input id="nit" name="nit" placeholder="Ej. 900.123.456-7" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contacto">Email de Contacto Institucional</Label>
                <Input id="contacto" name="contacto" type="email" placeholder="rectoria@universidad.edu.co" />
              </div>
              
              <div className="border-t pt-4 mt-4">
                 <h3 className="text-sm font-semibold mb-3">Cuenta Administrador General</h3>
                 <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="adminEmail">Email de Acceso (Usuario)</Label>
                      <Input id="adminEmail" name="adminEmail" type="email" required placeholder="admin@universidad.edu.co" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="adminPassword">Contraseña</Label>
                      <Input id="adminPassword" name="adminPassword" type="password" required placeholder="******" />
                    </div>
                 </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Guardando..." : "Crear Institución"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={!!editingInst} onOpenChange={(open) => !open && setEditingInst(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Universidad</DialogTitle>
          </DialogHeader>
          {editingInst && (
          <form onSubmit={handleUpdate} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="edit-nombre">Nombre de la Institución</Label>
              <Input id="edit-nombre" name="nombre" required defaultValue={editingInst.nombre} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-nit">NIT o Documento</Label>
              <Input id="edit-nit" name="nit" defaultValue={editingInst.nit || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-contacto">Email de Contacto Institucional</Label>
              <Input id="edit-contacto" name="contacto" type="email" defaultValue={editingInst.contacto || ""} />
            </div>
            
            <div className="border-t pt-4 mt-4">
               <h3 className="text-sm font-semibold mb-3">Cuenta Administrador General</h3>
               <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-adminEmail">Email de Acceso (Usuario)</Label>
                    <Input id="edit-adminEmail" name="adminEmail" type="email" defaultValue={editingInst.adminEmail || ""} placeholder="admin@universidad.edu.co" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-adminPassword">Nueva Contraseña (Opcional)</Label>
                    <Input id="edit-adminPassword" name="adminPassword" type="password" placeholder="Déjalo en blanco para no cambiar" />
                  </div>
               </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Guardando..." : "Actualizar Institución"}
            </Button>
          </form>
          )}
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>NIT</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {instituciones.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                No hay instituciones registradas aún.
              </TableCell>
            </TableRow>
          ) : (
            instituciones.map((inst) => (
              <TableRow key={inst.id}>
                <TableCell className="font-medium">{inst.nombre}</TableCell>
                <TableCell>{inst.nit || "N/A"}</TableCell>
                <TableCell>{inst.contacto || "N/A"}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${inst.estado === 'Activo' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {inst.estado}
                  </span>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="outline" size="sm" onClick={() => setEditingInst(inst)}>
                    Editar
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => toggleEstado(inst.id, inst.estado)}>
                    {inst.estado === "Activo" ? "Suspender" : "Activar"}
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
