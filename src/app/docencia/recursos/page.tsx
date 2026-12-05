
"use client";

import { ArrowLeft, Building, Cpu } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

import { getProgramas } from "@/app/actions/admin";
import { getRecursosFisicos, getRecursosTecnologicos } from "@/app/actions/docencia";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


const RecursosDocenciaPage = () => {
    const [recursosFisicos, setRecursosFisicos] = useState<any[]>([]);
    const [recursosTecnologicos, setRecursosTecnologicos] = useState<any[]>([]);
    const [programasEducativos, setProgramasEducativos] = useState<any[]>([]);

    const [filteredRecursosFisicos, setFilteredRecursosFisicos] = useState<any[]>([]);
    const [filteredRecursosTecnologicos, setFilteredRecursosTecnologicos] = useState<any[]>([]);
    const [filterPrograma, setFilterPrograma] = useState<string>("all");

    useEffect(() => {
        const fetchDatos = async () => {
            const rf = await getRecursosFisicos();
            const rt = await getRecursosTecnologicos();
            const pe = await getProgramas();
            setRecursosFisicos(rf);
            setRecursosTecnologicos(rt);
            setProgramasEducativos(pe);
            
            setFilteredRecursosFisicos(rf);
            setFilteredRecursosTecnologicos(rt);
        };
        fetchDatos();
    }, []);

    useEffect(() => {
        if(filterPrograma && filterPrograma !== "all") {
            setFilteredRecursosFisicos(recursosFisicos.filter(r => r.programaId === filterPrograma || !r.programaId));
            setFilteredRecursosTecnologicos(recursosTecnologicos.filter(r => r.programaId === filterPrograma || !r.programaId));
        } else {
            setFilteredRecursosFisicos(recursosFisicos);
            setFilteredRecursosTecnologicos(recursosTecnologicos);
        }
    }, [filterPrograma, recursosFisicos, recursosTecnologicos]);

    const getEstadoBadgeVariant = (estado: string): "default" | "secondary" | "outline" | "destructive" => {
        switch (estado) {
        case "Bueno":
            return "default";
        case "Regular":
            return "secondary";
        case "En Mantenimiento":
            return "outline";
        case "Malo":
            return "destructive";
        default:
            return "outline";
        }
    };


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
                    <CardTitle>Recursos para la Docencia</CardTitle>
                    <CardDescription>
                        Consulta el inventario y estado de los recursos físicos y tecnológicos que apoyan los procesos de enseñanza y aprendizaje.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                     <div className="mb-6">
                        <Label htmlFor="programa-filter">Filtrar por Programa Específico</Label>
                        <Select value={filterPrograma} onValueChange={setFilterPrograma}>
                            <SelectTrigger id="programa-filter" className="w-full md:w-[400px]">
                                <SelectValue placeholder="Todos los programas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos los programas</SelectItem>
                                {programasEducativos.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-2">Muestra recursos generales y los específicos del programa seleccionado.</p>
                    </div>

                    <section>
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                           <Building className="h-5 w-5 text-primary" /> Recursos Físicos
                        </h3>
                        <div className="border rounded-lg">
                           <Table>
                               <TableHeader>
                                   <TableRow>
                                       <TableHead>Nombre</TableHead>
                                       <TableHead>Tipo</TableHead>
                                       <TableHead>Ubicación</TableHead>
                                       <TableHead className="text-center">Capacidad</TableHead>
                                       <TableHead className="text-center">Estado</TableHead>
                                   </TableRow>
                               </TableHeader>
                               <TableBody>
                                   {filteredRecursosFisicos.map(recurso => (
                                       <TableRow key={recurso.id}>
                                           <TableCell>{recurso.nombre}</TableCell>
                                           <TableCell>{recurso.tipo}</TableCell>
                                           <TableCell>{recurso.ubicacion || "-"}</TableCell>
                                           <TableCell className="text-center">{recurso.capacidad || "-"}</TableCell>
                                           <TableCell className="text-center">
                                                <Badge variant={getEstadoBadgeVariant(recurso.estado || "")}>{recurso.estado || "N/A"}</Badge>
                                           </TableCell>
                                       </TableRow>
                                   ))}
                               </TableBody>
                           </Table>
                        </div>
                    </section>

                    <section>
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                           <Cpu className="h-5 w-5 text-primary" /> Recursos Tecnológicos
                        </h3>
                         <div className="border rounded-lg">
                           <Table>
                               <TableHeader>
                                   <TableRow>
                                       <TableHead>Nombre</TableHead>
                                       <TableHead>Tipo</TableHead>
                                       <TableHead>Disponibilidad</TableHead>
                                       <TableHead>Licencia</TableHead>
                                   </TableRow>
                               </TableHeader>
                               <TableBody>
                                   {filteredRecursosTecnologicos.map(recurso => (
                                       <TableRow key={recurso.id}>
                                           <TableCell>{recurso.nombre}</TableCell>
                                           <TableCell>{recurso.tipo}</TableCell>
                                           <TableCell>
                                                <Badge variant={recurso.disponibilidad === "Alta" ? "default" : "secondary"}>{recurso.disponibilidad || "N/A"}</Badge>
                                           </TableCell>
                                           <TableCell>{recurso.licencia || "-"}</TableCell>
                                       </TableRow>
                                   ))}
                               </TableBody>
                           </Table>
                        </div>
                    </section>
                </CardContent>
            </Card>
        </div>
    )
}

export default RecursosDocenciaPage;
