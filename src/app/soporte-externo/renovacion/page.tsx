
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Download, FileText, Link as LinkIcon, Sparkles } from "lucide-react"; // Renamed Link to avoid conflict
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useSearchParams } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { generarTextoSeccionRenovacion, type GenerarTextoRenovacionInput } from "@/ai/flows/generar-texto-renovacion-flow";


interface ProgramaEducativo {
  id: string;
  nombre: string;
  nivel?: "Pregrado" | "Especialización" | "Maestría" | "Doctorado" | "Educación Continuada";
  codigoSnies?: string;
  descripcion?: string;
  perfilEgreso?: string;
  justificacion?: string;
  fechaUltimaRenovacion?: string; 
  principalesHallazgosAutoevaluacion?: string[];
  objetivosEstrategicosInstitucionales?: string[];
  normativaInternaAplicable?: string;
  equipoTipicoRenovacion?: string;
  modificacionesPropuestasAnteriores?: string;
  recursosDestacados?: string;
  conveniosRelevantes?: string;
}

const programasEducativosMock: ProgramaEducativo[] = [
  {
    id: "prog1",
    nombre: "Ingeniería de Sistemas",
    nivel: "Pregrado",
    codigoSnies: "102345",
    descripcion: "Un programa enfocado en el desarrollo y gestión de sistemas de información y tecnologías computacionales, con énfasis en la innovación y el emprendimiento en el contexto militar y de defensa nacional.",
    perfilEgreso: "Profesionales capaces de diseñar, implementar y gestionar soluciones tecnológicas innovadoras para la defensa y seguridad, liderar proyectos de TI estratégicos y adaptarse a los cambios constantes del sector tecnológico militar.",
    justificacion: "La ingeniería de sistemas es fundamental para la modernización tecnológica de las Fuerzas Militares y la seguridad nacional. Este programa responde a la creciente demanda de expertos en TI con capacidades para enfrentar los desafíos de la transformación digital en el ámbito de la defensa, contribuyendo a la soberanía tecnológica del país.",
    fechaUltimaRenovacion: "2017-06-15",
    principalesHallazgosAutoevaluacion: ["Fortalecer la movilidad internacional de estudiantes en áreas de ciberdefensa y análisis de datos.", "Actualizar laboratorios de redes y simulación según las últimas tecnologías militares y estándares OTAN.", "Incrementar la participación de estudiantes en proyectos de investigación aplicada a la defensa y seguridad nacional.", "Mejorar la articulación con el sector productivo de defensa."],
    objetivosEstrategicosInstitucionales: ["Incrementar la producción científica de alto impacto en seguridad y defensa.", "Ampliar la oferta de programas posgraduales pertinentes para el sector defensa.", "Fortalecer la internacionalización del currículo y la movilidad académica con instituciones militares aliadas de referencia mundial."],
    normativaInternaAplicable: "Reglamento Estudiantil ESMIC (Acuerdo 010 de 2020), Política de Investigación ESMIC (Resolución 005 de 2021), Directiva Permanente de Ciberseguridad FF.MM. No. XXXX",
    equipoTipicoRenovacion: "Director del Programa de Ingeniería de Sistemas, Comité Curricular de Ingeniería, Oficina de Aseguramiento de la Calidad ESMIC, Representantes Docentes del área de Telemática y Sistemas, Representantes Estudiantiles de últimos semestres, un Egresado destacado en el sector defensa.",
    modificacionesPropuestasAnteriores: "En la renovación de 2017 se incluyó un nuevo énfasis en Ciberdefensa y se actualizaron 3 asignaturas del núcleo profesional para alinearlas con estándares OTAN y necesidades del COLCYT.",
    recursosDestacados: "Laboratorio de Redes CISCO con certificación militar, Laboratorio de Desarrollo de Software Seguro, Sala de Simulación de Ciberataques, Biblioteca con acceso a IEEE Xplore, ACM Digital Library y bases de datos especializadas de la OTAN y del Centro de Investigación de la Defensa (CID).",
    conveniosRelevantes: "Convenio de prácticas con CODALTEC, Convenio de movilidad con la West Point (EE.UU.), Convenio marco con la Escuela Superior de Guerra de Colombia para proyectos conjuntos."
  },
  {
    id: "prog2",
    nombre: "Maestría en Seguridad y Defensa",
    nivel: "Maestría",
    codigoSnies: "501234",
    descripcion: "Forma expertos en el análisis y gestión de la seguridad y defensa nacional, con una perspectiva integral y estratégica, capaces de proponer soluciones innovadoras a los desafíos contemporáneos en el ámbito militar y de seguridad, con un enfoque en la investigación aplicada.",
    perfilEgreso: "Magísteres con competencias para liderar estrategias de seguridad en ámbitos públicos y privados relacionados con la defensa, generar conocimiento en el campo de la seguridad hemisférica y asesorar en la toma de decisiones de alto nivel estratégico en el contexto nacional e internacional.",
    justificacion: "La maestría responde a la necesidad imperante de profesionales altamente calificados para enfrentar los complejos y cambiantes desafíos de seguridad y defensa del siglo XXI, tanto a nivel nacional como regional, con un enfoque en la doctrina militar contemporánea y la investigación rigurosa para la toma de decisiones.",
    fechaUltimaRenovacion: "2019-03-10",
    principalesHallazgosAutoevaluacion: ["Aumentar la participación de egresados en eventos académicos internacionales de la OTAN y centros de pensamiento reconocidos.", "Mejorar la visibilidad internacional de las investigaciones del programa en publicaciones especializadas en defensa (Scopus/WoS).", "Fomentar la publicación conjunta entre docentes y estudiantes en revistas de alto impacto (Q1/Q2).", "Fortalecer la segunda lengua en los estudiantes."],
    objetivosEstrategicosInstitucionales: ["Consolidar alianzas estratégicas con organismos internacionales de seguridad y defensa como la Junta Interamericana de Defensa (JID).", "Fomentar la investigación interdisciplinaria en temas de seguridad multidimensional y ciberdefensa aplicada al sector.", "Promover la participación de los egresados en la formulación de políticas públicas de seguridad y defensa nacional y regional."],
    normativaInternaAplicable: "Reglamento de Posgrados ESMIC (Acuerdo 005 de 2019), Política de Propiedad Intelectual ESMIC (Resolución 002 de 2018), Lineamientos de Investigación del Comando General de las Fuerzas Militares y el Ministerio de Defensa.",
    equipoTipicoRenovacion: "Coordinador de la Maestría, Comité de Investigaciones de la Facultad de Estudios Superiores, Docentes del Claustro con grado de Doctor, Representante de Egresados destacados en el sector defensa, un representante de COLCIENCIAS (ahora Minciencias) como observador.",
    modificacionesPropuestasAnteriores: "En la última renovación se incorporó un módulo electivo sobre Ciberdefensa Estratégica y se actualizaron los contenidos del seminario de investigación con enfoque en metodologías aplicadas a estudios de seguridad y defensa.",
    recursosDestacados: "Acceso a bases de datos especializadas en seguridad (Jane's Defence, Stratfor, RAND Corporation), Sala de Simulación Estratégica y Juegos de Guerra 'Valhalla', Convenios con centros de pensamiento internacionales como el IISS y CSIS.",
    conveniosRelevantes: "Convenio con el Centro William J. Perry para Estudios Hemisféricos de Defensa (EE.UU.), Memorando de Entendimiento con la Escuela Superior de Guerra de Brasil para intercambio académico y proyectos de investigación conjuntos."
  },
];

const condicionesCalidad = [
  "Denominación del Programa",
  "Justificación del Programa",
  "Aspectos Curriculares",
  "Organización de las Actividades Académicas y Proceso Formativo",
  "Investigación, Innovación y/o Creación Artística y Cultural",
  "Relación con el Sector Externo",
  "Profesores",
  "Medios Educativos",
  "Infraestructura Física y Tecnológica",
];

const RenovacionPage = () => {
  const [isGeneratingGlobal, setIsGeneratingGlobal] = useState(false);
  const [isGeneratingIA, setIsGeneratingIA] = useState<Record<string, boolean>>({});
  const searchParams = useSearchParams();
  const programaId = searchParams.get('programaId');
  const [selectedPrograma, setSelectedPrograma] = useState<ProgramaEducativo | null>(null);
  const { toast } = useToast();

  // Estados para cada sección del documento maestro
  const [contextoSolicitud, setContextoSolicitud] = useState("");
  const [presentacionNormativa, setPresentacionNormativa] = useState("");
  const [presentacionEquipos, setPresentacionEquipos] = useState("");
  const [presentacionFortalezas, setPresentacionFortalezas] = useState("");
  const [presentacionModificaciones, setPresentacionModificaciones] = useState("");
  const [presentacionVigencia, setPresentacionVigencia] = useState("");
  const [justificacionPrograma, setJustificacionPrograma] = useState("");
  const [condicionesContenido, setCondicionesContenido] = useState<Record<string, string>>({});
  const [infoInstitucional, setInfoInstitucional] = useState("");
  const [detalleModificaciones, setDetalleModificaciones] = useState("");
  const [justificacionModificacionesProg, setJustificacionModificacionesProg] = useState("");
  const [presupuestoSostenibilidad, setPresupuestoSostenibilidad] = useState("");
  const [presupuestoProyeccion, setPresupuestoProyeccion] = useState("");
  const [listaAnexos, setListaAnexos] = useState("");


  useEffect(() => {
    const programaEncontrado = programasEducativosMock.find(p => p.id === programaId);
    setSelectedPrograma(programaEncontrado || null);

    if (!programaEncontrado) {
      setContextoSolicitud("");
      setPresentacionNormativa("");
      setPresentacionEquipos("");
      setPresentacionFortalezas("");
      setPresentacionModificaciones("");
      setPresentacionVigencia("");
      setJustificacionPrograma("");
      setCondicionesContenido({});
      setInfoInstitucional("");
      setDetalleModificaciones("");
      setJustificacionModificacionesProg("");
      setPresupuestoSostenibilidad("");
      setPresupuestoProyeccion("");
      setListaAnexos("");
    }
  }, [programaId]);


  const crearHandlerIA = useCallback(async (
    fieldName: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    if (!selectedPrograma) {
      toast({ title: "Seleccione un Programa", description: `Por favor, seleccione un programa para obtener una sugerencia para "${fieldName}".`, variant: "destructive" });
      return;
    }

    setIsGeneratingIA(prev => ({ ...prev, [fieldName]: true }));
    
    try {
      const input: GenerarTextoRenovacionInput = {
        nombreSeccion: fieldName,
        programa: { // Asegurarse de que todos los campos esperados por el schema estén aquí
          id: selectedPrograma.id,
          nombre: selectedPrograma.nombre || "N/A",
          nivel: selectedPrograma.nivel || "N/A",
          codigoSnies: selectedPrograma.codigoSnies || "N/A",
          descripcion: selectedPrograma.descripcion || "N/A",
          perfilEgreso: selectedPrograma.perfilEgreso || "N/A",
          justificacion: selectedPrograma.justificacion || "N/A",
          fechaUltimaRenovacion: selectedPrograma.fechaUltimaRenovacion || "N/A",
          principalesHallazgosAutoevaluacion: selectedPrograma.principalesHallazgosAutoevaluacion || [],
          objetivosEstrategicosInstitucionales: selectedPrograma.objetivosEstrategicosInstitucionales || [],
          normativaInternaAplicable: selectedPrograma.normativaInternaAplicable || "N/A",
          equipoTipicoRenovacion: selectedPrograma.equipoTipicoRenovacion || "N/A",
          modificacionesPropuestasAnteriores: selectedPrograma.modificacionesPropuestasAnteriores || "N/A",
          recursosDestacados: selectedPrograma.recursosDestacados || "N/A",
          conveniosRelevantes: selectedPrograma.conveniosRelevantes || "N/A",
        }
      };
      
      const response = await generarTextoSeccionRenovacion(input);
      setter(response.textoGenerado);
      toast({ title: `Sugerencia para "${fieldName}" Generada`, description: `Se ha poblado el campo "${fieldName}" con una sugerencia de IA. Por favor, revísala y ajústala.` });
    } catch (error) {
      console.error(`Error generando texto para ${fieldName}:`, error);
      toast({ title: "Error de IA", description: `No se pudo generar la sugerencia para "${fieldName}". Intenta de nuevo.`, variant: "destructive" });
      // Opcionalmente, rellenar con un mensaje de error o placeholder en el setter
      setter(`Error al generar contenido para esta sección. Por favor, inténtelo de nuevo o redacte manualmente. Detalles del error: ${(error as Error).message}`);
    } finally {
      setIsGeneratingIA(prev => ({ ...prev, [fieldName]: false }));
    }
  }, [selectedPrograma, toast]);


  const handleSugerirContextoIA = useCallback(() => crearHandlerIA("Contexto de la solicitud y motivos", setContextoSolicitud), [crearHandlerIA]);
  const handleSugerirNormativaIA = useCallback(() => crearHandlerIA("Marco Normativo Aplicable", setPresentacionNormativa), [crearHandlerIA]);
  const handleSugerirEquiposIA = useCallback(() => crearHandlerIA("Equipos de Trabajo Involucrados", setPresentacionEquipos), [crearHandlerIA]);
  const handleSugerirFortalezasIA = useCallback(() => crearHandlerIA("Principales Fortalezas Consolidadas", setPresentacionFortalezas), [crearHandlerIA]);
  const handleSugerirModificacionesPresentacionIA = useCallback(() => crearHandlerIA("Modificaciones al Registro y Justificaciones (Presentación)", setPresentacionModificaciones), [crearHandlerIA]);
  const handleSugerirVigenciaIA = useCallback(() => crearHandlerIA("Periodo de Vigencia y Rangos de Sistematización", setPresentacionVigencia), [crearHandlerIA]);
  const handleSugerirJustificacionIA = useCallback(() => crearHandlerIA("Justificación del Programa", setJustificacionPrograma), [crearHandlerIA]);
  const handleSugerirInfoInstitucionalIA = useCallback(() => crearHandlerIA("Articulación con el concepto favorable de condiciones institucionales", setInfoInstitucional), [crearHandlerIA]);
  const handleSugerirDetalleModificacionesIA = useCallback(() => crearHandlerIA("Descripción detallada de cada modificación", setDetalleModificaciones), [crearHandlerIA]);
  const handleSugerirJustificacionModificacionesProgIA = useCallback(() => crearHandlerIA("Justificación de cada modificación", setJustificacionModificacionesProg), [crearHandlerIA]);
  const handleSugerirPresupuestoSostenibilidadIA = useCallback(() => crearHandlerIA("Demostración de sostenibilidad y comportamiento presupuestal", setPresupuestoSostenibilidad), [crearHandlerIA]);
  const handleSugerirPresupuestoProyeccionIA = useCallback(() => crearHandlerIA("Proyección de viabilidad e inversiones futuras", setPresupuestoProyeccion), [crearHandlerIA]);
  const handleSugerirListaAnexosIA = useCallback(() => crearHandlerIA("Listado de Anexos Clave", setListaAnexos), [crearHandlerIA]);

  const handleSugerirContenidoCondicionIA = useCallback((conditionName: string) => {
     {/* @ts-expect-error pre-existing */}
     crearHandlerIA(conditionName, (value: string) => setCondicionesContenido(prev => ({ ...prev, [conditionName]: value })))();
  }, [crearHandlerIA]);
  
  const renderFieldWithIAButton = useCallback((
    label: string,
    id: string,
    value: string,
    onChange: (value: string) => void,
    onAISuggest: (() => void) | undefined,
    placeholder: string,
    rows: number = 5
  ) => {
    return (
      <div className="mb-3">
        <Label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</Label>
        <Textarea
          id={id}
          placeholder={placeholder}
          rows={rows}
          disabled={!programaId || !selectedPrograma || isGeneratingIA[label]}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="shadow-sm focus:ring-primary focus:border-primary mt-1 block w-full sm:text-sm border-gray-300 rounded-md"
        />
        {onAISuggest && (
            <Button
            type="button"
            onClick={onAISuggest}
            disabled={!programaId || !selectedPrograma || isGeneratingIA[label]}
            size="sm"
            variant="outline"
            className="mt-2 text-xs"
            >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" /> 
            {isGeneratingIA[label] ? "Generando..." : "Sugerir con IA"}
            </Button>
        )}
      </div>
    );
  }, [programaId, selectedPrograma, isGeneratingIA]);

  const renderConditionSection = useCallback((conditionName: string) => {
    const isJustificacion = conditionName === "Justificación del Programa";
    const contentValue = isJustificacion ? justificacionPrograma : (condicionesContenido[conditionName] || "");
    const setContentFunction = isJustificacion ? setJustificacionPrograma : (value: string) => setCondicionesContenido(prev => ({ ...prev, [conditionName]: value }));
    
    let aiSuggestHandler;
    if (isJustificacion) {
      aiSuggestHandler = handleSugerirJustificacionIA;
    } else {
      aiSuggestHandler = () => handleSugerirContenidoCondicionIA(conditionName);
    }

    if (conditionName === "Denominación del Programa") return null; 

    return (
      <Collapsible key={conditionName} className="mb-4 border border-gray-200 p-4 rounded-md bg-white shadow">
        <CollapsibleTrigger className="flex justify-between items-center w-full text-left font-medium text-gray-700 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed" disabled={!programaId || !selectedPrograma}>
          <span>{conditionName}</span>
          <span className="text-sm text-muted-foreground">{(!programaId || !selectedPrograma) ? "[Selecciona Programa]" : "[+/-]"}</span>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 pt-3 border-t border-gray-200">
          {renderFieldWithIAButton(
            `Descripción y evidencia del cumplimiento y evolución de la condición:`,
            `desc-${conditionName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, '')}`,
            contentValue,
            setContentFunction,
            aiSuggestHandler,
            `Detalles sobre ${conditionName}...`,
            isJustificacion ? 8 : 5
          )}
          <div className="mt-3">
            <Button variant="outline" size="sm" asChild disabled={!programaId || !selectedPrograma}>
              <Link href={`/gestion-documental?filtro=renovacion&condicion=${encodeURIComponent(conditionName)}&programaId=${programaId || ''}`}>
                <LinkIcon className="mr-2 h-4 w-4" /> Vincular/Ver Documentos de Soporte
              </Link>
            </Button>
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }, [programaId, selectedPrograma, justificacionPrograma, condicionesContenido, handleSugerirJustificacionIA, handleSugerirContenidoCondicionIA, renderFieldWithIAButton]);

  const handleGenerateDocumentoMaestro = () => {
    if (!selectedPrograma) {
      toast({ title: "Seleccione un Programa", description: "Por favor, seleccione un programa para compilar el documento.", variant: "destructive"});
      return;
    }
    setIsGeneratingGlobal(true);
    
    let htmlContent = `
    <html>
      <head>
        <title>Documento Maestro - Renovación RC: ${selectedPrograma.nombre || 'Programa'}</title>
        <style>
          body { font-family: 'Times New Roman', Times, serif; margin: 2cm; line-height: 1.5; font-size: 12pt; }
          h1 { color: #000000; font-size: 16pt; font-weight: bold; text-align: center; margin-bottom: 20px; }
          h2 { color: #000000; font-size: 14pt; font-weight: bold; margin-top: 24px; margin-bottom: 12px; border-bottom: 1px solid #000000; padding-bottom: 4px;}
          h3 { color: #000000; font-size: 12pt; font-weight: bold; margin-top: 18px; margin-bottom: 8px; }
          p { margin-bottom: 12px; text-align: justify; }
          ul { padding-left: 40px; margin-bottom: 12px; }
          li { margin-bottom: 6px; }
          .page-break { page-break-after: always; }
          .indent { text-indent: 1.25cm; margin-bottom: 12px; text-align: justify; }
          .table-of-contents { margin-bottom: 2cm; }
          .table-of-contents h2 { border-bottom: none; text-align: center; }
          .table-of-contents ul { list-style-type: none; padding-left: 0; }
          .table-of-contents li { margin-bottom: 8px; }
          .table-of-contents a { text-decoration: none; color: black; }
          .table-of-contents .level-1 { margin-left: 0; font-weight: bold; }
          .table-of-contents .level-2 { margin-left: 1.25cm; }
          .table-of-contents .level-3 { margin-left: 2.5cm; font-style: italic; }
        </style>
      </head>
      <body>`;
      
    htmlContent += `<h1>DOCUMENTO MAESTRO PARA LA RENOVACIÓN DEL REGISTRO CALIFICADO</h1>`;
    htmlContent += `<p style="text-align:center;"><strong>PROGRAMA:</strong> ${selectedPrograma.nombre.toUpperCase()}</p>`;
    htmlContent += `<p style="text-align:center;"><strong>NIVEL:</strong> ${selectedPrograma.nivel?.toUpperCase() || 'N/A'}</p>`;
    htmlContent += `<p style="text-align:center;"><strong>CÓDIGO SNIES:</strong> ${selectedPrograma.codigoSnies || 'N/A'}</p>`;
    htmlContent += `<p style="text-align:center;"><strong>INSTITUCIÓN:</strong> ESCUELA MILITAR DE CADETES GENERAL JOSÉ MARÍA CÓRDOVA</p>`;
    htmlContent += `<p style="text-align:center;"><strong>FECHA DE ELABORACIÓN:</strong> ${format(new Date(), "PPP", { locale: es })}</p>`;
    
    htmlContent += `<div class="page-break"></div>`;
    
    // Table of Contents
    htmlContent += `<div class="table-of-contents">`;
    htmlContent += `<h2>TABLA DE CONTENIDO</h2>`;
    htmlContent += `<ul>`;
    htmlContent += `<li class="level-1"><a href="#presentacion">1. PRESENTACIÓN</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presentacion-contexto">1.1. Contexto de la solicitud y motivos que la sustentan</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presentacion-normativa">1.2. Marco Normativo Aplicable al Programa</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presentacion-equipos">1.3. Equipos de Trabajo Involucrados en la Preparación del Documento</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presentacion-fortalezas">1.4. Principales Fortalezas Consolidadas por el Programa</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presentacion-modificaciones">1.5. Modificaciones al Registro Calificado (si aplica) y Justificaciones</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presentacion-vigencia">1.6. Periodo de Vigencia Solicitado y Rangos de Sistematización de la Información</a></li>`;
    htmlContent += `<li class="level-1"><a href="#condiciones">2. CONDICIONES DE CALIDAD DEL PROGRAMA (DECRETO 1330 DE 2019)</a></li>`;
    condicionesCalidad.forEach((cond, index) => {
       htmlContent += `<li class="level-2"><a href="#condicion-${index + 1}">2.${index + 1}. ${cond}</a></li>`;
    });
    htmlContent += `<li class="level-1"><a href="#institucional">3. INFORMACIÓN INSTITUCIONAL (DECRETO 529 DE 2024)</a></li>`;
    htmlContent += `<li class="level-2"><a href="#institucional-articulacion">3.1. Articulación del programa con el concepto favorable de condiciones institucionales</a></li>`;
    htmlContent += `<li class="level-1"><a href="#modificaciones-detalle">4. DETALLE DE MODIFICACIONES AL REGISTRO CALIFICADO (SI APLICA)</a></li>`;
    htmlContent += `<li class="level-2"><a href="#modificaciones-detalle-desc">4.1. Descripción detallada de cada modificación propuesta</a></li>`;
    htmlContent += `<li class="level-2"><a href="#modificaciones-detalle-just">4.2. Justificación de cada modificación propuesta</a></li>`;
    htmlContent += `<li class="level-1"><a href="#presupuesto">5. INFORMACIÓN PRESUPUESTAL Y VIABILIDAD FINANCIERA DEL PROGRAMA</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presupuesto-sostenibilidad">5.1. Demostración de la sostenibilidad del programa y comportamiento presupuestal</a></li>`;
    htmlContent += `<li class="level-2"><a href="#presupuesto-proyeccion">5.2. Proyección de la viabilidad financiera del programa e inversiones futuras</a></li>`;
    htmlContent += `<li class="level-1"><a href="#anexos">6. ANEXOS</a></li>`;
    htmlContent += `<li class="level-2"><a href="#anexos-lista">6.1. Listado de Anexos Clave</a></li>`;
    htmlContent += `</ul></div><div class="page-break"></div>`;

    htmlContent += `<h2 id="presentacion">1. PRESENTACIÓN</h2>`;
    htmlContent += `<h3 id="presentacion-contexto">1.1. Contexto de la solicitud y motivos que la sustentan</h3><p class="indent">${contextoSolicitud.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<h3 id="presentacion-normativa">1.2. Marco Normativo Aplicable al Programa</h3><p class="indent">${presentacionNormativa.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<h3 id="presentacion-equipos">1.3. Equipos de Trabajo Involucrados en la Preparación del Documento</h3><p class="indent">${presentacionEquipos.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<h3 id="presentacion-fortalezas">1.4. Principales Fortalezas Consolidadas por el Programa</h3><p class="indent">${presentacionFortalezas.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<h3 id="presentacion-modificaciones">1.5. Modificaciones al Registro Calificado (si aplica) y Justificaciones</h3><p class="indent">${presentacionModificaciones.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<h3 id="presentacion-vigencia">1.6. Periodo de Vigencia Solicitado y Rangos de Sistematización de la Información</h3><p class="indent">${presentacionVigencia.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<hr style="border-top: 1px solid #ccc; margin: 20px 0;">`;

    htmlContent += `<h2 id="condiciones">2. CONDICIONES DE CALIDAD DEL PROGRAMA (DECRETO 1330 DE 2019)</h2>`;
    condicionesCalidad.forEach((cond, index) => {
      const anchorId = `condicion-${index + 1}`;
      if (cond === "Denominación del Programa") {
          htmlContent += `<h3 id="${anchorId}">2.${index + 1}. ${cond}</h3><p class="indent">La denominación del programa es "${selectedPrograma.nombre}", ${selectedPrograma.nivel ? `de nivel ${selectedPrograma.nivel}, ` : ''}con código SNIES ${selectedPrograma.codigoSnies || 'N/A'}. Esta denominación es coherente con el contenido curricular y el perfil de egreso definido.</p>`;
      } else {
        const contenido = cond === "Justificación del Programa" ? justificacionPrograma : (condicionesContenido[cond] || "N/A");
        htmlContent += `<h3 id="${anchorId}">2.${index + 1}. ${cond}</h3><p class="indent">${contenido.replace(/\n/g, "<br />")}</p>`;
      }
    });
    htmlContent += `<hr style="border-top: 1px solid #ccc; margin: 20px 0;">`;
    
    htmlContent += `<h2 id="institucional">3. INFORMACIÓN INSTITUCIONAL (DECRETO 529 DE 2024)</h2>`;
    htmlContent += `<h3 id="institucional-articulacion">3.1. Articulación del programa con el concepto favorable de condiciones institucionales</h3><p class="indent">${infoInstitucional.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<hr style="border-top: 1px solid #ccc; margin: 20px 0;">`;

    htmlContent += `<h2 id="modificaciones-detalle">4. DETALLE DE MODIFICACIONES AL REGISTRO CALIFICADO (SI APLICA)</h2>`;
    htmlContent += `<h3 id="modificaciones-detalle-desc">4.1. Descripción detallada de cada modificación propuesta</h3><p class="indent">${detalleModificaciones.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<h3 id="modificaciones-detalle-just">4.2. Justificación de cada modificación propuesta</h3><p class="indent">${justificacionModificacionesProg.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<hr style="border-top: 1px solid #ccc; margin: 20px 0;">`;

    htmlContent += `<h2 id="presupuesto">5. INFORMACIÓN PRESUPUESTAL Y VIABILIDAD FINANCIERA DEL PROGRAMA</h2>`;
    htmlContent += `<h3 id="presupuesto-sostenibilidad">5.1. Demostración de la sostenibilidad del programa y comportamiento presupuestal</h3><p class="indent">${presupuestoSostenibilidad.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<h3 id="presupuesto-proyeccion">5.2. Proyección de la viabilidad financiera del programa e inversiones futuras</h3><p class="indent">${presupuestoProyeccion.replace(/\n/g, "<br />") || "N/A"}</p>`;
    htmlContent += `<hr style="border-top: 1px solid #ccc; margin: 20px 0;">`;

    htmlContent += `<h2 id="anexos">6. ANEXOS</h2>`;
    htmlContent += `<h3 id="anexos-lista">6.1. Listado de Anexos Clave</h3><ul>${listaAnexos.split('\n').map(line => line.trim() ? `<li>${line.trim()}</li>` : '').join('') || "<li>N/A</li>"}</ul>`;
    
    htmlContent += "</body></html>";

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const linkElement = document.createElement('a');
    linkElement.href = URL.createObjectURL(blob);
    linkElement.download = `DocumentoMaestro_Renovacion_${(selectedPrograma.nombre || 'Programa').replace(/\s+/g, '_')}.html`;
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    URL.revokeObjectURL(linkElement.href);

    toast({
      title: "Documento Maestro Compilado",
      description: `Borrador para ${selectedPrograma.nombre} generado como HTML.`
    });
    setIsGeneratingGlobal(false);
  };


  return (
    <div className="container pt-20 pb-10 bg-slate-50">
      <div className="mb-6">
        <Link href={`/soporte-externo?view=renovacion&programaId=${programaId || ''}`} passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Soporte Externo
          </Button>
        </Link>
      </div>

      <Card className="mb-8 shadow-lg">
        <CardHeader className="bg-gray-50">
          <CardTitle className="text-2xl text-gray-800">
            Proceso de Renovación del Registro Calificado (MEN/CONACES)
          </CardTitle>
          <CardDescription className="text-gray-600">
            Estructure la información y adjunte los documentos necesarios para el Documento Maestro.
             {selectedPrograma && (
                <span className="block mt-1 font-semibold text-primary">
                    Programa: {selectedPrograma.nombre} (Nivel: {selectedPrograma.nivel || 'N/A'}, SNIES: {selectedPrograma.codigoSnies || 'N/A'})
                </span>
            )}
          </CardDescription>
        </CardHeader>
         {!programaId && (
            <CardContent>
                <p className="text-red-600 font-semibold">No se ha seleccionado un programa. Por favor, vuelva y seleccione uno para continuar.</p>
            </CardContent>
          )}
      </Card>

      <Card className="mb-6 shadow-md">
        <CardHeader className="bg-gray-100 border-b border-gray-200">
          <CardTitle className="text-xl text-gray-700">1. Presentación</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          {renderFieldWithIAButton("Contexto de la solicitud y motivos", "presentacion-contexto", contextoSolicitud, setContextoSolicitud, handleSugerirContextoIA, "Contexto general, importancia...", 8)}
          {renderFieldWithIAButton("Marco Normativo Aplicable", "presentacion-normativa", presentacionNormativa, setPresentacionNormativa, handleSugerirNormativaIA, "Decretos, resoluciones...", 3)}
          {renderFieldWithIAButton("Equipos de Trabajo Involucrados", "presentacion-equipos", presentacionEquipos, setPresentacionEquipos, handleSugerirEquiposIA, "Personas, roles...", 3)}
          {renderFieldWithIAButton("Principales Fortalezas Consolidadas", "presentacion-fortalezas", presentacionFortalezas, setPresentacionFortalezas, handleSugerirFortalezasIA, "Identificadas en autoevaluaciones...", 4)}
          {renderFieldWithIAButton("Modificaciones al Registro y Justificaciones (si aplica)", "presentacion-modificaciones", presentacionModificaciones, setPresentacionModificaciones, handleSugerirModificacionesPresentacionIA, "Detallar modificaciones...", 4)}
          {renderFieldWithIAButton("Periodo de Vigencia y Rangos de Sistematización", "presentacion-vigencia", presentacionVigencia, setPresentacionVigencia, handleSugerirVigenciaIA, "Fechas relevantes...", 3)}
           <Button variant="outline" size="sm" asChild disabled={!programaId || !selectedPrograma}>
            <Link href={`/gestion-documental?filtro=renovacion&seccion=presentacion_actos_administrativos&programaId=${programaId || ''}`}>
              <LinkIcon className="mr-2 h-4 w-4" /> Vincular Actos Administrativos
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6 shadow-md">
        <CardHeader className="bg-gray-100 border-b border-gray-200">
          <CardTitle className="text-xl text-gray-700">2. Condiciones de Calidad del Programa (Decreto 1330 de 2019)</CardTitle>
          <CardDescription className="text-gray-600">
            Describa el cumplimiento y evolución de cada condición. Adjunte los soportes documentales necesarios desde la gestión documental.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {condicionesCalidad.map(condition => renderConditionSection(condition))}
        </CardContent>
      </Card>

      <Card className="mb-6 shadow-md">
        <CardHeader className="bg-gray-100 border-b border-gray-200">
          <CardTitle className="text-xl text-gray-700">3. Información Institucional (Decreto 529 de 2024)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          {renderFieldWithIAButton("Articulación con el concepto favorable de condiciones institucionales", "info-institucional-articulacion", infoInstitucional, setInfoInstitucional, handleSugerirInfoInstitucionalIA, "Describa cómo el programa se alinea...", 5)}
          <Button variant="outline" size="sm" asChild disabled={!programaId || !selectedPrograma}>
            <Link href={`/gestion-documental?filtro=renovacion&seccion=condiciones_institucionales&programaId=${programaId || ''}`}>
              <LinkIcon className="mr-2 h-4 w-4" /> Vincular Documento de Condiciones Institucionales
            </Link>
          </Button>
        </CardContent>
      </Card>
      
       <Card className="mb-6 shadow-md">
        <CardHeader className="bg-gray-100 border-b border-gray-200">
          <CardTitle className="text-xl text-gray-700">4. Detalle de Modificaciones al Registro Calificado (si aplica)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          {renderFieldWithIAButton("Descripción detallada de cada modificación", "modificaciones-detalle", detalleModificaciones, setDetalleModificaciones, handleSugerirDetalleModificacionesIA, "Sea específico...", 5)}
          {renderFieldWithIAButton("Justificación de cada modificación", "modificaciones-justificacion-prog", justificacionModificacionesProg, setJustificacionModificacionesProg, handleSugerirJustificacionModificacionesProgIA, "Argumente la necesidad...", 5)}
           <Button variant="outline" size="sm" asChild disabled={!programaId || !selectedPrograma}>
            <Link href={`/gestion-documental?filtro=renovacion&seccion=modificaciones_rc_soportes&programaId=${programaId || ''}`}>
              <LinkIcon className="mr-2 h-4 w-4" /> Vincular Soportes de Modificaciones
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6 shadow-md">
        <CardHeader className="bg-gray-100 border-b border-gray-200">
          <CardTitle className="text-xl text-gray-700">5. Información Presupuestal y Viabilidad Financiera</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          {renderFieldWithIAButton("Demostración de sostenibilidad y comportamiento presupuestal", "presupuesto-sostenibilidad", presupuestoSostenibilidad, setPresupuestoSostenibilidad, handleSugerirPresupuestoSostenibilidadIA, "Análisis financiero...", 5)}
          {renderFieldWithIAButton("Proyección de viabilidad e inversiones futuras", "presupuesto-proyeccion", presupuestoProyeccion, setPresupuestoProyeccion, handleSugerirPresupuestoProyeccionIA, "Plan de inversión...", 5)}
          <Button variant="outline" size="sm" asChild disabled={!programaId || !selectedPrograma}>
            <Link href={`/gestion-documental?filtro=renovacion&seccion=informes_financieros&programaId=${programaId || ''}`}>
              <LinkIcon className="mr-2 h-4 w-4" /> Vincular Informes Financieros y Presupuestos
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card className="mb-6 shadow-md">
        <CardHeader className="bg-gray-100 border-b border-gray-200">
          <CardTitle className="text-xl text-gray-700">6. Anexos</CardTitle>
          <CardDescription className="text-gray-600">
            Liste los principales documentos que se adjuntan como anexos. La carga y gestión detallada de estos documentos se realiza en el módulo de Gestión Documental.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          {renderFieldWithIAButton("Listado de Anexos Clave", "anexos-lista", listaAnexos, setListaAnexos, handleSugerirListaAnexosIA, "Ej: 1. Syllabus...", 6)}
          <Button variant="default" size="lg" asChild disabled={!programaId || !selectedPrograma}>
            <Link href={`/gestion-documental?filtro=renovacion&esAnexo=true&programaId=${programaId || ''}`}>
              <FileText className="mr-2 h-4 w-4" /> Gestionar Documentos Anexos
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="mt-8 mb-12 flex justify-center">
        <Button onClick={handleGenerateDocumentoMaestro} disabled={isGeneratingGlobal || !programaId || !selectedPrograma} size="lg" className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white text-lg py-3 px-6">
          <Download className="mr-3 h-5 w-5" />
          Compilar Documento Maestro
        </Button>
      </div>
    </div>
  );
};

export default RenovacionPage;


    