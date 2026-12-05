"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { getProgramasEducativos, getAsignaturas, getDocentesParaHorarios, getAulas } from "@/app/actions/horarios";
import { ejecutarGeneracionHorario, guardarHorarioGenerado } from "@/app/actions/horarios-engine";

const GenerarHorariosPage = () => {
  const [clientReady, setClientReady] = useState(false);
  const [cicloSeleccionado, setCicloSeleccionado] = useState<string>("--PLACEHOLDER--");
  const [programasSeleccionados, setProgramasSeleccionados] = useState<string[]>([]);
  const [anoHorario, setAnoHorario] = useState<string>(new Date().getFullYear().toString());
  const [semestreHorario, setSemestreHorario] = useState<string>("1");
  const [prioridadOpt, setPrioridadOpt] = useState<string>("default");

  const [estadoGeneracion, setEstadoGeneracion] = useState<"en_espera" | "procesando" | "completado_ok" | "completado_conflictos" | "error">("en_espera");
  const [conflictosSimulados, setConflictosSimulados] = useState<string[]>([]);
  const [advertenciasSimuladas, setAdvertenciasSimuladas] = useState<string[]>([]);
  const [mensajeResultado, setMensajeResultado] = useState<string>("");
  const [horariosGenerados, setHorariosGenerados] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Datos de lookup
  const [ciclosEvaluacion, setCiclosEvaluacion] = useState<{id: string; nombre: string}[]>([]);
  const [programas, setProgramas] = useState<{id: string; nombre: string}[]>([]);
  const [asignaturas, setAsignaturas] = useState<any[]>([]);
  const [docentes, setDocentes] = useState<any[]>([]);
  const [aulas, setAulas] = useState<any[]>([]);

  useEffect(() => {
    setClientReady(true);
  }, []);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      const [progRes, asigRes, docRes, aulaRes] = await Promise.all([
        getProgramasEducativos(),
        getAsignaturas(),
        getDocentesParaHorarios(),
        getAulas(),
      ]);
      if (progRes.success && progRes.data) setProgramas(progRes.data as any);
      if (asigRes.success && asigRes.data) setAsignaturas(asigRes.data as any);
      if (docRes.success && docRes.data) setDocentes(docRes.data as any);
      if (aulaRes.success && aulaRes.data) setAulas(aulaRes.data as any);
      
      // Simular ciclos de evaluación
      setCiclosEvaluacion([
        { id: "ciclo1", nombre: "2024-I (Autoevaluación General)" },
        { id: "ciclo2", nombre: "2024-II (Acreditación Ing. Sistemas)" },
      ]);
    } catch (err) {
      console.error("Error cargando datos:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const handleIniciarGeneracion = useCallback(async () => {
    if (!clientReady) return;

    if (cicloSeleccionado === "--PLACEHOLDER--" || !anoHorario || !semestreHorario) {
      alert("Por favor, selecciona el ciclo, año y semestre.");
      return;
    }
    if (programasSeleccionados.length === 0) {
      alert("Por favor, selecciona al menos un programa.");
      return;
    }
    if (asignaturas.length === 0) {
      alert("No hay asignaturas configuradas. Ve a 'Gestión de Datos de Entrada' primero.");
      return;
    }
    if (docentes.length === 0) {
      alert("No hay docentes registrados.");
      return;
    }
    if (aulas.length === 0) {
      alert("No hay aulas/espacios registrados.");
      return;
    }

    setEstadoGeneracion("procesando");
    setConflictosSimulados([]);
    setAdvertenciasSimuladas([]);
    setMensajeResultado("");
    setHorariosGenerados([]);

    console.log("Iniciando generación de horario con parámetros:", {
      ciclo: cicloSeleccionado,
      programas: programasSeleccionados,
      ano: anoHorario,
      semestre: semestreHorario,
      prioridad: prioridadOpt,
      totalAsignaturas: asignaturas.length,
      totalDocentes: docentes.length,
      totalAulas: aulas.length,
    });

    const resultado = await ejecutarGeneracionHorario({
      ano: parseInt(anoHorario),
      semestre: semestreHorario,
      programaIds: programasSeleccionados,
      prioridad: prioridadOpt as any,
      maxIteraciones: 50000,
    });

    if (resultado.exito) {
      setHorariosGenerados(resultado.horarios);
      setConflictosSimulados(resultado.conflictos);
      setAdvertenciasSimuladas(resultado.advertencias);
      
      if (resultado.conflictos.length === 0) {
        setEstadoGeneracion("completado_ok");
        setMensajeResultado(`¡Horario generado exitosamente! ${resultado.estadisticas.gruposProgramados} sesiones programadas para ${resultado.estadisticas.asignaturasProgramadas} asignaturas.`);
      } else {
        setEstadoGeneracion("completado_conflictos");
        setMensajeResultado(`Generación completada con ${resultado.conflictos.length} conflictos y ${resultado.advertencias.length} advertencias. Revisa los detalles.`);
      }
    } else {
      setEstadoGeneracion("error");
      setConflictosSimulados(resultado.conflictos);
      setMensajeResultado(resultado.conflictos[0] || "Error desconocido durante la generación");
    }
  }, [clientReady, cicloSeleccionado, programasSeleccionados, anoHorario, semestreHorario, prioridadOpt, asignaturas, docentes, aulas]);


  const handleGuardarHorario = async () => {
    if (horariosGenerados.length === 0) {
      toast({ title: "No hay horario para guardar", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await guardarHorarioGenerado(horariosGenerados, parseInt(anoHorario), semestreHorario);
      if (res.success) {
        toast({ title: "Horario guardado exitosamente" });
      } else {
        toast({ title: "Error al guardar", description: res.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error al guardar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!clientReady) {
    return <div className="container pt-20"><p>Cargando generador de horarios...</p></div>;
  }

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Generación de Horarios Académicos
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Configura los parámetros y ejecuta el motor CSP (Constraint Satisfaction Problem) para generar horarios óptimos.
      </p>

      {loading && <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">Cargando datos de referencia (programas, asignaturas, docentes, aulas)...</div>}

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Parámetros de Generación</CardTitle>
          <CardDescription>
            Define las opciones para el proceso de generación de horarios. El motor usará restricciones reales de la BD.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="ciclo-evaluacion">Ciclo de Evaluación de Referencia</Label>
              <Select value={cicloSeleccionado} onValueChange={setCicloSeleccionado} disabled={loading}>
                <SelectTrigger id="ciclo-evaluacion"><SelectValue placeholder="Selecciona un ciclo..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un ciclo...</SelectItem>
                  {ciclosEvaluacion.map(c => <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="programa-academico">Programa(s) Académico(s)</Label>
              <Select 
                value={programasSeleccionados[0] || "--PLACEHOLDER--"} 
                onValueChange={(value) => setProgramasSeleccionados(value === "--PLACEHOLDER--" ? [] : [value])}
                disabled={loading}
              >
                <SelectTrigger id="programa-academico"><SelectValue placeholder="Selecciona un programa..." /></SelectTrigger>
                <SelectContent>
                  {programas.map(p => <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>)}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-1">Selecciona un programa para filtrar las asignaturas a programar</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="ano-horario">Año del Horario</Label>
              <Input id="ano-horario" type="number" value={anoHorario} onChange={(e) => setAnoHorario(e.target.value)} placeholder="Ej: 2024" disabled={loading} />
            </div>
            <div>
              <Label htmlFor="semestre-horario">Semestre/Periodo del Horario</Label>
              <Input id="semestre-horario" type="text" value={semestreHorario} onChange={(e) => setSemestreHorario(e.target.value)} placeholder="Ej: 1, 2, I, II" disabled={loading} />
            </div>
            <div>
              <Label htmlFor="prioridad-optimizacion">Prioridad de Optimización</Label>
              <Select value={prioridadOpt} onValueChange={setPrioridadOpt} disabled={loading}>
                <SelectTrigger id="prioridad-optimizacion"><SelectValue placeholder="Selecciona prioridad..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="docentes">Minimizar huecos docentes</SelectItem>
                  <SelectItem value="aulas">Maximizar uso de aulas</SelectItem>
                  <SelectItem value="carga">Equilibrar carga docente</SelectItem>
                  <SelectItem value="default">Balanceado (Por defecto)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-4">
            <Button onClick={handleIniciarGeneracion} disabled={estadoGeneracion === "procesando" || loading} className="w-full md:w-auto">
              {estadoGeneracion === "procesando" ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generando Horario... (CSP)</> : "Iniciar Generación de Horario (Motor Real)"}
            </Button>
            <Button onClick={handleGuardarHorario} disabled={saving || estadoGeneracion !== "completado_ok" && estadoGeneracion !== "completado_conflictos"} variant="outline" className="w-full md:w-auto">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Guardar Horario en BD
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estado y Resultados de la Generación</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Estado:</Label>
            <p className={cn(
                "font-semibold",
                estadoGeneracion === "completado_ok" && "text-green-600",
                (estadoGeneracion === "completado_conflictos" || estadoGeneracion === "error") && "text-destructive"
            )}>
              {estadoGeneracion === "en_espera" && "En espera de parámetros..."}
              {estadoGeneracion === "procesando" && "Procesando con algoritmo CSP (backtracking + forward checking)..."}
              {estadoGeneracion === "completado_ok" && "Completado Exitosamente ✓"}
              {estadoGeneracion === "completado_conflictos" && "Completado con Conflictos ⚠"}
              {estadoGeneracion === "error" && "Error en la Generación ✗"}
            </p>
          </div>

          {mensajeResultado && (
            <Alert variant={estadoGeneracion === "error" ? "destructive" : (estadoGeneracion === "completado_conflictos" ? "destructive" : "default")}
              className={!conflictosSimulados.some(c => c.startsWith("Conflicto:")) && (estadoGeneracion === "completado_ok" || estadoGeneracion === "completado_conflictos") ? "border-green-500 text-green-700 [&>svg]:text-green-700 dark:border-green-400 dark:text-green-300 dark:[&>svg]:text-green-300" :
                (estadoGeneracion === "completado_conflictos" && conflictosSimulados.some(c => c.startsWith("Conflicto:"))) ? "border-yellow-500 text-yellow-700 [&>svg]:text-yellow-700 dark:border-yellow-400 dark:text-yellow-300 dark:[&>svg]:text-yellow-300"
                : ""}>
              {estadoGeneracion === "error" || (estadoGeneracion === "completado_conflictos" && conflictosSimulados.some(c => c.startsWith("Conflicto:"))) ? <AlertCircle className="h-4 w-4" /> : (estadoGeneracion === "completado_ok" || (estadoGeneracion === "completado_conflictos" && !conflictosSimulados.some(c => c.startsWith("Conflicto:")))) ? <AlertCircle className="h-4 w-4 text-green-500" /> : <AlertCircle className="h-4 w-4" />}
              <AlertTitle>
                {estadoGeneracion === "completado_ok" && "Proceso Finalizado"}
                {estadoGeneracion === "completado_conflictos" && "Resultado de la Generación"}
                {estadoGeneracion === "error" && "Error"}
              </AlertTitle>
              <AlertDescription>{mensajeResultado}</AlertDescription>
            </Alert>
          )}

          {(conflictosSimulados.length > 0 || advertenciasSimuladas.length > 0) && estadoGeneracion !== "en_espera" && estadoGeneracion !== "procesando" && (
            <div>
              {conflictosSimulados.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-semibold mb-2 text-destructive">Conflictos Detectados:</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                    {conflictosSimulados.map((conflicto, index) => <li key={index}>{conflicto}</li>)}
                  </ul>
                </div>
              )}
              {advertenciasSimuladas.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2 text-yellow-700">Advertencias:</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700 bg-yellow-50 p-3 rounded-md">
                    {advertenciasSimuladas.map((adv, index) => <li key={index}>{adv}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {estadoGeneracion === "completado_ok" || estadoGeneracion === "completado_conflictos" ? (
            <div className="p-4 bg-muted/50 rounded-lg text-sm">
              <strong>Horarios generados:</strong> {horariosGenerados.length} sesiones. 
              {horariosGenerados.length > 0 && (
                <ul className="list-disc list-inside mt-2 max-h-40 overflow-y-auto">
                  {horariosGenerados.slice(0, 10).map((h, i) => (
                    <li key={i}>{h.asignaturaId} - {h.grupo} - {h.diaSemana} {h.horaInicio}-{h.horaFin} ({h.aulaId || "Sin aula"}) {h.docenteId ? `→ ${h.docenteId}` : "(Sin docente)"}</li>
                  ))}
                  {horariosGenerados.length > 10 && <li className="text-muted-foreground">... y {horariosGenerados.length - 10} más</li>}
                </ul>
              )}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
};

export default GenerarHorariosPage;