
"use client";

import { ArrowLeft, TrendingUp, GraduationCap, UserMinus } from "lucide-react";
import Link from "next/link";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, BarChart, Bar } from 'recharts';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Mock data
const kpisProgreso = {
    retencion: 88, // %
    graduacion: 75, // %
    promedioGeneral: 4.1, // sobre 5
};

const progresoCohortesMock = [
    { cohorte: '2019-I', retencion: 85, graduacion: 68 },
    { cohorte: '2019-II', retencion: 87, graduacion: 70 },
    { cohorte: '2020-I', retencion: 90, graduacion: 72 },
    { cohorte: '2020-II', retencion: 88, graduacion: 75 },
    { cohorte: '2021-I', retencion: 89, graduacion: 76 },
];

const distribucionNotasMock = [
    { rango: '0.0-1.9', cantidad: 15 },
    { rango: '2.0-2.9', cantidad: 45 },
    { rango: '3.0-3.9', cantidad: 250 },
    { rango: '4.0-4.5', cantidad: 350 },
    { rango: '4.6-5.0', cantidad: 150 },
];


const ProgresoEstudiantilPage = () => {

    return (
        <div className="container pt-20">
            <div className="mb-6">
                <Link href="/docencia" passHref>
                <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Módulo de Docencia
                </Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Progreso Académico Estudiantil</CardTitle>
                    <CardDescription>
                        Analiza métricas clave del rendimiento, retención, graduación y avance de los estudiantes.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                     <div className="grid gap-6 md:grid-cols-3">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Tasa de Retención</CardTitle>
                                <UserMinus className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpisProgreso.retencion}%</div>
                                <p className="text-xs text-muted-foreground">Promedio institucional.</p>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Tasa de Graduación</CardTitle>
                                <GraduationCap className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpisProgreso.graduacion}%</div>
                                <p className="text-xs text-muted-foreground">Cohortes recientes.</p>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Promedio General de Notas</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpisProgreso.promedioGeneral}/5.0</div>
                                <p className="text-xs text-muted-foreground">Acumulado último periodo.</p>
                            </CardContent>
                        </Card>
                     </div>

                     <section>
                        <h3 className="text-lg font-semibold mb-4">Evolución de Tasas de Retención y Graduación por Cohorte (%)</h3>
                        <div className="h-[350px] w-full">
                             <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={progresoCohortesMock}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="cohorte" fontSize={12} />
                                    <YAxis domain={[0, 100]} fontSize={12} />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="retencion" name="Tasa de Retención" stroke="hsl(var(--chart-1))" activeDot={{ r: 8 }} />
                                    <Line type="monotone" dataKey="graduacion" name="Tasa de Graduación" stroke="hsl(var(--chart-2))" />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                     </section>

                     <section>
                        <h3 className="text-lg font-semibold mb-4">Distribución de Calificaciones (Último Periodo)</h3>
                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={distribucionNotasMock}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="rango" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="cantidad" name="Nº Estudiantes" fill="hsl(var(--chart-2))" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                     </section>
                </CardContent>
            </Card>

        </div>
    );
};

export default ProgresoEstudiantilPage;
