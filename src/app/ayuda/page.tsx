"use client";

import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Compass,
  HelpCircle,
  Keyboard,
  Search,
  ShieldCheck,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { triggerGuidedTour } from "@/components/guided-tour";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const FAQS = [
  {
    category: "Multi-Institución",
    question: "¿Cómo se garantiza que los datos de mi IES o IU no se mezclen con otras universidades?",
    answer:
      "Cada institución opera como un inquilino aislado mediante `institucionId` validado en sesión JWT y en cada consulta de servidor, además de prefijos independientes en el almacenamiento S3 (`tenants/<institucionId>/...`). Ningún usuario puede consultar ni modificar registros de otra institución.",
  },
  {
    category: "Multi-Institución",
    question: "¿Cómo registro a mis docentes y coordinadores dentro de mi universidad?",
    answer:
      "Existen dos formas: 1) Desde 'Administración IES/IU > Usuarios y Roles' puedes crear cuentas con contraseña temporal segura, o 2) Comparte el Código de Invitación oficial de tu institución (o habilita tu dominio de correo `@tu-ies.edu.co`) para que el equipo se autoregistre en `/register` quedando vinculado automáticamente a tu universidad.",
  },
  {
    category: "Calidad y Decreto 1330",
    question: "¿Dónde gestiono los Resultados de Aprendizaje (RAPs) y la Matriz de Tributación?",
    answer:
      "Ingresa a 'Funciones Sustantivas > Matriz RAPs (Dec. 1330)' (o presiona Ctrl+K y escribe 'RAPs'). Allí puedes crear los RAPs del programa activo y mapear qué asignaturas tributan en nivel Inicial, Intermedio o Avanzado.",
  },
  {
    category: "Autoevaluación",
    question: "¿Cómo inicio un ciclo de autoevaluación y cargo evidencias?",
    answer:
      "En 'Calidad y Acreditación > Recolección de Datos > Ciclos de Evaluación' creas el periodo de evaluación. Luego los responsables suben soportes validados (PDF, Office, imágenes hasta 15 MB) en 'Carga de Evidencias' y gestionan hallazgos en 'Planes de Mejora'.",
  },
  {
    category: "SNIES y CNA",
    question: "¿Dónde encuentro los cuadros maestros del CNA y los reportes XML del SNIES?",
    answer:
      "En el menú lateral bajo 'Calidad y Acreditación > Soporte Externo (MEN/CNA)' tienes acceso directo al panel general, plantillas SNIES con validador previo y exportación XML, cuadros maestros CNA (Pregrado, Posgrado e Institucional) y Renovación de Registro Calificado con asistencia de IA.",
  },
  {
    category: "Horarios",
    question: "¿Cómo funciona el generador automático de horarios sin cruces?",
    answer:
      "En 'Operación Académica > Gestión de Horarios > Generar (CSP)', el motor de restricciones verifica disponibilidad docente, capacidad y requisitos técnicos del aula (laboratorios/salas), evitando cruces y priorizando asignaturas críticas.",
  },
  {
    category: "Navegación",
    question: "¿Cómo encuentro rápido cualquiera de los más de 160 formularios del sistema?",
    answer:
      "Presiona Ctrl + K (o ⌘ + K en Mac) en cualquier pantalla para abrir la Paleta de Comandos. Escribe palabras clave como 'SNIES', 'Cuadro 01', 'RAPs', 'Horarios' o 'Usuarios' y presiona Enter para saltar al instante.",
  },
];

const ROLE_GUIDES = [
  {
    role: "SuperAdmin (Dueño SaaS)",
    icon: ShieldCheck,
    accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
    steps: [
      "Crea cada Universidad o Institución Universitaria en SuperAdmin > Instituciones.",
      "Genera su código de invitación y asigna su Administrador General.",
      "Usa el modo suplantación segura cuando necesites dar soporte dentro de una IES.",
    ],
    href: "/superadmin/instituciones",
    cta: "Ir a Instituciones",
  },
  {
    role: "Administrador General IES/IU",
    icon: Building2,
    accent: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
    steps: [
      "Estructura tus Facultades/Unidades y Programas Académicos con código SNIES.",
      "Vincula directores, docentes y coordinadores de calidad con sus roles.",
      "Configura modelos de calidad, ciclos de autoevaluación y supervisa KPIs.",
    ],
    href: "/admin/dashboard",
    cta: "Panel Administrativo",
  },
  {
    role: "Director de Programa / Docente",
    icon: BookOpen,
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    steps: [
      "Selecciona tu programa académico en el menú lateral izquierdo.",
      "Diligencia la Matriz RAPs (Decreto 1330), docencia y carga de evidencias.",
      "Exporta cuadros maestros CNA y plantillas SNIES validadas.",
    ],
    href: "/docencia/raps",
    cta: "Abrir Matriz RAPs",
  },
];

export default function AyudaPage() {
  const [search, setSearch] = useState("");

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Hero Centro de Ayuda */}
      <div className="rounded-2xl border bg-gradient-to-br from-primary/10 via-card to-card p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge variant="secondary" className="mb-2 gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-primary" />
              Centro de Ayuda y Onboarding
            </Badge>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
              ¿Cómo podemos ayudarte hoy?
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground max-w-2xl">
              Explora guías rápidas por rol, atajos de teclado, preguntas frecuentes o inicia la visita guiada interactiva sobre la interfaz real.
            </p>
          </div>
          <Button
            type="button"
            size="lg"
            className="gap-2 shrink-0 shadow-sm"
            onClick={() => triggerGuidedTour()}
          >
            <Compass className="h-4 w-4" />
            Iniciar Visita Guiada
          </Button>
        </div>

        <div className="relative mt-6 max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar en preguntas frecuentes (ej. SNIES, RAPs, invitación, horarios)..."
            className="pl-10 bg-background"
          />
        </div>
      </div>

      {/* Guías rápidas por rol */}
      <div>
        <h2 className="text-lg font-bold text-foreground mb-3">Guías Rápidas por Rol</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ROLE_GUIDES.map((guide) => (
            <Card key={guide.role} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl ${guide.accent}`}>
                  <guide.icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-base">{guide.role}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between gap-4">
                <ol className="space-y-2 text-xs text-muted-foreground list-decimal pl-4">
                  {guide.steps.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
                <Button asChild variant="outline" size="sm" className="w-full justify-between text-xs">
                  <Link href={guide.href}>
                    {guide.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Atajos de teclado */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Atajos de Productividad</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Navega entre módulos sin soltar el teclado.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2.5">
            <span className="text-muted-foreground">Buscador global de módulos</span>
            <kbd className="rounded border bg-background px-2 py-0.5 font-mono font-semibold text-foreground">
              Ctrl + K
            </kbd>
          </div>
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2.5">
            <span className="text-muted-foreground">Avanzar / retroceder en tour</span>
            <kbd className="rounded border bg-background px-2 py-0.5 font-mono font-semibold text-foreground">
              ← / →
            </kbd>
          </div>
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2.5">
            <span className="text-muted-foreground">Cerrar modales o tour</span>
            <kbd className="rounded border bg-background px-2 py-0.5 font-mono font-semibold text-foreground">
              Esc
            </kbd>
          </div>
        </CardContent>
      </Card>

      {/* FAQs con buscador */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Preguntas Frecuentes</CardTitle>
              <CardDescription className="text-xs">
                {filteredFaqs.length} {filteredFaqs.length === 1 ? "resultado" : "resultados"} disponibles.
              </CardDescription>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
              <Award className="h-4 w-4 text-primary" />
              <span>MEN · CNA · SNIES</span>
              <Target className="h-4 w-4 text-primary ml-2" />
              <span>Decreto 1330</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredFaqs.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No encontramos respuestas para &ldquo;{search}&rdquo;. Prueba con otro término o inicia la visita guiada.
            </p>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {filteredFaqs.map((faq, index) => (
                <AccordionItem value={`item-${index}`} key={faq.question}>
                  <AccordionTrigger className="text-left text-sm font-medium hover:no-underline">
                    <div className="flex items-center gap-2.5 pr-3">
                      <Badge variant="outline" className="text-[10px] font-medium shrink-0">
                        {faq.category}
                      </Badge>
                      <span>{faq.question}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
