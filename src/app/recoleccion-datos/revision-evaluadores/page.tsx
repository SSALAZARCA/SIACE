
"use client";

import { File as FileIcon } from "lucide-react";
import { useState, useEffect } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label"; // Import Label
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Mock data - replace with actual data fetching based on evaluator assignment
const ciclosEvaluacionMock = [
  { id: "ciclo1", nombre: "Autoevaluación 2024-I" },
];

const programasEducativosMock = [
  { id: "prog1", nombre: "Ingeniería de Sistemas" },
   { id: "prog2", nombre: "Maestría en Seguridad y Defensa" },
];

const criteriosIndicadoresMock = [
  { id: "crit-d1", nombre: "Dominio del tema (Docencia)", funcionSustantiva: "Docencia", descripcion: "Evalúa si el docente muestra conocimiento profundo..." },
  { id: "crit-d2", nombre: "Metodología de enseñanza (Docencia)", funcionSustantiva: "Docencia", descripcion: "Coherencia entre métodos y resultados..." },
  { id: "crit-i1", nombre: "Publicaciones Indexadas (Investigación)", funcionSustantiva: "Investigación", descripcion: "Número de publicaciones en bases de datos..." },
  { id: "crit-e1", nombre: "Impacto Proyecto Social ABC (Extensión)", funcionSustantiva: "Extensión", descripcion: "Mide el impacto social del proyecto ABC..." },
];

// Supongamos que estas son las asignaciones del evaluador actual
const asignacionesEvaluadorMock = [
    { cicloId: "ciclo1", programaId: "prog1", criterioId: "crit-d1" },
    { cicloId: "ciclo1", programaId: "prog1", criterioId: "crit-i1" },
    { cicloId: "ciclo1", programaId: "prog2", criterioId: "crit-d2" },
];

// Mock de respuestas y evidencias (simular lo que el evaluador vería)
const respuestasMock = [
    { criterioId: "crit-d1", preguntaTexto: "El docente demuestra dominio...", valorPromedio: 4.5, comentarios: ["Muy bueno", "Excelente conocimiento"] },
    { criterioId: "crit-i1", preguntaTexto: "Número de publicaciones...", valorPromedio: 8, comentarios: [] },
];
const evidenciasMock = [
    { criterioId: "crit-d1", nombreArchivo: "Plan de asignatura XYZ", urlArchivo: "#" },
    { criterioId: "crit-i1", nombreArchivo: "Listado Publicaciones 2023", urlArchivo: "#" },
];

interface Hallazgo {
    criterioId: string;
    fortalezas: string;
    debilidades: string;
    valoracionGeneral: string; // Podría ser un select (Ej: Cumple, Cumple Parcialmente, No Cumple)
}

const RevisionEvaluadoresPage = () => {
  const [selectedCiclo, setSelectedCiclo] = useState<string>("--PLACEHOLDER--");
  const [selectedPrograma, setSelectedPrograma] = useState<string>("--PLACEHOLDER--");
  const [criteriosAsignados, setCriteriosAsignados] = useState<any[]>([]); // Tipar correctamente
  const [criterioSeleccionado, setCriterioSeleccionado] = useState<any | null>(null); // Tipar correctamente
  const [hallazgos, setHallazgos] = useState<Record<string, Hallazgo>>({}); // { [criterioId]: Hallazgo }

  // Filtrar criterios asignados basados en ciclo y programa seleccionados
  useEffect(() => {
    if (selectedCiclo !== "--PLACEHOLDER--" && selectedPrograma !== "--PLACEHOLDER--") {
      const asignacionesFiltradas = asignacionesEvaluadorMock.filter(
        a => a.cicloId === selectedCiclo && a.programaId === selectedPrograma
      );
      const criteriosIds = asignacionesFiltradas.map(a => a.criterioId);
      const criteriosParaEvaluar = criteriosIndicadoresMock.filter(c => criteriosIds.includes(c.id));
      setCriteriosAsignados(criteriosParaEvaluar);
       setCriterioSeleccionado(null); // Resetear criterio al cambiar filtro
       setHallazgos({}); // Resetear hallazgos
    } else {
      setCriteriosAsignados([]);
       setCriterioSeleccionado(null);
        setHallazgos({});
    }
  }, [selectedCiclo, selectedPrograma]);

  const handleSelectCriterio = (criterioId: string) => {
    const criterio = criteriosAsignados.find(c => c.id === criterioId);
    setCriterioSeleccionado(criterio || null);
     // Cargar hallazgos existentes si los hubiera (aquí simulado)
     const hallazgoExistente = hallazgos[criterioId];
     if (!hallazgoExistente) {
        setHallazgos(prev => ({
            ...prev,
            [criterioId]: { criterioId, fortalezas: "", debilidades: "", valoracionGeneral: "--PLACEHOLDER--" }
        }));
     }
  };

   const handleHallazgoChange = (field: keyof Omit<Hallazgo, 'criterioId'>, value: string) => { // Correctly type 'field'
     if (!criterioSeleccionado) return;
     const criterioId = criterioSeleccionado.id;
     setHallazgos(prev => ({
       ...prev,
       [criterioId]: {
         ...(prev[criterioId] || { criterioId }), // Mantener criterioId
         [field]: value,
       },
     }));
   };

   const handleSubmitHallazgos = () => {
    if (!criterioSeleccionado) return;
    const criterioId = criterioSeleccionado.id;
    const hallazgoActual = hallazgos[criterioId];
    console.log(`Guardando hallazgos para criterio: ${criterioSeleccionado.nombre}`);
    console.log(hallazgoActual);
    // Aquí iría la lógica para guardar los hallazgos en la base de datos
    alert("Hallazgos guardados (simulado).");
    // Opcional: Marcar criterio como revisado, etc.
   };


  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Interfaz de Revisión para Evaluadores
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Accede a la información y registra tus hallazgos para los criterios asignados.
      </p>

      {/* Filtros */}
      <div className="flex flex-wrap gap-4 mt-8">
        <div>
          <Label className="block text-sm font-medium leading-none pb-1">
            Selecciona Ciclo de Evaluación
          </Label>
          <Select onValueChange={setSelectedCiclo} value={selectedCiclo || "--PLACEHOLDER--"}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Selecciona un ciclo..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un ciclo...</SelectItem>
              {ciclosEvaluacionMock.filter(ciclo => ciclo.id && ciclo.id.trim() !== "").map(ciclo => (
                <SelectItem key={ciclo.id} value={ciclo.id}>{ciclo.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="block text-sm font-medium leading-none pb-1">
            Selecciona Programa Educativo
          </Label>
          <Select onValueChange={setSelectedPrograma} value={selectedPrograma || "--PLACEHOLDER--"} disabled={selectedCiclo === "--PLACEHOLDER--"}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Selecciona un programa..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="--PLACEHOLDER--" disabled>Selecciona un programa...</SelectItem>
              {programasEducativosMock.filter(prog => prog.id && prog.id.trim() !== "").map(prog => (
                // En un caso real, filtrar programas basados en el ciclo y asignación
                <SelectItem key={prog.id} value={prog.id}>{prog.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Área de Revisión */}
      {selectedCiclo !== "--PLACEHOLDER--" && selectedPrograma !== "--PLACEHOLDER--" && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Lista de Criterios Asignados */}
          <div className="md:col-span-1">
            <h2 className="text-xl font-semibold mb-4">Criterios/Indicadores Asignados</h2>
            {criteriosAsignados.length > 0 ? (
              <div className="space-y-2">
                {criteriosAsignados.map(criterio => (
                  <Button
                    key={criterio.id}
                    variant={criterioSeleccionado?.id === criterio.id ? "secondary" : "outline"}
                    className="w-full justify-start text-left h-auto py-2"
                    onClick={() => handleSelectCriterio(criterio.id)}
                  >
                    <div className="flex flex-col">
                      <span className="font-medium">{criterio.nombre}</span>
                      <span className="text-xs text-muted-foreground">{criterio.funcionSustantiva}</span>
                    </div>
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay criterios asignados para esta selección.</p>
            )}
          </div>

          {/* Detalle del Criterio Seleccionado */}
          <div className="md:col-span-2">
            {criterioSeleccionado ? (
              <Card>
                <CardHeader>
                  <CardTitle>{criterioSeleccionado.nombre}</CardTitle>
                  <CardDescription>
                     Función Sustantiva: <Badge variant="outline">{criterioSeleccionado.funcionSustantiva}</Badge> <br/>
                     {criterioSeleccionado.descripcion}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <h3 className="text-lg font-semibold mb-3">Información Asociada</h3>

                  {/* Mostrar Respuestas Consolidadas (Simulado) */}
                   <div className="mb-4 p-3 border rounded-md bg-muted/30">
                     <h4 className="font-medium mb-2 text-sm">Resultados de Instrumentos (Resumen)</h4>
                     {respuestasMock.filter(r => r.criterioId === criterioSeleccionado.id).map((r, i) => (
                        <div key={i} className="text-sm mb-1">
                            <p><strong>{r.preguntaTexto}</strong></p>
                            <p>Valoración Promedio: {r.valorPromedio || "N/A"}</p>
                            {r.comentarios.length > 0 && <p>Comentarios: {r.comentarios.join("; ")}</p>}
                        </div>
                     ))}
                     {respuestasMock.filter(r => r.criterioId === criterioSeleccionado.id).length === 0 && (
                        <p className="text-xs text-muted-foreground">No hay respuestas consolidadas disponibles para este criterio.</p>
                     )}
                   </div>

                  {/* Mostrar Evidencias Cargadas (Simulado) */}
                   <div className="mb-6 p-3 border rounded-md bg-muted/30">
                     <h4 className="font-medium mb-2 text-sm">Evidencias Cargadas</h4>
                      {evidenciasMock.filter(e => e.criterioId === criterioSeleccionado.id).map((e, i) => (
                        <Button key={i} variant="link" size="sm" asChild className="block p-0 h-auto mb-1">
                           <a href={e.urlArchivo} target="_blank" rel="noopener noreferrer">
                               <FileIcon className="mr-1 h-3 w-3" /> {e.nombreArchivo}
                           </a>
                       </Button>
                     ))}
                      {evidenciasMock.filter(e => e.criterioId === criterioSeleccionado.id).length === 0 && (
                         <p className="text-xs text-muted-foreground">No hay evidencias cargadas para este criterio.</p>
                     )}
                   </div>

                  {/* Formulario de Hallazgos del Evaluador */}
                   <div>
                     <h3 className="text-lg font-semibold mb-3">Registro de Hallazgos</h3>
                     <div className="space-y-4">
                        <div>
                            <Label htmlFor="fortalezas">Fortalezas Identificadas</Label>
                            <Textarea
                                id="fortalezas"
                                value={hallazgos[criterioSeleccionado.id]?.fortalezas || ""}
                                onChange={(e) => handleHallazgoChange("fortalezas", e.target.value)}
                                placeholder="Describe las fortalezas observadas..."
                                rows={3}
                            />
                        </div>
                        <div>
                            <Label htmlFor="debilidades">Debilidades u Oportunidades de Mejora</Label>
                            <Textarea
                                id="debilidades"
                                value={hallazgos[criterioSeleccionado.id]?.debilidades || ""}
                                onChange={(e) => handleHallazgoChange("debilidades", e.target.value)}
                                placeholder="Describe las debilidades o aspectos a mejorar..."
                                rows={3}
                            />
                        </div>
                        <div>
                             <Label htmlFor="valoracion">Valoración General</Label>
                             <Select
                                value={hallazgos[criterioSeleccionado.id]?.valoracionGeneral || "--PLACEHOLDER--"}
                                onValueChange={(value) => handleHallazgoChange("valoracionGeneral", value === "--PLACEHOLDER--" ? "" : value)}
                            >
                               <SelectTrigger id="valoracion">
                                 <SelectValue placeholder="Selecciona una valoración..." />
                               </SelectTrigger>
                               <SelectContent>
                                <SelectItem value="--PLACEHOLDER--" disabled>Selecciona una valoración...</SelectItem>
                                 <SelectItem value="Cumple Satisfactoriamente">Cumple Satisfactoriamente</SelectItem>
                                 <SelectItem value="Cumple Parcialmente">Cumple Parcialmente</SelectItem>
                                 <SelectItem value="No Cumple">No Cumple</SelectItem>
                                  <SelectItem value="No Aplica">No Aplica</SelectItem>
                               </SelectContent>
                             </Select>
                         </div>
                     </div>
                   </div>

                </CardContent>
                 <CardFooter>
                    <Button onClick={handleSubmitHallazgos}>Guardar Hallazgos del Criterio</Button>
                 </CardFooter>
              </Card>
            ) : (
              <div className="flex items-center justify-center h-full border rounded-lg bg-card p-6">
                <p className="text-muted-foreground">Selecciona un criterio de la lista para revisar.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RevisionEvaluadoresPage;

    