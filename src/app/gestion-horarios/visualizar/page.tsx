"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

import {
  getProgramasEducativos,
  getDocentesParaHorarios,
  getAulas,
  getHorarios,
} from "@/app/actions/horarios";

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

interface HorarioSlot {
  id: string;
  asignaturaId: string;
  asignaturaCodigo: string;
  asignaturaNombre: string;
  programaNombre: string;
  grupo: string;
  dia: string;
  horaInicio: string;
  horaFin: string;
  aulaId: string;
  aulaNombre?: string;
  docenteAsignadoId: string | null;
  docenteAsignadoNombre?: string | null;
}

const VisualizarHorariosPage = () => {
  const [clientReady, setClientReady] = useState(false);
  const [horarioData, setHorarioData] = useState<HorarioSlot[]>([]);
  const [filtroPrograma, setFiltroPrograma] = useState<string>("--PLACEHOLDER--");
  const [filtroDocente, setFiltroDocente] = useState<string>("--PLACEHOLDER--");
  const [filtroAula, setFiltroAula] = useState<string>("--PLACEHOLDER--");
  const [filtroPeriodo, setFiltroPeriodo] = useState<string>("");
  const [filtroDia, setFiltroDia] = useState<string>("--PLACEHOLDER--");

  const [loading, setLoading] = useState(true);
  const [programas, setProgramas] = useState<{id: string; nombre: string}[]>([]);
  const [docentes, setDocentes] = useState<{id: string; nombre: string}[]>([]);
  const [aulas, setAulas] = useState<{id: string; nombre: string; tipo: string}[]>([]);
  const [asignaciones, setAsignaciones] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setClientReady(true);
  }, []);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      const [progRes, docRes, aulaRes, horRes] = await Promise.all([
        getProgramasEducativos(),
        getDocentesParaHorarios(),
        getAulas(),
        getHorarios(),
      ]);

      if (progRes.success && progRes.data) setProgramas(progRes.data as any);
      if (docRes.success && docRes.data) setDocentes(docRes.data as any);
      if (aulaRes.success && aulaRes.data) setAulas(aulaRes.data as any);
      if (horRes.success && horRes.data) {
        const now = (horRes.data as any[]).map(h => ({
          id: h.id,
          asignaturaId: h.asignaturaId,
          asignaturaCodigo: h.asignatura?.codigo || "",
          asignaturaNombre: h.asignatura?.nombre || "Desconocida",
          programaNombre: h.programaId ? programas.find(p => p.id === h.programaId)?.nombre || "N/A" : "N/A",
          grupo: h.grupo,
          dia: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
          aulaId: h.aulaId || "",
          aulaNombre: h.asignacion?.docenteId ? undefined : undefined,
          docenteAsignadoId: h.asignacion?.docenteId || null,
          docenteAsignadoNombre: h.asignacion?.docenteId ? docentes.find(d => d.id === h.asignacion?.docenteId)?.nombre || null : null,
        }));
        setHorarioData(now);
      }
    } catch (err) {
      console.error("Error cargando datos:", err);
      toast({ title: "Error cargando datos", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [programas, docentes, toast]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const horarioFiltrado = useMemo(() => {
    if (!clientReady) return [];
    return horarioData.filter(slot => {
      const programaMatch = filtroPrograma === "--PLACEHOLDER--" || !filtroPrograma || slot.programaNombre === programas.find(p => p.id === filtroPrograma)?.nombre;
      const docenteMatch = filtroDocente === "--PLACEHOLDER--" || !filtroDocente || slot.docenteAsignadoId === filtroDocente;
      const aulaMatch = filtroAula === "--PLACEHOLDER--" || !filtroAula || slot.aulaId === filtroAula;
      const diaMatch = filtroDia === "--PLACEHOLDER--" || !filtroDia || slot.dia === filtroDia;
      return programaMatch && docenteMatch && aulaMatch && diaMatch;
    });
  }, [horarioData, filtroPrograma, filtroDocente, filtroAula, filtroDia, clientReady, programas]);

  const horarioPorDia = useMemo(() => {
    if (!clientReady) return {};
    const agrupado: Record<string, HorarioSlot[]> = {};
    diasSemana.forEach(dia => agrupado[dia] = []);
    horarioFiltrado.forEach(slot => {
      if (agrupado[slot.dia]) {
        agrupado[slot.dia].push(slot);
      }
    });
    for (const dia in agrupado) {
      agrupado[dia].sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
    }
    return agrupado;
  }, [horarioFiltrado, clientReady]);

  if (!clientReady) {
    return <div className="container pt-20"><p>Cargando visualización de horarios...</p></div>;
  }

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Visualización de Horarios
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Consulta los horarios generados desde la base de datos. Utiliza los filtros para refinar tu búsqueda.
      </p>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Filtros de Visualización</CardTitle>
            <Button variant="outline" size="sm" onClick={cargarDatos} disabled={loading}>
              <Loader2 className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refrescar
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="filtro-programa">Programa Académico</Label>
            <Select value={filtroPrograma} onValueChange={setFiltroPrograma}>
              <SelectTrigger id="filtro-programa"><SelectValue placeholder="Todos los Programas" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="--PLACEHOLDER--">Todos los Programas</SelectItem>
                {programas.map(p => <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="filtro-docente">Docente</Label>
            <Select value={filtroDocente} onValueChange={setFiltroDocente}>
              <SelectTrigger id="filtro-docente"><SelectValue placeholder="Todos los Docentes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="--PLACEHOLDER--">Todos los Docentes</SelectItem>
                {docentes.map(d => <SelectItem key={d.id} value={d.id}>{d.nombre}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="filtro-aula">Aula/Espacio</Label>
            <Select value={filtroAula} onValueChange={setFiltroAula}>
              <SelectTrigger id="filtro-aula"><SelectValue placeholder="Todas las Aulas" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="--PLACEHOLDER--">Todas las Aulas</SelectItem>
                {aulas.map(a => <SelectItem key={a.id} value={a.id}>{a.nombre} ({a.tipo})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="filtro-dia">Día de la Semana</Label>
            <Select value={filtroDia} onValueChange={setFiltroDia}>
              <SelectTrigger id="filtro-dia"><SelectValue placeholder="Todos los Días" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="--PLACEHOLDER--">Todos los Días</SelectItem>
                {diasSemana.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-8">
        {diasSemana.map(dia => {
          const slotsDelDia = horarioPorDia[dia];
          if (slotsDelDia && slotsDelDia.length > 0) {
            return (
              <Card key={dia}>
                <CardHeader>
                  <CardTitle>{dia} ({slotsDelDia.length} clases)</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Hora</TableHead>
                        <TableHead>Asignatura</TableHead>
                        <TableHead>Grupo</TableHead>
                        <TableHead>Programa</TableHead>
                        <TableHead>Docente</TableHead>
                        <TableHead>Aula</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {slotsDelDia.map(slot => (
                        <TableRow key={slot.id}>
                          <TableCell>{slot.horaInicio} - {slot.horaFin}</TableCell>
                          <TableCell>{slot.asignaturaNombre} ({slot.asignaturaCodigo})</TableCell>
                          <TableCell>{slot.grupo}</TableCell>
                          <TableCell>{slot.programaNombre}</TableCell>
                          <TableCell>{slot.docenteAsignadoNombre || <span className="text-muted-foreground">Sin Asignar</span>}</TableCell>
                          <TableCell>{slot.aulaId ? aulas.find(a => a.id === slot.aulaId)?.nombre || slot.aulaId : <span className="text-muted-foreground">N/A</span>}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            );
          }
          return null;
        })}
      </div>
      {horarioFiltrado.length === 0 && (
        <p className="text-center text-muted-foreground mt-8">No hay horarios que coincidan con los filtros seleccionados.</p>
      )}
    </div>
  );
};

export default VisualizarHorariosPage;