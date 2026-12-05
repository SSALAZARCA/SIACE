"use client";

import { Check, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

import { createPlan, deletePlan } from "./actions";

export default function PlanesClient({ initialData }: { initialData: any[] }) {
  const [planes, setPlanes] = useState(initialData);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [features, setFeatures] = useState<string[]>([]);
  const [currentFeature, setCurrentFeature] = useState("");
  const { toast } = useToast();

  const addFeature = () => {
    if (currentFeature.trim()) {
      setFeatures([...features, currentFeature.trim()]);
      setCurrentFeature("");
    }
  };

  const removeFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const maxUsers = formData.get("maxUsuarios") as string;

    const data = {
      nombre: formData.get("nombre") as string,
      descripcion: formData.get("descripcion") as string,
      precio: parseFloat(formData.get("precio") as string),
      maxUsuarios: maxUsers ? parseInt(maxUsers) : undefined,
      caracteristicas: features
    };

    const res = await createPlan(data);
    setIsLoading(false);

    if (res.success) {
      toast({ title: "Plan Creado", description: "Se ha registrado el plan exitosamente." });
      setPlanes([...planes, res.data].sort((a, b) => a.precio - b.precio));
      setIsOpen(false);
      setFeatures([]);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de eliminar este plan?")) {
      const res = await deletePlan(id);
      if (res.success) {
        setPlanes(planes.filter(p => p.id !== id));
        toast({ title: "Plan Eliminado" });
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>+ Crear Nuevo Plan</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Configurar Plan de Suscripción</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre del Plan</Label>
                <Input id="nombre" name="nombre" required placeholder="Ej. Básico, Institucional" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción corta</Label>
                <Input id="descripcion" name="descripcion" placeholder="Ideal para institutos pequeños" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="precio">Precio Mensual ($)</Label>
                  <Input id="precio" name="precio" type="number" required placeholder="99.99" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxUsuarios">Límite de Usuarios</Label>
                  <Input id="maxUsuarios" name="maxUsuarios" type="number" placeholder="Ej. 100 (vacío = sin límite)" />
                </div>
              </div>
              
              <div className="space-y-2 border-t pt-4">
                <Label>Características Incluidas</Label>
                <div className="flex space-x-2">
                  <Input 
                    value={currentFeature} 
                    onChange={e => setCurrentFeature(e.target.value)} 
                    placeholder="Ej. Evaluación Docente ilimitada" 
                    onKeyPress={(e) => { if(e.key === 'Enter') { e.preventDefault(); addFeature(); } }}
                  />
                  <Button type="button" onClick={addFeature} variant="secondary">Add</Button>
                </div>
                <ul className="mt-2 space-y-1">
                  {features.map((f, i) => (
                    <li key={i} className="flex justify-between items-center text-sm bg-slate-50 p-2 rounded">
                      <span className="flex items-center"><Check className="h-4 w-4 text-emerald-500 mr-2" /> {f}</span>
                      <button type="button" onClick={() => removeFeature(i)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <Button type="submit" className="w-full mt-4" disabled={isLoading}>
                {isLoading ? "Guardando..." : "Crear Plan"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {planes.length === 0 ? (
        <div className="text-center bg-white p-10 rounded-xl border">
          <p className="text-muted-foreground">No hay planes creados aún.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {planes.map((plan) => (
            <Card key={plan.id} className="flex flex-col">
              <CardHeader>
                <CardTitle>{plan.nombre}</CardTitle>
                <CardDescription>{plan.descripcion}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="text-3xl font-bold mb-4">${plan.precio} <span className="text-sm font-normal text-muted-foreground">/mes</span></div>
                <p className="text-sm font-medium mb-2 text-slate-700">Límite: {plan.maxUsuarios ? `${plan.maxUsuarios} usuarios` : 'Ilimitado'}</p>
                <ul className="space-y-2 mt-4">
                  {(plan.caracteristicas as string[] || []).map((feature: string, i: number) => (
                    <li key={i} className="flex items-start text-sm">
                      <Check className="h-4 w-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="destructive" className="w-full" onClick={() => handleDelete(plan.id)}>Eliminar Plan</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
