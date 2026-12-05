"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";

import { getHallazgos } from "@/app/actions/calidad";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";


interface HallazgoDisplay {
  id: string;
  descripcion: string;
  origen: string;
  fechaHallazgo: Date;
  estadoImplementacion: string;
}

const AuditoriasEvaluacionesPage = () => {
  const [hallazgos, setHallazgos] = useState<HallazgoDisplay[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const data = await getHallazgos();
      setHallazgos(
        data.map((h: any) => ({
          id: h.id,
          descripcion: h.descripcion || h.titulo,
          origen: h.funcionSustantiva || (h.ciclo?.nombre ?? "Sin origen"),
          fechaHallazgo: new Date(h.createdAt),
          estadoImplementacion: h.tipo || "Pendiente",
        }))
      );
    } catch (error) {
      console.error("Error cargando hallazgos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getBadgeVariant = (tipo: string): "default" | "secondary" | "outline" | "destructive" => {
    switch (tipo) {
      case "Fortaleza":
        return "default";
      case "Oportunidad":
        return "secondary";
      case "Amenaza":
        return "destructive";
      case "Debilidad":
        return "outline";
      default:
        return "outline";
    }
  };

  if (loading) {
    return <div className="container pt-20"><p>Cargando hallazgos...</p></div>;
  }

  return (
    <div className="container pt-20">
      <div className="mb-6">
        <Link href="/gestion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Gestión Institucional
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Auditorías y Evaluaciones Internas (Gestión)</CardTitle>
          <CardDescription>
            Listado de hallazgos, recomendaciones y estado de implementación de las acciones derivadas de auditorías y evaluaciones internas enfocadas en la gestión.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hallazgo/Recomendación</TableHead>
                <TableHead>Origen / Función Sustantiva</TableHead>
                <TableHead>Fecha Registro</TableHead>
                <TableHead>Tipo de Hallazgo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hallazgos.map((hallazgo) => (
                <TableRow key={hallazgo.id}>
                  <TableCell className="font-medium">{hallazgo.descripcion}</TableCell>
                  <TableCell>{hallazgo.origen}</TableCell>
                  <TableCell>{format(hallazgo.fechaHallazgo, "PPP", { locale: es })}</TableCell>
                  <TableCell>
                    <Badge variant={getBadgeVariant(hallazgo.estadoImplementacion)}>
                      {hallazgo.estadoImplementacion}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {hallazgos.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No hay hallazgos de auditorías o evaluaciones de gestión registrados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
           <p className="text-xs text-muted-foreground mt-4">
            Nota: La gestión detallada de los planes de mejora derivados de estos hallazgos se realiza en el <Link href="/planes-mejoramiento?funcionSustantiva=Gestión%20Institucional" className="text-primary hover:underline">Módulo de Planes de Mejoramiento</Link> (filtrado por Gestión Institucional).
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuditoriasEvaluacionesPage;
