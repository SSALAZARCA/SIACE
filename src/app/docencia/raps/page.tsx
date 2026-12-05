"use client";

import { AlertTriangle, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { createRap, deleteRap, deleteTributacionRap, getRapsMatrixData, upsertTributacionRap } from "@/app/actions/raps";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const NIVEL_CICLO = ["Introductorio", "Medio", "Avanzado"] as const;

export default function MatrizRapsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [programas, setProgramas] = useState<Array<{ id: string; nombre: string; nivel: string; codigoSnies: string | null }>>([]);
  const [selectedProgramaId, setSelectedProgramaId] = useState<string | null>(null);
  const [raps, setRaps] = useState<Array<{ id: string; codigo: string; descripcion: string; categoria: string | null; nivelEsperado: string | null }>>([]);
  const [asignaturas, setAsignaturas] = useState<Array<{ id: string; codigo: string; nombre: string; semestreNivel: number }>>([]);
  const [tributaciones, setTributaciones] = useState<Array<{ id: string; rapId: string; asignaturaId: string; nivelAporte: string }>>([]);
  const [alertas, setAlertas] = useState<Array<{ tipo: "error" | "warning"; mensaje: string }>>([]);

  const [codigo, setCodigo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("Específico");
  const [nivelEsperado, setNivelEsperado] = useState("Avanzado");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async (progId?: string) => {
    setLoading(true);
    const data = await getRapsMatrixData(progId);
    setProgramas(data.programas);
    setSelectedProgramaId(data.selectedProgramaId);
    setRaps(data.raps);
    setAsignaturas(data.asignaturas);
    setTributaciones(data.tributaciones);
    setAlertas(data.alertas);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateRap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgramaId) return;
    setSubmitting(true);
    const res = await createRap({
      programaId: selectedProgramaId,
      codigo,
      descripcion,
      categoria,
      nivelEsperado,
    });
    setSubmitting(false);

    if (res.success) {
      toast({ title: "RAP creado", description: `${codigo.toUpperCase()} registrado en el programa.` });
      setCodigo("");
      setDescripcion("");
      await loadData(selectedProgramaId);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const handleDeleteRap = async (id: string) => {
    const res = await deleteRap(id);
    if (res.success) {
      toast({ title: "RAP eliminado" });
      await loadData(selectedProgramaId || undefined);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  const handleToggleCell = async (rapId: string, asignaturaId: string) => {
    const current = tributaciones.find((t) => t.rapId === rapId && t.asignaturaId === asignaturaId);
    if (!current) {
      const res = await upsertTributacionRap({ rapId, asignaturaId, nivelAporte: "Introductorio" });
      if (!res.success) {
        toast({ title: "Error", description: res.error, variant: "destructive" });
        return;
      }
    } else {
      const idx = NIVEL_CICLO.indexOf(current.nivelAporte as (typeof NIVEL_CICLO)[number]);
      if (idx === -1 || idx === NIVEL_CICLO.length - 1) {
        const res = await deleteTributacionRap(rapId, asignaturaId);
        if (!res.success) {
          toast({ title: "Error", description: res.error, variant: "destructive" });
          return;
        }
      } else {
        const nextLevel = NIVEL_CICLO[idx + 1];
        const res = await upsertTributacionRap({ rapId, asignaturaId, nivelAporte: nextLevel });
        if (!res.success) {
          toast({ title: "Error", description: res.error, variant: "destructive" });
          return;
        }
      }
    }
    await loadData(selectedProgramaId || undefined);
  };

  const rapsCubiertos = raps.filter((r) => tributaciones.some((t) => t.rapId === r.id)).length;
  const coberturaPct = raps.length > 0 ? Math.round((rapsCubiertos / raps.length) * 100) : 0;

  return (
    <div className="container space-y-6 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resultados de Aprendizaje (RAPs) y Matriz de Tributación</h1>
          <p className="text-muted-foreground mt-1">
            Alineación curricular Decreto 1330 de 2019: vincula cada asignatura con los RAPs del programa (Introductorio · Medio · Avanzado).
          </p>
        </div>
        {programas.length > 0 && (
          <div className="flex items-center gap-2">
            <Label htmlFor="rap-programa" className="shrink-0">Programa:</Label>
            <select
              id="rap-programa"
              value={selectedProgramaId || ""}
              onChange={(e) => loadData(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {programas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.nivel})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Resumen y Alertas Decreto 1330 */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">RAPs Definidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{raps.length}</div>
            <p className="text-xs text-muted-foreground">En el programa seleccionado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Cobertura Curricular</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{coberturaPct}%</div>
            <p className="text-xs text-muted-foreground">{rapsCubiertos} de {raps.length} RAPs con tributación</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Alertas Decreto 1330</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alertas.length}</div>
            <p className="text-xs text-muted-foreground">
              {alertas.length === 0 ? "Sin brechas detectadas" : "Requieren revisión curricular"}
            </p>
          </CardContent>
        </Card>
      </div>

      {alertas.length > 0 && (
        <Card className="border-amber-500/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Diagnóstico Automático de Cobertura Curricular
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {alertas.map((a, idx) => (
              <div key={idx} className="text-sm flex items-center gap-2">
                <Badge variant={a.tipo === "error" ? "destructive" : "secondary"}>
                  {a.tipo === "error" ? "Brecha" : "Aviso"}
                </Badge>
                <span>{a.mensaje}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Formulario de nuevo RAP */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registrar Resultado de Aprendizaje (RAP)</CardTitle>
          <CardDescription>Define los resultados esperados al finalizar el programa educativo.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateRap} className="grid gap-4 md:grid-cols-12 items-end">
            <div className="md:col-span-2 space-y-1.5">
              <Label htmlFor="rap-codigo">Código</Label>
              <Input id="rap-codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="RAP-01" required />
            </div>
            <div className="md:col-span-4 space-y-1.5">
              <Label htmlFor="rap-desc">Descripción</Label>
              <Textarea
                id="rap-desc"
                rows={1}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Diseña soluciones de ingeniería sostenibles..."
                required
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <Label htmlFor="rap-cat">Categoría</Label>
              <select
                id="rap-cat"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="Específico">Específico</option>
                <option value="Genérico">Genérico</option>
                <option value="Saber">Saber</option>
                <option value="Saber Hacer">Saber Hacer</option>
                <option value="Saber Ser">Saber Ser</option>
              </select>
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <Label htmlFor="rap-nivel">Nivel Esperado</Label>
              <select
                id="rap-nivel"
                value={nivelEsperado}
                onChange={(e) => setNivelEsperado(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="Inicial">Inicial</option>
                <option value="Intermedio">Intermedio</option>
                <option value="Avanzado">Avanzado</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full gap-1.5" disabled={submitting || !selectedProgramaId}>
                <Plus className="h-4 w-4" />
                Agregar RAP
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Matriz Interactiva Asignatura x RAP */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Matriz de Tributación (Asignatura × RAP)</CardTitle>
          <CardDescription>
            Haz clic en cualquier celda para alternar el nivel de contribución: Sin aporte → Introductorio (I) → Medio (M) → Avanzado (A).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Cargando matriz...</p>
          ) : raps.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Aún no hay RAPs registrados para este programa. Agrega el primero arriba.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asignatura</TableHead>
                    <TableHead>Sem.</TableHead>
                    {raps.map((rap) => (
                      <TableHead key={rap.id} className="text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="font-semibold">{rap.codigo}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-1 text-destructive"
                            onClick={() => handleDeleteRap(rap.id)}
                            aria-label={`Eliminar ${rap.codigo}`}
                            title={rap.descripcion}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asignaturas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={raps.length + 2} className="text-center text-muted-foreground py-6">
                        No hay asignaturas configuradas para este programa.
                      </TableCell>
                    </TableRow>
                  ) : (
                    asignaturas.map((asig) => (
                      <TableRow key={asig.id}>
                        <TableCell className="font-medium">
                          <div>{asig.codigo}</div>
                          <div className="text-xs text-muted-foreground">{asig.nombre}</div>
                        </TableCell>
                        <TableCell>{asig.semestreNivel}</TableCell>
                        {raps.map((rap) => {
                          const cell = tributaciones.find((t) => t.rapId === rap.id && t.asignaturaId === asig.id);
                          const variant =
                            cell?.nivelAporte === "Avanzado"
                              ? "default"
                              : cell?.nivelAporte === "Medio"
                                ? "secondary"
                                : "outline";
                          return (
                            <TableCell key={rap.id} className="text-center">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleCell(rap.id, asig.id)}
                                aria-label={`Tributación ${asig.codigo} en ${rap.codigo}`}
                              >
                                {cell ? (
                                  <Badge variant={variant}>{cell.nivelAporte}</Badge>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </Button>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          {raps.length > 0 && alertas.length === 0 && (
            <div className="mt-4 flex items-center gap-2 text-xs text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              Todos los RAPs cuentan con tributación curricular hasta nivel Avanzado.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
