"use client";

import { Download, Loader2 } from "lucide-react";
import Papa from "papaparse";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import {
  getProgramasEducativos,
  getDocentesParaHorarios,
  getAulas,
  getHorarios,
} from "@/app/actions/horarios";

interface ReporteCargaDocente { docenteId: string; docenteNombre: string; numSecciones: number; totalHoras: number; }
interface ReporteUsoAulas { aulaId: string; aulaNombre: string; numClases: number; totalHorasUso: number; }
interface ReporteHorasAsignatura { codigoAsignatura: string; nombreAsignatura: string; numGrupos: number; totalHorasProgramadas: number; }

const InformesHorariosPage = () => {
  const [clientReady, setClientReady] = useState(false);
  const [horarioData, setHorarioData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [programas, setProgramas] = useState<any[]>([]);
  const [docentes, setDocentes] = useState<any[]>([]);
  const [aulas, setAulas] = useState<any[]>([]);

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
      if (horRes.success && horRes.data) setHorarioData(horRes.data as any);
    } catch (err) {
      console.error("Error cargando datos:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Helper: calcular duración en horas
  const calcularDuracion = (inicio: string, fin: string) => {
    const [hI, mI] = inicio.split(":").map(Number);
    const [hF, mF] = fin.split(":").map(Number);
    return (hF * 60 + mF - hI * 60 - mI) / 60;
  };

  const reporteCargaDocenteData = useMemo<ReporteCargaDocente[]>(() => {
    if (!clientReady || horarioData.length === 0) return [];
    const carga: Record<string, ReporteCargaDocente> = {};
    horarioData.forEach(slot => {
      if (slot.asignacion?.docenteId) {
        const docenteId = slot.asignacion.docenteId;
        const docente = docentes.find(d => d.id === docenteId);
        if (!carga[docenteId]) {
          carga[docenteId] = { docenteId, docenteNombre: docente?.nombre || `User ${docenteId}`, numSecciones: 0, totalHoras: 0 };
        }
        carga[docenteId].numSecciones += 1;
        carga[docenteId].totalHoras += calcularDuracion(slot.horaInicio, slot.horaFin);
      }
    });
    return Object.values(carga).sort((a, b) => a.docenteNombre.localeCompare(b.docenteNombre));
  }, [horarioData, docentes, clientReady]);

  const reporteUsoAulasData = useMemo<ReporteUsoAulas[]>(() => {
    if (!clientReady || horarioData.length === 0) return [];
    const uso: Record<string, ReporteUsoAulas> = {};
    horarioData.forEach(slot => {
      if (slot.aulaId) {
        const aula = aulas.find(a => a.id === slot.aulaId);
        if (!uso[slot.aulaId]) {
          uso[slot.aulaId] = { aulaId: slot.aulaId, aulaNombre: aula?.nombre || slot.aulaId, numClases: 0, totalHorasUso: 0 };
        }
        uso[slot.aulaId].numClases += 1;
        uso[slot.aulaId].totalHorasUso += calcularDuracion(slot.horaInicio, slot.horaFin);
      }
    });
    return Object.values(uso).sort((a, b) => a.aulaNombre.localeCompare(b.aulaNombre));
  }, [horarioData, aulas, clientReady]);

  const reporteHorasAsignaturaData = useMemo<ReporteHorasAsignatura[]>(() => {
    if (!clientReady || horarioData.length === 0) return [];
    const horas: Record<string, ReporteHorasAsignatura> = {};
    horarioData.forEach(slot => {
      if (slot.asignaturaId) {
        const grupo = slot.grupo || "G1";
        const key = `${slot.asignaturaId}-${grupo}`;
        const nombre = slot.asignatura?.nombre || "Desconocida";
        const codigo = slot.asignatura?.codigo || "";
        if (!horas[key]) {
          horas[key] = { codigoAsignatura: codigo, nombreAsignatura: nombre, numGrupos: 1, totalHorasProgramadas: 0 };
        }
        horas[key].totalHorasProgramadas += calcularDuracion(slot.horaInicio, slot.horaFin);
      }
    });
    return Object.values(horas).sort((a, b) => a.nombreAsignatura.localeCompare(b.nombreAsignatura));
  }, [horarioData, clientReady]);

  const handleDownloadCsv = (data: any[], filename: string, headers?: string[]) => {
    if (!clientReady || data.length === 0) {
      alert("No hay datos para descargar o el componente no está listo.");
      return;
    }
    const csv = Papa.unparse(data, { header: true, columns: headers });
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!clientReady) {
    return <div className="container pt-20"><p>Cargando informes de horarios...</p></div>;
  }

  return (
    <div className="container pt-20 pb-10">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Informes y Reportes de Horarios
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Visualiza resúmenes y datos derivados del horario generado con datos reales de la base de datos.
      </p>

      {loading && <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">Cargando datos de horarios...</div>}
      {!loading && horarioData.length === 0 && (
        <div className="mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
          No hay horarios generados en la base de datos. Ve a <strong>Generación de Horarios</strong> para crear uno.
        </div>
      )}

      <Card className="mb-8">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Reporte de Carga Docente</CardTitle>
            <Button
              onClick={() => handleDownloadCsv(
                reporteCargaDocenteData.map(d => ({
                  "Docente": d.docenteNombre,
                  "Numero de Secciones Asignadas": d.numSecciones,
                  "Total Horas Asignadas": d.totalHoras.toFixed(1)
                })),
                "reporte_carga_docente.csv",
                ["Docente", "Numero de Secciones Asignadas", "Total Horas Asignadas"]
              )}
              size="sm" variant="outline" disabled={reporteCargaDocenteData.length === 0}
            >
              <Download className="mr-2 h-4 w-4" /> Descargar CSV
            </Button>
          </div>
          <CardDescription>Horas y secciones asignadas por docente (datos reales).</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Docente</TableHead><TableHead className="text-center">Nº Secciones</TableHead><TableHead className="text-center">Total Horas</TableHead></TableRow></TableHeader>
            <TableBody>
              {reporteCargaDocenteData.length > 0 ? reporteCargaDocenteData.map(item => (
                <TableRow key={item.docenteId}><TableCell>{item.docenteNombre}</TableCell><TableCell className="text-center">{item.numSecciones}</TableCell><TableCell className="text-center">{item.totalHoras.toFixed(1)}</TableCell></TableRow>
              )) : <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No hay datos de carga docente.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Reporte de Uso de Aulas</CardTitle>
            <Button
              onClick={() => handleDownloadCsv(
                reporteUsoAulasData.map(d => ({
                  "Aula": d.aulaNombre,
                  "Numero de Clases Programadas": d.numClases,
                  "Total Horas de Uso": d.totalHorasUso.toFixed(1)
                })),
                "reporte_uso_aulas.csv",
                ["Aula", "Numero de Clases Programadas", "Total Horas de Uso"]
              )}
              size="sm" variant="outline" disabled={reporteUsoAulasData.length === 0}
            >
              <Download className="mr-2 h-4 w-4" /> Descargar CSV
            </Button>
          </div>
          <CardDescription>Clases y horas programadas por aula (datos reales).</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Aula</TableHead><TableHead className="text-center">Nº Clases</TableHead><TableHead className="text-center">Total Horas Uso</TableHead></TableRow></TableHeader>
            <TableBody>
              {reporteUsoAulasData.length > 0 ? reporteUsoAulasData.map(item => (
                <TableRow key={item.aulaId}><TableCell>{item.aulaNombre}</TableCell><TableCell className="text-center">{item.numClases}</TableCell><TableCell className="text-center">{item.totalHorasUso.toFixed(1)}</TableCell></TableRow>
              )) : <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No hay datos de uso de aulas.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Reporte de Horas por Asignatura</CardTitle>
            <Button
              onClick={() => handleDownloadCsv(
                reporteHorasAsignaturaData.map(d => ({
                  "Codigo Asignatura": d.codigoAsignatura,
                  "Nombre Asignatura": d.nombreAsignatura,
                  "Numero de Grupos": d.numGrupos,
                  "Total Horas Programadas": d.totalHorasProgramadas.toFixed(1)
                })),
                "reporte_horas_asignatura.csv",
                ["Codigo Asignatura", "Nombre Asignatura", "Numero de Grupos", "Total Horas Programadas"]
              )}
              size="sm" variant="outline" disabled={reporteHorasAsignaturaData.length === 0}
            >
              <Download className="mr-2 h-4 w-4" /> Descargar CSV
            </Button>
          </div>
          <CardDescription>Grupos y horas totales programadas por asignatura (datos reales).</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Código</TableHead><TableHead>Asignatura</TableHead><TableHead className="text-center">Nº Grupos</TableHead><TableHead className="text-center">Total Horas Programadas</TableHead></TableRow></TableHeader>
            <TableBody>
              {reporteHorasAsignaturaData.length > 0 ? reporteHorasAsignaturaData.map(item => (
                <TableRow key={`${item.codigoAsignatura}-${item.nombreAsignatura}`}><TableCell>{item.codigoAsignatura}</TableCell><TableCell>{item.nombreAsignatura}</TableCell><TableCell className="text-center">{item.numGrupos}</TableCell><TableCell className="text-center">{item.totalHorasProgramadas.toFixed(1)}</TableCell></TableRow>
              )) : <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No hay datos de horas por asignatura.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default InformesHorariosPage;