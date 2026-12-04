"use client";

import { AlertCircle, UserPlus, Loader2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import {
  getProgramasEducativos,
  getDocentesParaHorarios,
  getAulas,
  getHorarios,
  getAsignacionesDocente,
  createAsignacionDocente,
  updateAsignacionDocente,
  deleteAsignacionDocente,
} from "@/app/actions/horarios";

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
const franjasHorariasComunes = [
  { inicio: "07:00", fin: "09:00" }, { inicio: "09:00", fin: "11:00" },
  { inicio: "11:00", fin: "13:00" }, { inicio: "14:00", fin: "16:00" },
  { inicio: "16:00", fin: "18:00" }, { inicio: "18:00", fin: "20:00" },
];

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
  duracionHoras: number;
}

interface DocenteInfo {
  id: string;
  nombre: string;
  asignaturasCalificado: string[];
  source?: string;
}

interface AsignacionDocenteInfo {
  id: string;
  horarioId: string;
  docenteId: string;
  docenteNombre?: string;
  horario: {
    id: string;
    asignatura: { codigo: string; nombre: string };
    grupo: string;
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
    aulaId: string;
    aulaNombre?: string;
    docenteAsignadoId: string | null;
  };
}

const CARGA_MAXIMA_HORAS_SEMANALES_SIMULADA = 16;

const AsignarDocentesPage = () => {
  const [clientReady, setClientReady] = useState(false);
  const [horarioData, setHorarioData] = useState<HorarioSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<HorarioSlot | null>(null);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [docenteParaAsignar, setDocenteParaAsignar] = useState<string | null>(null);
  const [conflictos, setConflictos] = useState<string[]>([]);
  const [docentesFiltradosParaSlot, setDocentesFiltradosParaSlot] = useState<DocenteInfo[]>([]);
  const [isAutoAssigning, setIsAutoAssigning] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [filtroPeriodo, setFiltroPeriodo] = useState<string>("");
  const [filtroPrograma, setFiltroPrograma] = useState<string>("--PLACEHOLDER--");

  // Datos de lookup
  const [programas, setProgramas] = useState<{id: string; nombre: string}[]>([]);
  const [docentes, setDocentes] = useState<DocenteInfo[]>([]);
  const [aulas, setAulas] = useState<{id: string; nombre: string; tipo: string}[]>([]);
  const [asignaciones, setAsignaciones] = useState<AsignacionDocenteInfo[]>([]);

  useEffect(() => {
    setClientReady(true);
  }, []);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      const [progRes, docRes, aulaRes, horRes, asiRes] = await Promise.all([
        getProgramasEducativos(),
        getDocentesParaHorarios(),
        getAulas(),
        getHorarios(),
        getAsignacionesDocente(),
      ]);

      if (progRes.success && progRes.data) setProgramas(progRes.data as any);
      if (docRes.success && docRes.data) setDocentes(docRes.data as any);
      if (aulaRes.success && aulaRes.data) setAulas(aulaRes.data as any);
      if (horRes.success && horRes.data) {
        const horarios = (horRes.data as any[]).map(h => ({
          ...h,
          duracionHoras: (() => {
            const [hI, mI] = h.horaInicio.split(':').map(Number);
            const [hF, mF] = h.horaFin.split(':').map(Number);
            return (hF * 60 + mF - hI * 60 - mI) / 60;
          })(),
        }));
        setHorarioData(horarios);
      }
      if (asiRes.success && asiRes.data) setAsignaciones(asiRes.data as any);
    } catch (err) {
      console.error("Error cargando datos:", err);
      toast({ title: "Error cargando datos", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Merge asignaciones into horarioData
  const horarioCompleto = useMemo(() => {
    return horarioData.map(slot => {
      const asignacion = asignaciones.find(a => a.horarioId === slot.id);
      if (asignacion) {
        return { ...slot, docenteAsignadoId: asignacion.docenteId, docenteAsignadoNombre: asignacion.docenteNombre || null };
      }
      return slot;
    });
  }, [horarioData, asignaciones]);

  const handleOpenAssignDialog = (slot: HorarioSlot) => {
    setSelectedSlot(slot);
    setDocenteParaAsignar(slot.docenteAsignadoId);
    setConflictos([]);

    const docentesCalificados = docentes.filter(doc =>
      doc.asignaturasCalificado?.includes(slot.asignaturaCodigo)
    );
    setDocentesFiltradosParaSlot(docentesCalificados);
    if (docentesCalificados.length === 0) {
      setConflictos(prev => [...prev, `Advertencia: No hay docentes calificados registrados para la asignatura ${slot.asignaturaNombre}.`]);
    }
    setIsAssignDialogOpen(true);
  };

  const verificarConflictosYDisponibilidad = (docenteId: string, slotSeleccionado: HorarioSlot, currentHorarioData: HorarioSlot[]): string[] => {
    const nuevosConflictos: string[] = [];
    const docente = docentes.find(d => d.id === docenteId);
    if (!docente) {
      nuevosConflictos.push("Docente no encontrado.");
      return nuevosConflictos;
    }

    if (!docente.asignaturasCalificado?.includes(slotSeleccionado.asignaturaCodigo)) {
      nuevosConflictos.push(`Conflicto: ${docente.nombre} no está calificado para impartir ${slotSeleccionado.asignaturaNombre}.`);
    }

    // Verificar disponibilidad horaria del docente (simplificado)
    const disponibilidad = docente.asignaturasCalificado.includes(slotSeleccionado.asignaturaCodigo); // placeholder

    const clasesSolapadas = currentHorarioData.filter(
      s => s.id !== slotSeleccionado.id &&
           s.docenteAsignadoId === docenteId &&
           s.dia === slotSeleccionado.dia &&
           Math.max(parseInt(s.horaInicio.replace(":", "")), parseInt(slotSeleccionado.horaInicio.replace(":", ""))) < Math.min(parseInt(s.horaFin.replace(":", "")), parseInt(slotSeleccionado.horaFin.replace(":", "")))
    );
    if (clasesSolapadas.length > 0) {
      nuevosConflictos.push(`Conflicto: ${docente.nombre} ya tiene clase(s) asignada(s) que se solapan (${clasesSolapadas.map(cs => `${cs.asignaturaNombre} ${cs.horaInicio}-${cs.horaFin}`).join(', ')}).`);
    }

    let horasAsignadas = 0;
    currentHorarioData.forEach(s => {
      if (s.docenteAsignadoId === docenteId && s.id !== slotSeleccionado.id) {
        horasAsignadas += s.duracionHoras;
      }
    });
    if ((horasAsignadas + slotSeleccionado.duracionHoras) > CARGA_MAXIMA_HORAS_SEMANALES_SIMULADA) {
      nuevosConflictos.push(`Advertencia: Excedería carga máxima de ${CARGA_MAXIMA_HORAS_SEMANALES_SIMULADA}h para ${docente.nombre} (actual: ${horasAsignadas.toFixed(1)}h, nuevo: ${slotSeleccionado.duracionHoras.toFixed(1)}h).`);
    }

    return nuevosConflictos;
  };

  const handleDocenteSelectionChange = (docenteId: string) => {
    setDocenteParaAsignar(docenteId);
    if (selectedSlot && docenteId && docenteId !== "--PLACEHOLDER--") {
      const nuevosConflictos = verificarConflictosYDisponibilidad(docenteId, selectedSlot, horarioCompleto);
      setConflictos(nuevosConflictos);
    } else {
      setConflictos([]);
    }
  };

  const handleAssignTeacher = async () => {
    if (!selectedSlot || !docenteParaAsignar || docenteParaAsignar === "--PLACEHOLDER--" || docenteParaAsignar === "--NO-CALIFICADO--") return;

    const docente = docentes.find(d => d.id === docenteParaAsignar);
    const currentConflicts = verificarConflictosYDisponibilidad(docenteParaAsignar, selectedSlot, horarioCompleto);
    const hardConflicts = currentConflicts.filter(c => c.startsWith("Conflicto:"));
    if (hardConflicts.length > 0) {
      setConflictos(currentConflicts);
      alert(`No se puede asignar: ${hardConflicts.join("; ")}`);
      return;
    }
    setConflictos(currentConflicts);

    try {
      const res = await createAsignacionDocente({ horarioId: selectedSlot.id, docenteId: docenteParaAsignar });
      if (res.success) {
        toast({ title: "Docente asignado" });
        setHorarioData(prev => prev.map(slot =>
          slot.id === selectedSlot.id
            ? { ...slot, docenteAsignadoId: docenteParaAsignar, docenteAsignadoNombre: docente?.nombre || "Desconocido" }
            : slot
        ));
        setIsAssignDialogOpen(false);
        setSelectedSlot(null);
        setDocenteParaAsignar(null);
        cargarDatos();
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error al asignar", variant: "destructive" });
    }
  };

  const handleRemoveTeacher = async () => {
    if (!selectedSlot) return;
    try {
      const res = await deleteAsignacionDocente(selectedSlot.id);
      if (res.success) {
        toast({ title: "Asignación removida" });
        setHorarioData(prev => prev.map(slot =>
          slot.id === selectedSlot.id ? { ...slot, docenteAsignadoId: null, docenteAsignadoNombre: null } : slot
        ));
        setIsAssignDialogOpen(false);
        setSelectedSlot(null);
        setDocenteParaAsignar(null);
        setConflictos([]);
        cargarDatos();
      } else {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error al remover", variant: "destructive" });
    }
  };

  const handleAutoAssignTeachers = async () => {
    setIsAutoAssigning(true);
    let asignacionesRealizadas = 0;
    let slotsSinAsignar = 0;
    const nuevoHorarioData = [...horarioCompleto];

    for (let i = 0; i < nuevoHorarioData.length; i++) {
      const slot = nuevoHorarioData[i];
      if (!slot.docenteAsignadoId) {
        const docentesCalificados = docentes.filter(doc =>
          doc.asignaturasCalificado?.includes(slot.asignaturaCodigo)
        );
        let asignadoEnEsteSlot = false;
        for (const docente of docentesCalificados) {
          const conflictosEncontrados = verificarConflictosYDisponibilidad(docente.id, slot, nuevoHorarioData);
          const hardConflicts = conflictosEncontrados.filter(c => c.startsWith("Conflicto:"));
          if (hardConflicts.length === 0) {
            nuevoHorarioData[i] = { ...slot, docenteAsignadoId: docente.id, docenteAsignadoNombre: docente.nombre };
            asignacionesRealizadas++;
            asignadoEnEsteSlot = true;
            break;
          }
        }
        if (!asignadoEnEsteSlot) slotsSinAsignar++;
      }
    }

    setHorarioData(nuevoHorarioData);
    setIsAutoAssigning(false);
    toast({
      title: "Auto-Asignación Completada",
      description: `${asignacionesRealizadas} cursos asignados. ${slotsSinAsignar} sin asignar.`,
    });
  };

  const horarioFiltrado = useMemo(() => {
    if (!clientReady) return [];
    return horarioCompleto.filter(slot =>
      (filtroPrograma === "--PLACEHOLDER--" || !filtroPrograma || slot.programaNombre === programas.find(p => p.id === filtroPrograma)?.nombre)
    );
  }, [horarioCompleto, filtroPrograma, clientReady, programas]);

  if (!clientReady) {
    return <div className="container pt-20"><p>Cargando asignación de docentes...</p></div>;
  }

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Asignación de Docentes a Horarios
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Visualiza los cursos programados y asigna los docentes correspondientes. Datos desde la base de datos.
      </p>

      {loading && <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">Cargando horarios, docentes y aulas...</div>}

      <div className="flex flex-wrap gap-4 mb-6 p-4 border rounded-lg bg-card items-end">
        <div>
          <Label>Periodo Académico (Ej: 2024-II)</Label>
          <Input placeholder="Filtro de periodo..." value={filtroPeriodo} onChange={e => setFiltroPeriodo(e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label>Programa Académico</Label>
          <Select value={filtroPrograma} onValueChange={setFiltroPrograma}>
            <SelectTrigger className="mt-1 w-[280px]"><SelectValue placeholder="Todos los Programas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="--PLACEHOLDER--">Todos los Programas</SelectItem>
              {programas.map(p => <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" onClick={() => { setFiltroPeriodo(""); setFiltroPrograma("--PLACEHOLDER--"); }}>Limpiar Filtros</Button>
        <Button onClick={handleAutoAssignTeachers} disabled={isAutoAssigning} className="ml-auto bg-green-600 hover:bg-green-700">
          <UserPlus className="mr-2 h-4 w-4" />
          {isAutoAssigning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Asignar Automáticamente
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Programa</TableHead>
            <TableHead>Asignatura</TableHead>
            <TableHead>Grupo</TableHead>
            <TableHead>Día</TableHead>
            <TableHead>Horario</TableHead>
            <TableHead>Aula</TableHead>
            <TableHead>Docente Asignado</TableHead>
            <TableHead>Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {horarioFiltrado.map(slot => (
            <TableRow key={slot.id}>
              <TableCell>{slot.programaNombre}</TableCell>
              <TableCell>{slot.asignaturaNombre} ({slot.asignaturaCodigo})</TableCell>
              <TableCell>{slot.grupo}</TableCell>
              <TableCell>{slot.dia}</TableCell>
              <TableCell>{slot.horaInicio} - {slot.horaFin}</TableCell>
              <TableCell>{slot.aulaNombre}</TableCell>
              <TableCell>{slot.docenteAsignadoNombre || <span className="text-muted-foreground">Sin Asignar</span>}</TableCell>
              <TableCell>
                <Button variant="outline" size="sm" onClick={() => handleOpenAssignDialog(slot)}>
                  {slot.docenteAsignadoId ? "Cambiar" : "Asignar"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {horarioFiltrado.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay horarios que coincidan con los filtros actuales.</p>}

      <Dialog open={isAssignDialogOpen} onOpenChange={(isOpen) => {
        if (!isOpen) {
          setSelectedSlot(null);
          setDocenteParaAsignar(null);
          setConflictos([]);
        }
        setIsAssignDialogOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Asignar Docente</DialogTitle>
            {selectedSlot && (
              <DialogDescription>
                Asignatura: {selectedSlot.asignaturaNombre} ({selectedSlot.asignaturaCodigo}) - Grupo: {selectedSlot.grupo} <br />
                Horario: {selectedSlot.dia}, {selectedSlot.horaInicio} - {selectedSlot.horaFin} en {selectedSlot.aulaNombre}
              </DialogDescription>
            )}
          </DialogHeader>
          {selectedSlot && (
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="docente-select">Seleccionar Docente Calificado</Label>
                <Select
                  value={docenteParaAsignar || "--PLACEHOLDER--"}
                  onValueChange={handleDocenteSelectionChange}
                >
                  <SelectTrigger id="docente-select">
                    <SelectValue placeholder="Selecciona un docente..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un docente...</SelectItem>
                    {docentesFiltradosParaSlot.length > 0 ? (
                      docentesFiltradosParaSlot.map(docente => (
                        <SelectItem key={docente.id} value={docente.id}>
                          {docente.nombre}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="--NO-CALIFICADO--" disabled>No hay docentes calificados para esta asignatura.</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              {conflictos.length > 0 && (
                <Alert variant={conflictos.some(c => c.startsWith("Conflicto:")) ? "destructive" : "default"}
                  className={!conflictos.some(c => c.startsWith("Conflicto:")) && conflictos.some(c => c.startsWith("Advertencia:")) ? "border-yellow-500 text-yellow-700 [&>svg]:text-yellow-700 dark:border-yellow-400 dark:text-yellow-300 dark:[&>svg]:text-yellow-300" : ""}>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>
                    {conflictos.some(c => c.startsWith("Conflicto:")) ? "Conflictos Detectados" : "Advertencias"}
                  </AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc pl-5">
                      {conflictos.map((conflicto, index) => (
                        <li key={index}>{conflicto}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
          <DialogFooter className="sm:justify-between">
            {selectedSlot?.docenteAsignadoId && (
              <Button type="button" variant="destructive" onClick={handleRemoveTeacher}>Quitar Asignación</Button>
            )}
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancelar</Button>
              </DialogClose>
              <Button
                type="button"
                onClick={handleAssignTeacher}
                disabled={!docenteParaAsignar || docenteParaAsignar === "--PLACEHOLDER--" || docenteParaAsignar === "--NO-CALIFICADO--"}
              >
                {selectedSlot?.docenteAsignadoId ? "Guardar Cambios" : "Confirmar Asignación"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AsignarDocentesPage;