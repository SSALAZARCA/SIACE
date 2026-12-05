
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Download, ArrowLeft, BookOpen, FileSignature, Users, BarChart3, HeartHandshake, Anchor, Link as LinkIcon, GraduationCap, Building, UserMinus, Award, Database, Users2, Sigma, CalendarCheck, FileUp, FolderOpen, Bell, ExternalLink, UserCheck, UserPlus, University, AreaChart, LayoutDashboard, Files, TrendingUp, FolderKanban, ListChecks, BookMarked, Hourglass, MapPin, Network, Building2, DollarSign, BadgeDollarSign, GitMerge, ClipboardList, ClipboardSignature, GanttChartSquare } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useSearchParams } from 'next/navigation';

// Mock data for programs - replace with actual data fetching
const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas", nivel: "Pregrado" },
  { id: "prog2", nombre: "Maestría en Seguridad y Defensa", nivel: "Maestría" },
  { id: "prog3", nombre: "Curso de Comando", nivel: "Educación Continuada" },
  { id: "prog4", nombre: "Especialización en Alta Gerencia Militar", nivel: "Especialización" },
  { id: "prog5", nombre: "Tecnología en Logística Militar", nivel: "Pregrado" },
  { id: "prog6", nombre: "Doctorado en Estudios Estratégicos", nivel: "Doctorado" },
];

const cuadrosMaestrosAcreditacionPregrado = [
  { id: "cm-general", label: "Cuadro No. 01. Programa: Identificación y Trayectoria", hrefBase: "/soporte-externo/acreditacion/cuadro-01", icon: FileSignature },
  { id: "cm-estudiantes", label: "Cuadro No. 02. Estudiantes", hrefBase: "/soporte-externo/acreditacion/cm-estudiantes", icon: Users },
  { id: "cm-profesores-detalle", label: "Cuadro No. 03. Profesores – Listado Detallado", hrefBase: "/soporte-externo/acreditacion/cm-profesores-detalle", icon: Users2 },
  { id: "cm-profesores-resume-contra-form", label: "Cuadro No. 04. Profesores – Resumen Vinculación y Formación", hrefBase: "/soporte-externo/acreditacion/cm-profesores-resume-contra-form", icon: BarChart3 },
  { id: "cm-profesores-movilidad", label: "Cuadro No. 05. Movilidad de Profesores", hrefBase: "/soporte-externo/acreditacion/cm-profesores-movilidad", icon: Users2 },
  { id: "cm-estudiantes-movilidad", label: "Cuadro No. 06. Movilidad de Estudiantes", hrefBase: "/soporte-externo/acreditacion/cm-estudiantes-movilidad", icon: Users },
  { id: "cm-investigacion", label: "Cuadro No. 07. Investigaciones, Grupos", hrefBase: "/soporte-externo/acreditacion/cm-investigacion", icon: BookOpen },
  { id: "cm-estadisticas-bienestar", label: "Cuadro No. 08. Estadísticas de Bienestar", hrefBase: "/soporte-externo/acreditacion/cm-estadisticas-bienestar", icon: HeartHandshake },
  { id: "cm-proyeccion-social", label: "Cuadro No. 09. Proyección Social o Extensión", hrefBase: "/soporte-externo/acreditacion/cm-proyeccion-social", icon: Anchor },
  { id: "cm-convenios", label: "Cuadro No. 10. Convenios y Alianzas Estratégicas", hrefBase: "/soporte-externo/acreditacion/cm-convenios", icon: LinkIcon },
];

const cuadrosMaestrosAcreditacionPosgrado = [
    { id: "cm-pos-general", label: "Cuadro No. 01. Programa: Identificación y Trayectoria", hrefBase: "/soporte-externo/acreditacion-posgrado/general", icon: FileSignature },
    { id: "cm-pos-estudiantes", label: "Cuadro No. 02. Estudiantes", hrefBase: "/soporte-externo/acreditacion-posgrado/estudiantes", icon: Users },
    { id: "cm-pos-desercion", label: "Cuadro No. 03. Deserción por cohorte", hrefBase: "/soporte-externo/acreditacion-posgrado/desercion", icon: UserMinus },
    { id: "cm-pos-graduacion", label: "Cuadro No. 04. Tasa de graduación por cohorte", hrefBase: "/soporte-externo/acreditacion-posgrado/graduacion", icon: Award },
    { id: "cm-pos-profesores-detalle", label: "Cuadro No. 05. Profesores – Listado Detallado", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-profesores-detalle", icon: Users2 },
    { id: "cm-pos-profesores-resume", label: "Cuadro No. 06. Profesores – Resumen Vinculación y Formación", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-profesores-resume-contra-form", icon: BarChart3 },
    { id: "cm-pos-profesores-movilidad", label: "Cuadro No. 07. Movilidad de Profesores", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-profesores-movilidad", icon: Users2 },
    { id: "cm-pos-investigacion", label: "Cuadro No. 08. Investigaciones, grupos y profe", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-investigacion", icon: BookOpen },
    { id: "cm-pos-estudiantes-movilidad", label: "Cuadro No. 09. Movilidad de Estudiantes", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-estudiantes-movilidad", icon: Users },
    { id: "cm-pos-bienestar", label: "Cuadro No. 10. Estadísticas de Bienestar", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-estadisticas-bienestar", icon: HeartHandshake },
    { id: "cm-pos-proyeccion", label: "Cuadro No. 11. Proyección social o extensión", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-proyeccion-social", icon: Anchor },
    { id: "cm-pos-convenios", label: "Cuadro No. 12. Convenios y Alianzas Estratégicas", hrefBase: "/soporte-externo/acreditacion-posgrado/cm-convenios", icon: LinkIcon },
];

const cuadrosMaestrosAcreditacionInstitucional = [
    { id: "cm-inst-info-general", label: "Cuadro No. 01. Identificación y Trayectoria", hrefBase: "/soporte-externo/acreditacion-institucional/info-general-ies", icon: Building },
    { id: "cm-inst-oferta-lugar", label: "Cuadro No. 02.1 Oferta Académica por Lugar", hrefBase: "/soporte-externo/acreditacion-institucional/oferta-ies-ac-por-lugar", icon: GraduationCap },
    { id: "cm-inst-oferta-multicampus", label: "Cuadro No. 02.2 Oferta Académica Multicampus", hrefBase: "/soporte-externo/acreditacion-institucional/oferta-ies-ac-multicampus", icon: GraduationCap },
    { id: "cm-inst-estudiantes", label: "Cuadro No. 03. Estudiantes (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-estudiantes-institucional", icon: Users },
    { id: "cm-inst-profesores-detalle", label: "Cuadro No. 04. Profesores Detallado (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-profesores-detalle-institucional", icon: Users2 },
    { id: "cm-inst-profesores-resume", label: "Cuadro No. 05. Profesores Resumen (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-profesores-resume-contra-form-institucional", icon: BarChart3 },
    { id: "cm-inst-profesores-movilidad", label: "Cuadro No. 06. Movilidad Profesores (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-profesores-movilidad-institucional", icon: Users2 },
    { id: "cm-inst-estudiantes-movilidad", label: "Cuadro No. 07. Movilidad Estudiantes (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-estudiantes-movilidad-institucional", icon: Users },
    { id: "cm-inst-investigacion", label: "Cuadro No. 08. Investigación, Grupos (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-investigacion-institucional", icon: BookOpen },
    { id: "cm-inst-bienestar", label: "Cuadro No. 09. Estadísticas Bienestar (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-estadisticas-bienestar-institucional", icon: HeartHandshake },
    { id: "cm-inst-proyeccion", label: "Cuadro No. 10. Proyección Social (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-proyeccion-social-institucional", icon: Anchor },
    { id: "cm-inst-convenios", label: "Cuadro No. 11. Convenios (Institucional)", hrefBase: "/soporte-externo/acreditacion-institucional/cm-convenios-institucional", icon: LinkIcon },
];

const plantillasSnies = [
  { id: "snies-bienestar", label: "Bienestar", hrefBase: "/soporte-externo/snies/bienestar", icon: HeartHandshake },
  { id: "snies-costos-academicos", label: "Costos Académicos", hrefBase: "/soporte-externo/snies/derechos-pecuniarios", icon: BadgeDollarSign },
  { id: "snies-extension", label: "Extensión", hrefBase: "/soporte-externo/snies/extension", icon: Anchor },
  { id: "snies-info-financiera", label: "Información Financiera", hrefBase: "/soporte-externo/snies/informacion-financiera", icon: DollarSign },
  { id: "snies-internacionalizacion", label: "Internacionalización", hrefBase: "/soporte-externo/snies/internacionalizacion", icon: LinkIcon },
  { id: "snies-investigacion", label: "Investigación", hrefBase: "/soporte-externo/snies/investigacion", icon: BookOpen },
  { id: "snies-info-institucional", label: "Información Institucional", hrefBase: "/soporte-externo/snies/informacion-institucional", icon: Building },
  { id: "snies-participante", label: "Participante", hrefBase: "/soporte-externo/snies/participante", icon: Users2 },
  { id: "snies-poblacion-estudiantil", label: "Población Estudiantil", hrefBase: "/soporte-externo/snies/poblacion-estudiantil", icon: GraduationCap },
  { id: "snies-recurso-humano", label: "Recurso Humano", hrefBase: "/soporte-externo/snies/recurso-humano", icon: Users2 },
  { id: "snies-ser-pilo-paga", label: "Ser Pilo Paga", hrefBase: "/soporte-externo/snies/ser-pilo-paga", icon: Award },
];


type ActiveView = "main" | "acreditacion-pregrado" | "renovacion" | "acreditacion-posgrado" | "acreditacion-institucional" | "snies";


const AcreditacionPregradoView = ({ selectedProgramaId }: { selectedProgramaId: string | null }) => (
  <section className="mt-12">
    <h2 className="text-2xl font-semibold mb-2 border-b pb-2">PROCESO DE ACREDITACIÓN DE PROGRAMAS ACADÉMICOS (CNA)</h2>
    <p className="text-sm text-muted-foreground mb-6">(Específico para Programas de Pregrado)</p>
    {!selectedProgramaId && (
        <p className="mb-4 text-yellow-700 bg-yellow-100 p-3 rounded-md border border-yellow-300">
            Por favor, selecciona un programa académico de pregrado arriba para continuar con los cuadros maestros de acreditación.
        </p>
    )}
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {cuadrosMaestrosAcreditacionPregrado.map((cuadro) => (
        <Card key={cuadro.id} className={`hover:shadow-lg transition-shadow ${(!cuadro.hrefBase || !selectedProgramaId) ? 'border-dashed border-muted-foreground/50 opacity-60' : ''}`}>
          <CardHeader>
            <CardTitle className={`text-base flex items-center gap-2 ${(!cuadro.hrefBase || !selectedProgramaId) ? 'text-muted-foreground' : ''}`}>
              {cuadro.icon && <cuadro.icon className="h-5 w-5" />}
              {cuadro.label}
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Formato específico para el CNA (Pregrado).</CardDescription>
          </CardHeader>
          <CardContent>
            {cuadro.hrefBase ? (
              <Link href={selectedProgramaId ? `${cuadro.hrefBase}?programaId=${selectedProgramaId}` : '#'} passHref>
                <Button variant="outline" size="sm" disabled={!selectedProgramaId}>
                  {selectedProgramaId ? 'Acceder' : 'Selecciona Programa'} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Próximamente <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  </section>
);

const AcreditacionPosgradoView = ({ selectedProgramaId }: { selectedProgramaId: string | null }) => (
  <section className="mt-12">
    <h2 className="text-2xl font-semibold mb-2 border-b pb-2">PROCESO DE ACREDITACIÓN DE PROGRAMAS ACADÉMICOS POSGRADO MAESTRÍA Y DOCTORADO (CNA)</h2>
    <p className="text-sm text-muted-foreground mb-6">(Específico para Programas de Maestría y Doctorado)</p>
    {!selectedProgramaId && (
        <p className="mb-4 text-yellow-700 bg-yellow-100 p-3 rounded-md border border-yellow-300">
            Por favor, selecciona un programa académico de Posgrado (Maestría o Doctorado) para continuar.
        </p>
    )}
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cuadrosMaestrosAcreditacionPosgrado.map((cuadro) => (
             <Card key={cuadro.id} className={`hover:shadow-lg transition-shadow ${(!cuadro.hrefBase || !selectedProgramaId) ? 'border-dashed border-muted-foreground/50 opacity-60' : ''}`}>
                <CardHeader>
                    <CardTitle className={`text-base flex items-center gap-2 ${(!cuadro.hrefBase || !selectedProgramaId) ? 'text-muted-foreground' : ''}`}>
                        {cuadro.icon && <cuadro.icon className="h-5 w-5" />}
                        {cuadro.label}
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">Formato específico para el CNA (Posgrado).</CardDescription>
                </CardHeader>
                <CardContent>
                    {cuadro.hrefBase ? (
                        <Link href={selectedProgramaId ? `${cuadro.hrefBase}?programaId=${selectedProgramaId}` : '#'} passHref>
                            <Button variant="outline" size="sm" disabled={!selectedProgramaId}>
                            {selectedProgramaId ? 'Acceder' : 'Selecciona Programa'} <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    ) : (
                        <Button variant="outline" size="sm" disabled>
                            Próximamente <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    )}
                </CardContent>
            </Card>
        ))}
    </div>
  </section>
);

const AcreditacionInstitucionalView = () => (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold mb-2 border-b pb-2">PROCESO DE ACREDITACIÓN INSTITUCIONAL (CNA)</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Esta sección contiene los elementos y formatos necesarios para el proceso de Acreditación Institucional.
      </p>
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cuadrosMaestrosAcreditacionInstitucional.map((cuadro) => (
            <Card key={cuadro.id} className={`hover:shadow-lg transition-shadow ${!cuadro.hrefBase ? 'border-dashed border-muted-foreground/50 opacity-60' : ''}`}>
            <CardHeader>
                <CardTitle className={`text-base flex items-center gap-2 ${!cuadro.hrefBase ? 'text-muted-foreground' : ''}`}>
                {cuadro.icon && <cuadro.icon className="h-5 w-5" />}
                {cuadro.label}
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground">Cuadro Maestro para Acreditación Institucional.</CardDescription>
            </CardHeader>
            <CardContent>
                {cuadro.hrefBase ? (
                <Link href={cuadro.hrefBase} passHref>
                    <Button variant="outline" size="sm">
                    Acceder <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </Link>
                ) : (
                <Button variant="outline" size="sm" disabled>
                    Próximamente <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                )}
            </CardContent>
            </Card>
        ))}
      </div>
    </section>
  );


const RenovacionView = ({ selectedProgramaId }: { selectedProgramaId: string | null }) => (
   <section className="mt-12">
       <h2 className="text-2xl font-semibold mb-6 border-b pb-2">Proceso de Renovación (CONACES/Otros)</h2>
        {!selectedProgramaId && (
            <p className="mb-4 text-yellow-700 bg-yellow-100 p-3 rounded-md border border-yellow-300">
                Por favor, selecciona un programa académico arriba para continuar con el proceso de renovación.
            </p>
        )}
        <p className="text-muted-foreground mb-4">
           Esta sección le ayudará a estructurar y gestionar la información necesaria para el Documento Maestro de renovación del Registro Calificado para el programa seleccionado.
        </p>
        <Link href={selectedProgramaId ? `/soporte-externo/renovacion?programaId=${selectedProgramaId}` : '#'} passHref>
            <Button variant="default" size="lg" disabled={!selectedProgramaId}>
                {selectedProgramaId ? 'Gestionar Documento Maestro para Renovación' : 'Selecciona Programa'} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
        </Link>
   </section>
);

const SniesView = () => (
  <section className="mt-12">
    <h2 className="text-2xl font-semibold mb-2 border-b pb-2">Formatos y Reportes SNIES</h2>
    <p className="text-sm text-muted-foreground mb-6">
      Selecciona la plantilla SNIES que deseas gestionar o diligenciar.
    </p>
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {plantillasSnies.map((plantilla) => (
        <Card key={plantilla.id} className={`hover:shadow-lg transition-shadow ${!plantilla.hrefBase ? 'border-dashed border-muted-foreground/50 opacity-60' : ''}`}>
          <CardHeader>
            <CardTitle className={`text-base flex items-center gap-2 ${!plantilla.hrefBase ? 'text-muted-foreground' : ''}`}>
              {plantilla.icon && <plantilla.icon className="h-5 w-5" />}
              {plantilla.label}
            </CardTitle>
            {/* <CardDescription className="text-xs text-muted-foreground">Plantilla para el Sistema Nacional de Información de la Educación Superior.</CardDescription> */}
          </CardHeader>
          <CardContent>
            {plantilla.hrefBase ? (
              <Link href={plantilla.hrefBase} passHref>
                <Button variant="outline" size="sm">
                  Acceder <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Próximamente <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  </section>
);


const SoporteExternoPage = () => {
  const [activeView, setActiveView] = useState<ActiveView>("main");
  const [selectedProgramaId, setSelectedProgramaId] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const viewParam = searchParams.get('view') as ActiveView | null;
    const programaIdParam = searchParams.get('programaId');

    if (viewParam) {
        setActiveView(viewParam);
    }
    if (programaIdParam) {
        setSelectedProgramaId(programaIdParam);
    }
  }, [searchParams]);


  const handleViewChange = (view: ActiveView) => {
      setActiveView(view);
      const currentSearchParams = new URLSearchParams(window.location.search);
      currentSearchParams.set('view', view);
      
      if (view === "acreditacion-institucional" || view === "snies") {
        setSelectedProgramaId(null); 
        currentSearchParams.delete('programaId');
      } else if (selectedProgramaId) {
         const programa = programasEducativosMock.find(p => p.id === selectedProgramaId);
         if (view === "acreditacion-pregrado" && programa && programa.nivel !== "Pregrado") {
            setSelectedProgramaId(null);
            currentSearchParams.delete('programaId');
         } else if (view === "acreditacion-posgrado" && programa && (programa.nivel !== "Maestría" && programa.nivel !== "Doctorado")) {
             setSelectedProgramaId(null);
             currentSearchParams.delete('programaId');
         } else if(selectedProgramaId){
            currentSearchParams.set('programaId', selectedProgramaId);
         }
      } else {
        currentSearchParams.delete('programaId');
      }
      // Actualizar la URL sin recargar la página completamente
      window.history.pushState({}, '', `${window.location.pathname}?${currentSearchParams.toString()}`);
  };

  const programasDisponibles = useMemo(() => {
    if (activeView === "acreditacion-pregrado") {
      return programasEducativosMock.filter(p => p.nivel === "Pregrado");
    }
    if (activeView === "acreditacion-posgrado") {
      return programasEducativosMock.filter(p => p.nivel === "Maestría" || p.nivel === "Doctorado");
    }
    if (activeView === "renovacion") { 
        return programasEducativosMock;
    }
    return []; 
  }, [activeView]);

  const handleProgramaChange = (programaIdValue: string) => {
    const newSelectedProgramaId = programaIdValue === "placeholder_option" ? null : programaIdValue;
    setSelectedProgramaId(newSelectedProgramaId);

    const currentSearchParams = new URLSearchParams(window.location.search);
    if (newSelectedProgramaId) {
        currentSearchParams.set('programaId', newSelectedProgramaId);
    } else {
        currentSearchParams.delete('programaId');
    }
    window.history.pushState({}, '', `${window.location.pathname}?${currentSearchParams.toString()}`);
  };

  const selectedProgramaNombre = programasEducativosMock.find(p => p.id === selectedProgramaId)?.nombre;
  const isProgramaSelectorVisible = activeView === "acreditacion-pregrado" || activeView === "acreditacion-posgrado" || activeView === "renovacion";


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Soporte para Procesos Externos
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6 mb-8">
        Genera información y estructuras de datos requeridas por entes externos como CNA y CONACES.
      </p>

        <div className="flex flex-wrap items-end gap-4 mb-8 p-4 border rounded-lg bg-card">
            {isProgramaSelectorVisible && (
                 <div className="flex-grow">
                    <Label htmlFor="programa-select">
                        Selecciona un Programa Académico
                        {activeView === "acreditacion-pregrado" && " (Solo Pregrado)"}
                        {activeView === "acreditacion-posgrado" && " (Solo Maestría/Doctorado)"}
                    </Label>
                    <Select
                        onValueChange={handleProgramaChange}
                        value={selectedProgramaId || "placeholder_option"}
                    >
                        <SelectTrigger id="programa-select" className="w-full md:w-[350px] mt-1">
                            <SelectValue placeholder="Selecciona un programa..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="placeholder_option" disabled>Selecciona un programa...</SelectItem>
                            {programasDisponibles.map(programa => (
                                <SelectItem key={programa.id} value={programa.id}>
                                    {programa.nombre} ({programa.nivel})
                                </SelectItem>
                            ))}
                            {programasDisponibles.length === 0 && (activeView === "acreditacion-pregrado" || activeView === "acreditacion-posgrado") && (
                                <SelectItem value="no-programas" disabled>
                                    {activeView === "acreditacion-pregrado" ? "No hay programas de pregrado" : "No hay programas de maestría/doctorado"}
                                </SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                </div>
            )}

            <div className="flex gap-2 flex-wrap">
                 <Button onClick={() => handleViewChange("acreditacion-pregrado")} variant={activeView === "acreditacion-pregrado" ? "default" : "outline"}>
                    ACREDITACIÓN CNA (PREGRADO)
                </Button>
                <Button onClick={() => handleViewChange("acreditacion-posgrado")} variant={activeView === "acreditacion-posgrado" ? "default" : "outline"}>
                    ACREDITACIÓN CNA (POSGRADO)
                </Button>
                 <Button onClick={() => handleViewChange("acreditacion-institucional")} variant={activeView === "acreditacion-institucional" ? "default" : "outline"}>
                    ACREDITACIÓN INSTITUCIONAL
                </Button>
                <Button onClick={() => handleViewChange("renovacion")} variant={activeView === "renovacion" ? "default" : "outline"}>
                    RENOVACIÓN RC (CONACES)
                </Button>
                <Button onClick={() => handleViewChange("snies")} variant={activeView === "snies" ? "default" : "outline"}>
                    SNIES
                </Button>
                {activeView !== 'main' && (
                    <Button variant="secondary" onClick={() => { handleViewChange("main"); setSelectedProgramaId(null);}}>
                      <ArrowLeft className="mr-2 h-4 w-4" /> Volver
                    </Button>
                )}
            </div>
        </div>

        {selectedProgramaId && isProgramaSelectorVisible && (
            <div className="mb-6 p-3 bg-primary/10 text-primary border border-primary/30 rounded-md">
                <p className="font-semibold">
                    Proceso para el programa: <span className="underline">{selectedProgramaNombre || selectedProgramaId}</span>
                </p>
            </div>
        )}

      {activeView === "acreditacion-pregrado" && <AcreditacionPregradoView selectedProgramaId={selectedProgramaId} />}
      {activeView === "acreditacion-posgrado" && <AcreditacionPosgradoView selectedProgramaId={selectedProgramaId} />}
      {activeView === "acreditacion-institucional" && <AcreditacionInstitucionalView />}
      {activeView === "renovacion" && <RenovacionView selectedProgramaId={selectedProgramaId} />}
      {activeView === "snies" && <SniesView />}


        {activeView === "main" && (
             <div className="mt-12 text-center p-6 border rounded-lg bg-card">
                <p className="text-muted-foreground">
                    Por favor, selecciona un proceso y, si es necesario, un programa académico para continuar.
                </p>
             </div>
         )}
    </div>
  );
};

export default SoporteExternoPage;

    
