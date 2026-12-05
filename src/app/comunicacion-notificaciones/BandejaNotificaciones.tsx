"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Mail, MailOpen } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";

import { marcarNotificacionLeida } from "./actions";

export function BandejaNotificaciones({ notificacionesIniciales }: { notificacionesIniciales: any[] }) {
  const [notificaciones, setNotificaciones] = useState(notificacionesIniciales);
  const [selectedNotificacion, setSelectedNotificacion] = useState<any | null>(null);
  const { toast } = useToast();

  const handleMarcarLeida = async (id: string) => {
    // Optimistic UI update
    setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, leida: true } : n));
    if (selectedNotificacion?.id === id) {
        setSelectedNotificacion((prev: any) => prev ? { ...prev, leida: true } : null);
    }
    
    try {
      await marcarNotificacionLeida(id);
    } catch (error) {
      toast({ title: "Error", description: "No se pudo marcar como leída.", variant: "destructive" });
    }
  };

  const handleVerDetalle = (notificacion: any) => {
    setSelectedNotificacion(notificacion);
    if (!notificacion.leida) {
        handleMarcarLeida(notificacion.id);
    }
  };

  return (
    <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Lista de Notificaciones */}
      <div className="lg:col-span-2">
        <h2 className="text-xl font-semibold mb-4">Bandeja de Entrada</h2>
        <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Asunto</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notificaciones.length > 0 ? (
                notificaciones.map((notificacion) => (
                  <TableRow key={notificacion.id} className={!notificacion.leida ? "bg-slate-50 font-semibold" : ""}>
                    <TableCell className="text-center">
                       {notificacion.leida ? <MailOpen className="h-4 w-4 text-slate-400" /> : <Mail className="h-4 w-4 text-indigo-600" />}
                    </TableCell>
                    <TableCell className="font-medium text-slate-800">{notificacion.asunto}</TableCell>
                    <TableCell className="text-slate-600 text-sm">{format(new Date(notificacion.fecha), "Pp", { locale: es })}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => handleVerDetalle(notificacion)}>
                        Ver Mensaje
                      </Button>
                      {!notificacion.leida && (
                         <Button variant="ghost" size="sm" className="ml-2 text-indigo-600" onClick={() => handleMarcarLeida(notificacion.id)}>
                            Marcar Leída
                         </Button>
                       )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center p-8 text-slate-500">
                    No tienes notificaciones nuevas.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Detalle de Notificación Seleccionada */}
      <div className="lg:col-span-1">
        <h2 className="text-xl font-semibold mb-4">Detalle del Mensaje</h2>
        {selectedNotificacion ? (
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="bg-slate-50 border-b border-slate-100">
                <CardTitle className="text-lg">{selectedNotificacion.asunto}</CardTitle>
                <CardDescription>
                    Recibido: {format(new Date(selectedNotificacion.fecha), "PPPPp", { locale: es })}
                </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
                <p className="text-slate-700 whitespace-pre-wrap">{selectedNotificacion.mensaje}</p>
            </CardContent>
            <CardFooter>
                {selectedNotificacion.urlDestino && (
                    <Link href={selectedNotificacion.urlDestino} passHref className="w-full">
                      <Button className="w-full bg-indigo-600 hover:bg-indigo-700">Ir al Enlace</Button>
                    </Link>
                )}
            </CardFooter>
          </Card>
        ) : (
          <div className="flex items-center justify-center h-40 border-2 border-dashed rounded-lg bg-slate-50 p-6">
              <p className="text-slate-500 font-medium">Selecciona una notificación para ver el detalle.</p>
          </div>
        )}
      </div>
    </div>
  );
}
