"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";

import { createGlobalUser, deleteGlobalUser } from "./actions";


export default function UsuariosClient({ initialData }: { initialData: any[] }) {
  const [usuarios, setUsuarios] = useState(initialData);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tempCreds, setTempCreds] = useState<{ email: string; password: string } | null>(null);
  const { toast } = useToast();

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      role: formData.get("role") as string,
      password: formData.get("password") as string,
    };

    const res = await createGlobalUser(data);
    setIsLoading(false);

    if (res.success) {
      toast({ title: "Usuario Creado", description: "Se ha registrado el usuario global." });
      setUsuarios([...usuarios, res.data]);
      if (res.temporaryPassword) {
        setTempCreds({ email: data.email, password: res.temporaryPassword });
      }
      setIsOpen(false);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string, email: string) => {
    if (confirm(`¿Estás seguro de eliminar el usuario ${email}?`)) {
      const res = await deleteGlobalUser(id);
      if (res.success) {
        setUsuarios(usuarios.filter((u) => u.id !== id));
        toast({ title: "Usuario Eliminado" });
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    }
  };

  return (
    <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
      {tempCreds && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div>
            <p className="font-semibold">Contraseña temporal generada (se muestra una sola vez):</p>
            <p className="text-muted-foreground mt-1">
              Usuario: <strong>{tempCreds.email}</strong> · Clave:{" "}
              <code className="px-2 py-0.5 rounded bg-background border font-mono">{tempCreds.password}</code>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setTempCreds(null)}>
            Entendido
          </Button>
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Lista de Cuentas Globales</h2>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>+ Nuevo Usuario Global</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Añadir Personal de Plataforma</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre Completo</Label>
                <Input id="name" name="name" required placeholder="Ej. Juan Pérez" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input id="email" name="email" type="email" required placeholder="juan@siace.edu.co" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña (Opcional)</Label>
                <Input id="password" name="password" type="password" placeholder="Dejar vacío para generar contraseña aleatoria segura" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <select id="role" name="role" required className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option value="SuperAdmin">Socio / Dueño (SuperAdmin)</option>
                    <option value="SoporteTecnico">Soporte Técnico</option>
                    <option value="Administrador General">Administrador General Global</option>
                </select>
              </div>
              
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Guardando..." : "Registrar Usuario"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Rol Asignado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usuarios.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                No hay usuarios globales.
              </TableCell>
            </TableRow>
          ) : (
            usuarios.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name || 'Sin nombre'}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.role === 'SuperAdmin' ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-800'}`}>
                    {user.role}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                    <Button variant="outline" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(user.id, user.email || '')}>
                        Eliminar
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
