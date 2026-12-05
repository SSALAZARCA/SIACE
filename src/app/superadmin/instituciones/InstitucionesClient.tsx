"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";

import { createInstitucion, updateInstitucion } from "./actions";

const TIPOLOGIAS = [
  "Universidad",
  "Institución Universitaria",
  "Institución Tecnológica",
  "Institución Técnica Profesional",
];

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
      tipologia: (formData.get("tipologia") as string) || "Universidad",
      codigoSniesIes: formData.get("codigoSniesIes") as string,
      dominioCorreo: formData.get("dominioCorreo") as string,
      codigoInvitacion: formData.get("codigoInvitacion") as string,
      contacto: formData.get("contacto") as string,
      estado: "Activo",
      adminEmail: formData.get("adminEmail") as string,
      adminPassword: formData.get("adminPassword") as string,
    };

    const res = await createInstitucion(data);
    setIsLoading(false);

    if (res.success) {
      toast({
        title: "Institución Creada",
        description: `Se registró correctamente. Código de invitación: ${res.data?.codigoInvitacion || "generado"}`,
      });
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
      setInstituciones(instituciones.map((inst) => (inst.id === id ? { ...inst, estado: newEstado } : inst)));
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
      tipologia: (formData.get("tipologia") as string) || "Universidad",
      codigoSniesIes: formData.get("codigoSniesIes") as string,
      dominioCorreo: formData.get("dominioCorreo") as string,
      codigoInvitacion: formData.get("codigoInvitacion") as string,
      contacto: formData.get("contacto") as string,
      adminEmail: formData.get("adminEmail") as string,
      adminPassword: formData.get("adminPassword") as string,
    };

    const res = await updateInstitucion(editingInst.id, data);
    setIsLoading(false);

    if (res.success) {
      toast({ title: "Institución Actualizada", description: "Se han guardado los cambios." });
      setInstituciones(instituciones.map((inst) => (inst.id === editingInst.id ? res.data : inst)));
      setEditingInst(null);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  return (
    <div className="bg-card p-6 rounded-xl border shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Lista de Instituciones (IES / IU)</h2>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>+ Registrar Institución</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nueva Institución de Educación Superior (Tenant)</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre de la Institución</Label>
                <Input id="nombre" name="nombre" required placeholder="Ej. Universidad Central / IU del Sur" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="tipologia">Tipología</Label>
                  <select
                    id="tipologia"
                    name="tipologia"
                    defaultValue="Universidad"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {TIPOLOGIAS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="codigoSniesIes">Código SNIES IES</Label>
                  <Input id="codigoSniesIes" name="codigoSniesIes" placeholder="Ej. 1101" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="nit">NIT o Documento</Label>
                  <Input id="nit" name="nit" placeholder="Ej. 900.123.456-7" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dominioCorreo">Dominio Institucional</Label>
                  <Input id="dominioCorreo" name="dominioCorreo" placeholder="Ej. unorte.edu.co" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="codigoInvitacion">Código Invitación (Opcional)</Label>
                  <Input id="codigoInvitacion" name="codigoInvitacion" placeholder="Auto-generado si vacío" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contacto">Email de Contacto</Label>
                  <Input id="contacto" name="contacto" type="email" placeholder="rectoria@ies.edu.co" />
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="text-sm font-semibold mb-3">Cuenta Administrador General</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="adminEmail">Email de Acceso (Usuario)</Label>
                    <Input id="adminEmail" name="adminEmail" type="email" required placeholder="admin@ies.edu.co" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adminPassword">Contraseña (mín. 8 caracteres)</Label>
                    <Input id="adminPassword" name="adminPassword" type="password" required minLength={8} placeholder="********" />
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
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Institución</DialogTitle>
          </DialogHeader>
          {editingInst && (
            <form onSubmit={handleUpdate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-nombre">Nombre de la Institución</Label>
                <Input id="edit-nombre" name="nombre" required defaultValue={editingInst.nombre} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="edit-tipologia">Tipología</Label>
                  <select
                    id="edit-tipologia"
                    name="tipologia"
                    defaultValue={editingInst.tipologia || "Universidad"}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {TIPOLOGIAS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-codigoSniesIes">Código SNIES IES</Label>
                  <Input id="edit-codigoSniesIes" name="codigoSniesIes" defaultValue={editingInst.codigoSniesIes || ""} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="edit-nit">NIT o Documento</Label>
                  <Input id="edit-nit" name="nit" defaultValue={editingInst.nit || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-dominioCorreo">Dominio Institucional</Label>
                  <Input id="edit-dominioCorreo" name="dominioCorreo" defaultValue={editingInst.dominioCorreo || ""} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="edit-codigoInvitacion">Código Invitación</Label>
                  <Input id="edit-codigoInvitacion" name="codigoInvitacion" defaultValue={editingInst.codigoInvitacion || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contacto">Email de Contacto</Label>
                  <Input id="edit-contacto" name="contacto" type="email" defaultValue={editingInst.contacto || ""} />
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="text-sm font-semibold mb-3">Cuenta Administrador General</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-adminEmail">Email de Acceso (Usuario)</Label>
                    <Input id="edit-adminEmail" name="adminEmail" type="email" defaultValue={editingInst.adminEmail || ""} placeholder="admin@ies.edu.co" />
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
            <TableHead>Institución</TableHead>
            <TableHead>Tipología</TableHead>
            <TableHead>Dominio / Invitación</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {instituciones.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                No hay instituciones registradas.
              </TableCell>
            </TableRow>
          ) : (
            instituciones.map((inst) => (
              <TableRow key={inst.id}>
                <TableCell className="font-medium">
                  <div>{inst.nombre}</div>
                  <div className="text-xs text-muted-foreground">
                    NIT: {inst.nit || "N/A"} {inst.codigoSniesIes ? `· SNIES: ${inst.codigoSniesIes}` : ""}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{inst.tipologia || "Universidad"}</Badge>
                </TableCell>
                <TableCell className="text-xs">
                  <div>{inst.dominioCorreo ? `@${inst.dominioCorreo}` : "Sin dominio"}</div>
                  {inst.codigoInvitacion && (
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{inst.codigoInvitacion}</code>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={inst.estado === "Activo" ? "default" : "destructive"}>
                    {inst.estado || "Activo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="outline" size="sm" onClick={() => setEditingInst(inst)}>
                    Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleEstado(inst.id, inst.estado || "Activo")}
                  >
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
