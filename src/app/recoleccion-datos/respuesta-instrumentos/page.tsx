
"use client";

import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Mock data - replace with actual data fetching based on user role and cycle
const ciclosEvaluacionMock = [
  { id: "ciclo1", nombre: "Autoevaluación 2024-I", descripcion: "Proceso de autoevaluación semestral.", estado: "Activo" },
  { id: "ciclo3", nombre: "Evaluación Docente 2024-I", descripcion: "Evaluación de desempeño docente.", estado: "Activo" },
];

const instrumentosMock = [
  { id: "inst1", cicloId: "ciclo1", nombre: "Encuesta de Satisfacción Estudiantil", funcionSustantiva: "Bienestar Universitario", descripcion: "Opinión sobre servicios de bienestar.", preguntas: [
      { id: "p1", texto: "¿Cómo califica la calidad de los servicios de cafetería?", tipo: "escala", opciones: ["1", "2", "3", "4", "5"], criterioId: "crit-b1" },
      { id: "p2", texto: "¿Qué tan efectivos son los canales de comunicación de bienestar?", tipo: "seleccion", opciones: ["Muy efectivos", "Efectivos", "Poco efectivos", "Inefectivos"], criterioId: "crit-b2" },
      { id: "p3", texto: "Sugerencias para mejorar los servicios deportivos:", tipo: "texto", criterioId: "crit-b3" },
    ] },
  { id: "inst2", cicloId: "ciclo3", nombre: "Evaluación Desempeño Docente por Estudiantes", funcionSustantiva: "Docencia", descripcion: "Evalúa a tus profesores.", preguntas: [
      { id: "p4", texto: "El docente demuestra dominio del tema:", tipo: "escala", opciones: ["1", "2", "3", "4", "5"], criterioId: "crit-d1" },
      { id: "p5", texto: "La metodología de enseñanza es adecuada:", tipo: "escala", opciones: ["1", "2", "3", "4", "5"], criterioId: "crit-d2" },
      { id: "p6", texto: "Observaciones sobre la puntualidad y cumplimiento:", tipo: "texto", criterioId: "crit-d3" },
    ] },
];

// Simular usuario logueado y sus roles/afiliaciones (cambiar según la lógica real)
const currentUser = {
    id: "usr3",
    rol: "Estudiante",
    programaId: "prog2",
};

interface Respuesta {
    preguntaId: string;
    valor: string | number | null; // Ajustar según el tipo de respuesta
    criterioId?: string; // Para vincular al modelo
    funcionSustantiva?: string; // Para vincular a la función
}

const RespuestaInstrumentosPage = () => {
  const [cicloSeleccionado, setCicloSeleccionado] = useState<string>("--PLACEHOLDER--");
  const [instrumentosDisponibles, setInstrumentosDisponibles] = useState<any[]>([]); // Tipar correctamente
  const [instrumentoActivo, setInstrumentoActivo] = useState<any | null>(null); // Tipar correctamente
  const [respuestas, setRespuestas] = useState<Record<string, Respuesta>>({}); // { [preguntaId]: Respuesta }

  // Filtrar ciclos e instrumentos disponibles para el usuario actual (simulado)
  useEffect(() => {
    // Aquí iría la lógica para determinar qué ciclos e instrumentos aplican al usuario
    // Por ahora, solo mostramos los instrumentos activos de los ciclos activos
    const ciclosActivos = ciclosEvaluacionMock.filter(c => c.estado === "Activo");
    const instrumentosUsuario = instrumentosMock.filter(inst =>
      ciclosActivos.some(c => c.id === inst.cicloId)
      // Aquí añadir más filtros si es necesario (ej: por rol, programa)
    );
    setInstrumentosDisponibles(instrumentosUsuario);
  }, []);

  const handleSelectInstrumento = (instrumentoId: string) => {
    const instrumento = instrumentosDisponibles.find(inst => inst.id === instrumentoId);
    setInstrumentoActivo(instrumento || null);
    // Resetear respuestas al cambiar de instrumento
    setRespuestas({});
  };

  const handleRespuestaChange = (preguntaId: string, valor: string | number | null, criterioId?: string, funcionSustantiva?: string) => {
    setRespuestas(prev => ({
      ...prev,
      [preguntaId]: { preguntaId, valor, criterioId, funcionSustantiva },
    }));
  };

  const handleSubmit = () => {
     if (!instrumentoActivo) return;
     console.log("Enviando respuestas para el instrumento:", instrumentoActivo.nombre);
     console.log("Respuestas:", Object.values(respuestas));
     // Aquí iría la lógica para guardar las respuestas en la base de datos
     // Asociar respuestas al ciclo, instrumento, usuario, criterio, función sustantiva
     alert("Respuestas enviadas (simulado).");
     setInstrumentoActivo(null); // Volver a la lista
     setRespuestas({});
  };

  const renderPregunta = (pregunta: any) => { // Tipar pregunta correctamente
    const respuestaActual = respuestas[pregunta.id]?.valor;

    switch (pregunta.tipo) {
      case "escala":
        return (
          <div className="mb-4">
            <Label className="font-medium">{pregunta.texto}</Label>
            <RadioGroup
              value={respuestaActual?.toString() || ""}
              onValueChange={(value) => handleRespuestaChange(pregunta.id, value, pregunta.criterioId, instrumentoActivo?.funcionSustantiva)}
              className="flex space-x-4 mt-2"
            >
              {pregunta.opciones.filter((opcion: string) => opcion && opcion.trim() !== "").map((opcion: string) => (
                <div key={opcion} className="flex items-center space-x-2">
                  <RadioGroupItem value={opcion} id={`${pregunta.id}-${opcion}`} />
                  <Label htmlFor={`${pregunta.id}-${opcion}`}>{opcion}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        );
      case "seleccion":
         return (
          <div className="mb-4">
            <Label className="font-medium">{pregunta.texto}</Label>
             <Select
               value={respuestaActual?.toString() || "--PLACEHOLDER--"}
               onValueChange={(value) => handleRespuestaChange(pregunta.id, value === "--PLACEHOLDER--" ? null : value, pregunta.criterioId, instrumentoActivo?.funcionSustantiva)}
               required
             >
               <SelectTrigger className="w-full mt-2">
                 <SelectValue placeholder="Selecciona una opción" />
               </SelectTrigger>
               <SelectContent>
                <SelectItem value="--PLACEHOLDER--" disabled>Selecciona una opción</SelectItem>
                 {pregunta.opciones.filter((opcion: string) => opcion && opcion.trim() !== "").map((opcion: string) => (
                   <SelectItem key={opcion} value={opcion}>
                     {opcion}
                   </SelectItem>
                 ))}
               </SelectContent>
             </Select>
           </div>
        );
      case "texto":
        return (
          <div className="mb-4">
            <Label htmlFor={pregunta.id} className="font-medium">{pregunta.texto}</Label>
            <Textarea
              id={pregunta.id}
              value={respuestaActual?.toString() || ""}
              onChange={(e) => handleRespuestaChange(pregunta.id, e.target.value, pregunta.criterioId, instrumentoActivo?.funcionSustantiva)}
              className="mt-2"
              rows={3}
            />
          </div>
        );
      default:
        return <p>Tipo de pregunta no soportado: {pregunta.tipo}</p>;
    }
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">
        Responder Instrumentos de Evaluación
      </h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">
        Completa las encuestas y formularios asignados para los ciclos de evaluación activos.
      </p>

      {!instrumentoActivo ? (
        // Lista de Instrumentos Disponibles
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {instrumentosDisponibles.length > 0 ? (
            instrumentosDisponibles.map((inst) => (
              <Card key={inst.id}>
                <CardHeader>
                  <CardTitle>{inst.nombre}</CardTitle>
                   <CardDescription>
                      Función: {inst.funcionSustantiva} <br/>
                      {inst.descripcion}
                   </CardDescription>
                </CardHeader>
                 <CardFooter>
                  <Button onClick={() => handleSelectInstrumento(inst.id)}>Responder</Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <p className="col-span-full text-center text-muted-foreground">No tienes instrumentos pendientes por responder.</p>
          )}
        </div>
      ) : (
        // Formulario del Instrumento Activo
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>{instrumentoActivo.nombre}</CardTitle>
             <CardDescription>
                 Función Sustantiva: {instrumentoActivo.funcionSustantiva} <br/>
                 {instrumentoActivo.descripcion}
             </CardDescription>
          </CardHeader>
          <CardContent>
            <form>
              {instrumentoActivo.preguntas.map((pregunta: any) => ( // Tipar pregunta
                <div key={pregunta.id} className="border-b py-4 last:border-b-0">
                  {renderPregunta(pregunta)}
                </div>
              ))}
            </form>
          </CardContent>
           <CardFooter className="flex justify-between">
             <Button variant="outline" onClick={() => setInstrumentoActivo(null)}>Volver a la lista</Button>
             <Button onClick={handleSubmit}>Enviar Respuestas</Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default RespuestaInstrumentosPage;

    