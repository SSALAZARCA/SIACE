"use client";

import { Calendar, ArrowRight, ArrowLeft } from "lucide-react";
import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

import { actualizarEstadoProceso } from "./actions";


const columnas = [
  { id: "Pendiente", titulo: "Por Hacer", color: "border-slate-200 bg-slate-50" },
  { id: "En Revisión", titulo: "En Revisión", color: "border-blue-200 bg-blue-50" },
  { id: "Aprobado", titulo: "Aprobado / Completado", color: "border-green-200 bg-green-50" }
];

export function TableroKanban({ procesosIniciales }: { procesosIniciales: any[] }) {
  const [procesos, setProcesos] = useState(procesosIniciales);
  const { toast } = useToast();

  const moverProceso = async (id: string, direccion: "adelante" | "atras") => {
    const proceso = procesos.find(p => p.id === id);
    if (!proceso) return;

    let nuevoEstado = proceso.estado;
    if (proceso.estado === "Pendiente" && direccion === "adelante") nuevoEstado = "En Revisión";
    else if (proceso.estado === "En Revisión" && direccion === "adelante") nuevoEstado = "Aprobado";
    else if (proceso.estado === "Aprobado" && direccion === "atras") nuevoEstado = "En Revisión";
    else if (proceso.estado === "En Revisión" && direccion === "atras") nuevoEstado = "Pendiente";

    if (nuevoEstado !== proceso.estado) {
      // Actualización optimista
      setProcesos(prev => prev.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p));
      
      try {
        await actualizarEstadoProceso(id, nuevoEstado);
        toast({ title: "Estado actualizado", description: `El proceso ahora está en ${nuevoEstado}` });
      } catch (error) {
        // Revertir en caso de error
        setProcesos(procesosIniciales);
        toast({ title: "Error", description: "No se pudo actualizar el estado", variant: "destructive" });
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start mt-6">
      {columnas.map((columna) => {
        const procesosColumna = procesos.filter(p => p.estado === columna.id);
        
        return (
          <div key={columna.id} className={`flex flex-col gap-4 rounded-xl border p-4 min-h-[500px] shadow-sm ${columna.color}`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-slate-700 tracking-wide">{columna.titulo}</h3>
              <Badge variant="secondary" className="bg-white/60 font-bold text-slate-600 shadow-sm">
                {procesosColumna.length}
              </Badge>
            </div>
            
            {procesosColumna.map(proceso => (
              <Card key={proceso.id} className="group hover:shadow-lg hover:border-blue-300 transition-all duration-300 overflow-hidden border-slate-200">
                <CardHeader className="p-4 pb-2">
                  <div className="flex justify-between items-start mb-2">
                    <Badge 
                      variant="outline" 
                      className={`text-xs font-semibold ${
                        proceso.prioridad === 'Alta' ? 'border-red-200 text-red-600 bg-red-50' : 
                        proceso.prioridad === 'Media' ? 'border-amber-200 text-amber-600 bg-amber-50' : 
                        'border-green-200 text-green-600 bg-green-50'
                      }`}
                    >
                      {proceso.tipo || 'General'}
                    </Badge>
                    <div className="flex gap-1 -mt-1 -mr-1">
                       {columna.id !== "Pendiente" && (
                         <Button onClick={() => moverProceso(proceso.id, "atras")} variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-primary" aria-label={`Mover proceso ${proceso.titulo} a etapa anterior`} title="Mover a etapa anterior">
                           <ArrowLeft className="h-4 w-4" />
                         </Button>
                       )}
                       {columna.id !== "Aprobado" && (
                         <Button onClick={() => moverProceso(proceso.id, "adelante")} variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-primary" aria-label={`Mover proceso ${proceso.titulo} a siguiente etapa`} title="Mover a siguiente etapa">
                           <ArrowRight className="h-4 w-4" />
                         </Button>
                       )}
                    </div>
                  </div>
                  <CardTitle className="text-base font-bold leading-tight text-slate-800">
                    {proceso.titulo}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">Responsable</span>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6 border border-white shadow-sm ring-1 ring-slate-100">
                            <AvatarFallback className="text-[10px] bg-slate-100 text-slate-600 font-bold">
                              {proceso.responsable?.name?.substring(0,2).toUpperCase() || 'NA'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-semibold text-slate-600 truncate max-w-[80px]" title={proceso.responsable?.name}>
                            {proceso.responsable?.name || 'Sin asignar'}
                          </span>
                        </div>
                    </div>
                    {proceso.fechaLimite && (
                      <div className="flex flex-col items-end">
                          <span className="text-[10px] uppercase font-bold text-slate-400 mb-1">Vence</span>
                          <div className="flex items-center text-xs font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                            <Calendar className="mr-1 h-3 w-3" />
                            {new Date(proceso.fechaLimite).toLocaleDateString()}
                          </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        );
      })}
    </div>
  );
}
