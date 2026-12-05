"use client";

import { UserPlus, Users, Lock } from "lucide-react";
import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

import { crearUsuarioUnidad } from "./actions";


export function GestionUsuarios({ usuariosActuales, isEncargado }: { usuariosActuales: any[], isEncargado: boolean }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleCrearUsuario = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const nombre = formData.get("nombre") as string;
    const email = formData.get("email") as string;
    const rol = formData.get("rol") as string;

    try {
      await crearUsuarioUnidad({ nombre, email, rol });
      toast({ title: "Usuario creado", description: "El usuario ha sido añadido a la unidad exitosamente." });
      (e.target as HTMLFormElement).reset();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "No se pudo crear el usuario", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-12">
      <Card className="lg:col-span-1 shadow-sm border-slate-200">
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-600" />
            <CardTitle>Añadir Miembro</CardTitle>
          </div>
          <CardDescription>Crea un nuevo usuario vinculado a tu unidad.</CardDescription>
        </CardHeader>
        <CardContent>
          {!isEncargado ? (
            <div className="flex flex-col items-center justify-center p-6 text-center border-2 border-dashed rounded-lg bg-slate-50 border-slate-200">
              <Lock className="h-8 w-8 text-slate-400 mb-2" />
              <p className="text-sm text-slate-600 font-medium">Solo el administrador o encargado de la unidad puede añadir nuevos miembros.</p>
            </div>
          ) : (
            <form onSubmit={handleCrearUsuario} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre Completo</Label>
                <Input id="nombre" name="nombre" required placeholder="Ej. Juan Pérez" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input id="email" name="email" type="email" required placeholder="juan@universidad.edu.co" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rol">Rol en la Unidad</Label>
                <Select name="rol" required defaultValue="Investigador">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Investigador Principal">Investigador Principal</SelectItem>
                    <SelectItem value="Co-investigador">Co-investigador</SelectItem>
                    <SelectItem value="Estudiante Semillero">Estudiante Semillero</SelectItem>
                    <SelectItem value="Asistente Administrativo">Asistente Administrativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creando..." : "Crear Usuario"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 shadow-sm border-slate-200">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <CardTitle>Miembros Actuales de la Unidad</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {usuariosActuales.length === 0 ? (
            <p className="text-slate-500 text-center py-4">No hay miembros registrados en esta unidad.</p>
          ) : (
            <div className="space-y-4">
              {usuariosActuales.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-blue-100 text-blue-700 font-bold text-xs">
                        {user.name?.substring(0, 2).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm text-slate-800">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600">
                    {user.role}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
