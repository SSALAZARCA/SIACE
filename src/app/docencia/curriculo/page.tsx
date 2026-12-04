
"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Mock data - replace with actual data fetching
const programasEducativosMock = [
    { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado", descripcion: "Programa de ingeniería enfocado en sistemas y TICs.", resultados: ["Diseñar soluciones de software seguras.", "Gestionar infraestructuras TI complejas.", "Liderar proyectos de transformación digital."] },
    { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría", descripcion: "Forma expertos en el análisis y gestión de la seguridad y defensa nacional.", resultados: ["Analizar amenazas a la seguridad nacional.", "Formular políticas públicas de defensa.", "Liderar operaciones de ciberdefensa."] },
    { id: "prog3", nombre: "Trabajo Social", nivel: "Pregrado", descripcion: "Forma profesionales para la intervención social.", resultados: ["Intervenir en comunidades vulnerables.", "Diseñar proyectos de desarrollo social.", "Aplicar metodologías de investigación social."] },
];

const planEstudiosMock = [
    { programaId: 'prog1', id: 'subj1', codigo: 'ING101', nombre: 'Introducción a la Ingeniería', creditos: 3, semestre: 1 },
    { programaId: 'prog1', id: 'subj2', codigo: 'CAL101', nombre: 'Cálculo Diferencial', creditos: 4, semestre: 1 },
    { programaId: 'prog1', id: 'subj3', codigo: 'FIS101', nombre: 'Física Mecánica', creditos: 4, semestre: 2 },
    { programaId: 'prog2', id: 'subj4', codigo: 'SEG501', nombre: 'Teorías de la Seguridad', creditos: 3, semestre: 1 },
    { programaId: 'prog2', id: 'subj5', codigo: 'DEF502', nombre: 'Estrategia y Defensa Nacional', creditos: 3, semestre: 1 },
];

const CurriculoPage = () => {
    const [selectedProgramaId, setSelectedProgramaId] = useState<string>("");
    const [programaData, setProgramaData] = useState<any>(null);
    const [planEstudios, setPlanEstudios] = useState<any[]>([]);

    useEffect(() => {
        if (selectedProgramaId) {
            const programa = programasEducativosMock.find(p => p.id === selectedProgramaId);
            setProgramaData(programa || null);
            const plan = planEstudiosMock.filter(m => m.programaId === selectedProgramaId);
            setPlanEstudios(plan);
        } else {
            setProgramaData(null);
            setPlanEstudios([]);
        }
    }, [selectedProgramaId]);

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
                    <CardTitle>Currículo y Resultados de Aprendizaje</CardTitle>
                    <CardDescription>
                        Selecciona un programa para visualizar su plan de estudios y los resultados de aprendizaje esperados.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <Label htmlFor="programa-select">Programa Académico</Label>
                        <Select value={selectedProgramaId} onValueChange={setSelectedProgramaId}>
                            <SelectTrigger id="programa-select" className="w-full md:w-[400px]">
                                <SelectValue placeholder="Selecciona un programa..." />
                            </SelectTrigger>
                            <SelectContent>
                                {programasEducativosMock.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {programaData ? (
                        <div className="space-y-8">
                            <section>
                                <h2 className="text-xl font-semibold mb-2">{programaData.nombre}</h2>
                                <p className="text-sm text-muted-foreground">{programaData.descripcion}</p>
                            </section>

                            <Separator />
                            
                            <section>
                                <h3 className="text-lg font-semibold mb-4">Resultados de Aprendizaje del Programa</h3>
                                <ul className="list-disc pl-5 space-y-2 text-sm">
                                    {programaData.resultados.map((resultado: string, index: number) => (
                                        <li key={index}>{resultado}</li>
                                    ))}
                                </ul>
                            </section>
                            
                            <Separator />

                            <section>
                                <h3 className="text-lg font-semibold mb-4">Plan de Estudios</h3>
                                <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Semestre</TableHead>
                                            <TableHead>Código</TableHead>
                                            <TableHead>Nombre Materia</TableHead>
                                            <TableHead className="text-right">Créditos</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {planEstudios.length > 0 ? (
                                            planEstudios.sort((a,b) => a.semestre - b.semestre).map(materia => (
                                                <TableRow key={materia.id}>
                                                    <TableCell>{materia.semestre}</TableCell>
                                                    <TableCell>{materia.codigo}</TableCell>
                                                    <TableCell>{materia.nombre}</TableCell>
                                                    <TableCell className="text-right">{materia.creditos}</TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center text-muted-foreground">
                                                    No hay plan de estudios definido para este programa.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                                </div>
                            </section>

                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground py-10">
                            <p>Por favor, selecciona un programa para ver los detalles.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default CurriculoPage;
