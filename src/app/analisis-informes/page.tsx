"use client";

import { TrendingUp, BookOpen, Users, Smile, Briefcase, Settings, FileText, UserCheck, GraduationCap } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { getAnalisisDashboardData } from "./actions";

const ICONS: Record<string, React.ComponentType<any>> = {
  BookOpen, TrendingUp, Users, Smile, Briefcase, Settings, FileText, UserCheck, GraduationCap,
};

const funcionesSustantivas = [
    "Docencia", "Investigación", "Extensión",
    "Bienestar Universitario", "Internacionalización", "Gestión Institucional"
] as const;

const AnalisisInformesPage = () => {
  const [funcionFilter, setFuncionFilter] = useState<string>("all");
  const [kpis, setKpis] = useState<any[]>([]);
  const [planes, setPlanes] = useState<any[]>([]);
  const [tendencias, setTendencias] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async (filter?: string) => {
    setLoading(true);
    try {
      const data = await getAnalisisDashboardData(filter && filter !== "all" ? filter : undefined);
      setKpis(data.kpis);
      setPlanes(data.planes);
      setTendencias(data.tendencias);
    } catch (error) {
      console.error("Error cargando datos de análisis:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(funcionFilter);
  }, [funcionFilter, loadData]);

  const getEstadoBadgeVariant = (estado: string): "default" | "secondary" | "outline" | "destructive" => {
    switch (estado) {
      case "Activo":
      case "En Progreso":
      case "EnCurso":
        return "default";
      case "Pendiente":
      case "Programado":
        return "secondary";
      case "Finalizado":
      case "Completado":
      case "Cerrado":
        return "outline";
      case "Cancelado":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Análisis y Generación de Informes
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8 text-muted-foreground">
        Visualiza el estado de la calidad, explora resultados y monitorea la mejora continua.
      </p>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Filtros del Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
            <Select onValueChange={setFuncionFilter} value={funcionFilter}>
            <SelectTrigger
              className="w-[240px]"
              aria-label="Filtrar por Función Sustantiva"
              title="Filtrar por Función Sustantiva"
            >
                <SelectValue placeholder="Función Sustantiva" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">Todas las Funciones</SelectItem>
                {funcionesSustantivas.map(fs => (
                    <SelectItem key={fs} value={fs}>{fs}</SelectItem>
                ))}
            </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => setFuncionFilter("all")}
              aria-label="Limpiar Filtro de Función Sustantiva"
              title="Limpiar Filtro"
            >
              Limpiar Filtro
            </Button>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="p-4 space-y-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-3 w-2/3" />
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-56 mb-2" />
              <Skeleton className="h-4 w-80" />
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
              <Skeleton className="h-[300px] w-full rounded-lg" />
              <Skeleton className="h-[300px] w-full rounded-lg" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-64 mb-2" />
              <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <Card className="mb-8">
            <CardHeader>
                <CardTitle>Indicadores Clave de Desempeño (KPIs)</CardTitle>
                <CardDescription>Resumen de los principales indicadores por función sustantiva.</CardDescription>
            </CardHeader>
            <CardContent>
                {kpis.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {kpis.map((kpi) => {
                            const IconComponent = ICONS[kpi.kpi.includes("Publicaciones") ? "TrendingUp" : kpi.kpi.includes("Evaluación") ? "BookOpen" : kpi.kpi.includes("Comunitarios") ? "Users" : kpi.kpi.includes("Servicios") ? "Smile" : kpi.kpi.includes("Movilidad") ? "Briefcase" : kpi.kpi.includes("Ciclos") ? "Settings" : kpi.kpi.includes("Estudiantes") ? "GraduationCap" : kpi.kpi.includes("Evidencias") ? "FileText" : "UserCheck"];
                            return (
                                <Card key={kpi.id}>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">{kpi.kpi}</CardTitle>
                                        <IconComponent className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{kpi.valor}{kpi.unidad}</div>
                                        <p className="text-xs text-muted-foreground">
                                        Meta: {kpi.meta}{kpi.unidad} {kpi.funcion && `(${kpi.funcion})`}
                                        </p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                ) : (
                     <p className="col-span-full text-center text-muted-foreground py-4">
                        No hay KPIs para mostrar con el filtro seleccionado.
                     </p>
                )}
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
                <CardTitle>Gráficos de Tendencias</CardTitle>
                <CardDescription>Evolución de indicadores clave a lo largo del tiempo.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
               { (funcionFilter === "all" || funcionFilter === 'Docencia') && tendencias.docencia && tendencias.docencia.length > 0 && (
                    <Card>
                      <CardHeader><CardTitle className="text-base">Tendencia Evaluación Docente</CardTitle><CardDescription>Promedio por ciclo de evaluación.</CardDescription></CardHeader>
                      <CardContent className="h-[300px]"><ResponsiveContainer width="100%" height="100%">
                        <LineChart data={tendencias.docencia} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" fontSize={12}/>
                            <YAxis yAxisId="left" domain={[0, 5]} fontSize={12} stroke="hsl(var(--chart-1))" />
                            <YAxis yAxisId="right" orientation="right" domain={[0, 100]} unit="%" fontSize={12} stroke="hsl(var(--chart-2))" />
                            <Tooltip />
                            <Legend />
                            <Line yAxisId="left" type="monotone" dataKey="promedioEvaluacion" name="Eval. Docente (0-5)" stroke="hsl(var(--chart-1))" activeDot={{ r: 8 }} />
                            {tendencias.docencia.some((d: { tasaGraduacion?: number }) => (d.tasaGraduacion ?? 0) > 0) && (
                              <Line yAxisId="right" type="monotone" dataKey="tasaGraduacion" name="Tasa Graduación (%)" stroke="hsl(var(--chart-2))" />
                            )}
                        </LineChart></ResponsiveContainer>
                      </CardContent>
                    </Card>
                )}
                { (funcionFilter === "all" || funcionFilter === 'Investigación') && tendencias.investigacion && tendencias.investigacion.length > 0 && (
                     <Card>
                       <CardHeader><CardTitle className="text-base">Tendencia Investigación</CardTitle><CardDescription>Producción registrada.</CardDescription></CardHeader>
                       <CardContent className="h-[300px]"><ResponsiveContainer width="100%" height="100%">
                         <BarChart data={tendencias.investigacion} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                           <CartesianGrid strokeDasharray="3 3" />
                           <XAxis dataKey="name" fontSize={12}/>
                           <YAxis fontSize={12}/>
                           <Tooltip />
                           <Legend />
                           <Bar dataKey="publicaciones" name="Pubs. Q1/Q2" fill="hsl(var(--chart-1))" />
                           <Bar dataKey="financiacionExterna" name="Proy. Fin. Ext. (Nº)" fill="hsl(var(--chart-3))" />
                         </BarChart></ResponsiveContainer>
                       </CardContent>
                     </Card>
                )}
                { (funcionFilter === "all" || funcionFilter === 'Extensión') && tendencias.extension && tendencias.extension.length > 0 && (
                    <Card>
                      <CardHeader><CardTitle className="text-base">Impacto Proyectos de Extensión</CardTitle><CardDescription>Evolución registrada.</CardDescription></CardHeader>
                      <CardContent className="h-[300px]"><ResponsiveContainer width="100%" height="100%">
                        <LineChart data={tendencias.extension} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" fontSize={12}/>
                            <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--chart-1))" fontSize={12}/>
                            <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-5))" fontSize={12}/>
                            <Tooltip />
                            <Legend />
                            <Line yAxisId="left" type="monotone" dataKey="proyectosActivos" name="Proyectos Activos" stroke="hsl(var(--chart-1))" />
                            <Line yAxisId="right" type="monotone" dataKey="beneficiarios" name="Beneficiarios" stroke="hsl(var(--chart-5))" />
                        </LineChart></ResponsiveContainer>
                      </CardContent>
                    </Card>
                )}
                { (funcionFilter === "all" || funcionFilter === 'Bienestar Universitario') && tendencias.bienestar && tendencias.bienestar.length > 0 && (
                     <Card>
                       <CardHeader><CardTitle className="text-base">Indicadores de Bienestar</CardTitle><CardDescription>Resultados registrados.</CardDescription></CardHeader>
                       <CardContent className="h-[300px]"><ResponsiveContainer width="100%" height="100%">
                         <BarChart data={tendencias.bienestar} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                           <CartesianGrid strokeDasharray="3 3" />
                           <XAxis dataKey="name" fontSize={12}/>
                           <YAxis fontSize={12}/>
                           <Tooltip />
                           <Legend />
                           <Bar dataKey="satisfaccion" name="Satisfacción (%)" fill="hsl(var(--chart-2))" />
                           <Bar dataKey="participacionEventos" name="Participación Eventos" fill="hsl(var(--chart-4))" />
                         </BarChart></ResponsiveContainer>
                       </CardContent>
                     </Card>
                )}
                { funcionFilter !== "all" &&
                  !((funcionFilter === 'Docencia' && tendencias.docencia?.length > 0) ||
                    (funcionFilter === 'Investigación' && tendencias.investigacion?.length > 0) ||
                    (funcionFilter === 'Extensión' && tendencias.extension?.length > 0) ||
                    (funcionFilter === 'Bienestar Universitario' && tendencias.bienestar?.length > 0)) &&
                    <p className="col-span-full text-center text-muted-foreground py-4">No hay gráficos de tendencia específicos para la función "{funcionFilter}".</p>
                }
            </CardContent>
          </Card>

           <Card>
             <CardHeader>
               <CardTitle>Seguimiento Planes de Mejoramiento</CardTitle>
               <CardDescription>Estado general de los planes {funcionFilter !== "all" ? `para ${funcionFilter}` : ''}.</CardDescription>
             </CardHeader>
             <CardContent>
                <Table aria-label="Seguimiento de Planes de Mejoramiento">
                   <TableHeader>
                     <TableRow>
                       <TableHead>Nombre Plan</TableHead>
                       <TableHead>Función Sustantiva</TableHead>
                       <TableHead>Estado</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {planes.length > 0 ? (
                        planes.map((plan) => (
                        <TableRow key={plan.id}>
                            <TableCell>{plan.nombre}</TableCell>
                            <TableCell>{plan.funcion}</TableCell>
                            <TableCell><Badge variant={getEstadoBadgeVariant(plan.estado)}>{plan.estado}</Badge></TableCell>
                        </TableRow>
                        ))
                     ) : (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center text-muted-foreground">
                                No hay planes de mejora para mostrar con el filtro seleccionado.
                            </TableCell>
                        </TableRow>
                     )}
                   </TableBody>
                </Table>
             </CardContent>
           </Card>
        </>
      )}
    </div>
  );
};

export default AnalisisInformesPage;
