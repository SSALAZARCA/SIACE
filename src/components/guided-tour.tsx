"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Compass, Sparkles, X } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";

export interface TourStep {
  id: string;
  target: string; // matches [data-tour="<target>"]
  title: string;
  description: string;
  tip?: string;
}

const TOUR_EVENT = "siace:start-tour";

export function triggerGuidedTour() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TOUR_EVENT));
  }
}

export function getTourStepsForRole(role?: string, impersonating = false): TourStep[] {
  if (role === "SuperAdmin" && !impersonating) {
    return [
      {
        id: "welcome-sa",
        target: "main-content",
        title: "Bienvenido al Centro de Control Multi-IES / IU",
        description:
          "Desde este panel administras todas las Universidades e Instituciones Universitarias en entornos completamente aislados, junto con planes, suscripciones e integraciones.",
        tip: "Puedes entrar a cualquier universidad en modo suplantación segura desde el módulo Instituciones.",
      },
      {
        id: "sidebar-sa",
        target: "sidebar",
        title: "Menú de Plataforma SaaS",
        description:
          "Crea instituciones, genera códigos de invitación automáticos, gestiona usuarios globales y configura integraciones cifradas con AES-256-GCM.",
      },
      {
        id: "cmd-sa",
        target: "command-palette",
        title: "Buscador Rápido (Ctrl + K)",
        description:
          "Salta al instante a cualquier módulo o acción con tu teclado sin navegar por múltiples menús.",
      },
      {
        id: "theme-sa",
        target: "theme-toggle",
        title: "Modo Claro, Oscuro o Sistema",
        description:
          "Adapta la interfaz a tu preferencia visual en cualquier momento; tu elección se guarda automáticamente.",
      },
      {
        id: "tour-replay-sa",
        target: "tour-trigger",
        title: "Visita Guiada Siempre Disponible",
        description:
          "Haz clic aquí o visita el Centro de Ayuda cada vez que quieras repetir este recorrido interactivo.",
      },
    ];
  }

  const isAdmin = role === "Administrador General" || impersonating;

  return [
    {
      id: "welcome-ies",
      target: "main-content",
      title: isAdmin
        ? "Bienvenido a tu Panel de Aseguramiento de la Calidad"
        : "Bienvenido a SIAC-ES",
      description: isAdmin
        ? "Todos los datos, programas, usuarios y evidencias que ves aquí pertenecen exclusivamente a tu institución (aislamiento estricto multi-inquilino)."
        : "Centraliza tu labor académica, evidencias, Resultados de Aprendizaje (Decreto 1330), horarios y planes de mejoramiento en un solo lugar.",
    },
    {
      id: "program-selector",
      target: "program-selector",
      title: "Selector de Programa Académico",
      description:
        "Elige el programa activo para filtrar automáticamente docencia, RAPs, investigación, bienestar y reportes sin mezclar información entre programas.",
      tip: "Si tu cuenta está vinculada a un único programa, verás tu programa asignado aquí.",
    },
    {
      id: "sidebar-ies",
      target: "sidebar",
      title: "Navegación Organizada por Ejes",
      description:
        "Ahora todos los módulos están a un clic: Funciones Sustantivas, Calidad y Autoevaluación, Operación Académica, Soporte Externo (SNIES, CNA y Registro Calificado) y Administración.",
    },
    {
      id: "cmd-ies",
      target: "command-palette",
      title: "Paleta de Comandos (Ctrl + K)",
      description:
        "Con más de 160 pantallas (incluyendo plantillas SNIES y cuadros maestros CNA), usa Ctrl + K para encontrar cualquier formulario en segundos.",
    },
    {
      id: "notif-ies",
      target: "notifications",
      title: "Notificaciones y Alertas en Vivo",
      description:
        "Revisa avisos de ciclos de evaluación, revisiones de pares, vencimientos de planes de mejora y mensajes institucionales.",
    },
    {
      id: "theme-ies",
      target: "theme-toggle",
      title: "Personaliza tu Espacio",
      description:
        "Alterna entre Modo Claro, Oscuro o Automático del sistema y relanza esta visita guiada cuando quieras desde el botón de ayuda.",
    },
  ];
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function GuidedTour({
  role,
  impersonating = false,
  userId,
}: {
  role?: string;
  impersonating?: boolean;
  userId?: string;
}) {
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [mounted, setMounted] = useState(false);

  const steps = useMemo(() => getTourStepsForRole(role, impersonating), [role, impersonating]);
  const storageKey = `siace_tour_v1_${userId || "anon"}_${role === "SuperAdmin" && !impersonating ? "sa" : "ies"}`;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Escuchar disparos manuales desde el header, CommandPalette o /ayuda
  useEffect(() => {
    const onStart = () => {
      setStepIndex(0);
      setActive(true);
    };
    window.addEventListener(TOUR_EVENT, onStart);
    return () => window.removeEventListener(TOUR_EVENT, onStart);
  }, []);

  // Auto-iniciar solo una vez en la primera visita del usuario
  useEffect(() => {
    if (!mounted || !role) return;
    const seen = window.localStorage.getItem(storageKey);
    if (!seen) {
      const timer = setTimeout(() => {
        setStepIndex(0);
        setActive(true);
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [mounted, role, storageKey]);

  const finishTour = useCallback(() => {
    setActive(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, "completed");
    }
  }, [storageKey]);

  const currentStep = steps[stepIndex];

  const updateSpotlight = useCallback(() => {
    if (!active || !currentStep) return;
    const el = document.querySelector(`[data-tour="${currentStep.target}"]`) as HTMLElement | null;
    if (!el) {
      setRect(null);
      return;
    }

    const bounds = el.getBoundingClientRect();
    if (bounds.width === 0 && bounds.height === 0) {
      setRect(null);
      return;
    }

    if (currentStep.target !== "main-content") {
      el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }

    const padding = currentStep.target === "main-content" ? 0 : 6;
    setRect({
      top: Math.max(4, bounds.top - padding),
      left: Math.max(4, bounds.left - padding),
      width: Math.min(window.innerWidth - 8, bounds.width + padding * 2),
      height: Math.min(window.innerHeight - 8, bounds.height + padding * 2),
    });
  }, [active, currentStep]);

  useEffect(() => {
    if (!active) return;
    updateSpotlight();
    window.addEventListener("resize", updateSpotlight);
    window.addEventListener("scroll", updateSpotlight, true);
    return () => {
      window.removeEventListener("resize", updateSpotlight);
      window.removeEventListener("scroll", updateSpotlight, true);
    };
  }, [active, stepIndex, updateSpotlight]);

  // Atajos de teclado durante el tour
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        finishTour();
      } else if (e.key === "ArrowRight") {
        if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
        else finishTour();
      } else if (e.key === "ArrowLeft") {
        if (stepIndex > 0) setStepIndex((i) => i - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, stepIndex, steps.length, finishTour]);

  if (!mounted || !active || !currentStep) return null;

  // Calcular posición inteligente del popover para que nunca se salga de la pantalla
  const cardWidth = 360;
  const cardHeight = 250;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;

  let cardStyle: React.CSSProperties;
  if (!rect || currentStep.target === "main-content" || vw < 640) {
    cardStyle = {
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
    };
  } else {
    const spaceRight = vw - (rect.left + rect.width);
    const spaceBottom = vh - (rect.top + rect.height);
    if (spaceRight >= cardWidth + 24) {
      cardStyle = {
        top: Math.min(Math.max(16, rect.top), vh - cardHeight - 16),
        left: rect.left + rect.width + 16,
      };
    } else if (spaceBottom >= cardHeight + 24) {
      cardStyle = {
        top: rect.top + rect.height + 16,
        left: Math.min(Math.max(16, rect.left + rect.width / 2 - cardWidth / 2), vw - cardWidth - 16),
      };
    } else {
      cardStyle = {
        top: Math.max(16, rect.top - cardHeight - 16),
        left: Math.min(Math.max(16, rect.left + rect.width / 2 - cardWidth / 2), vw - cardWidth - 16),
      };
    }
  }

  const isLast = stepIndex === steps.length - 1;

  return createPortal(
    <div
      className="fixed inset-0 z-[100]"
      role="dialog"
      aria-modal="true"
      aria-label={`Visita guiada: ${currentStep.title}`}
    >
      {/* Fondo atenuado */}
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px] transition-opacity" onClick={finishTour} />

      {/* Marco Spotlight sobre el elemento */}
      {rect && currentStep.target !== "main-content" && (
        <div
          className="fixed pointer-events-none rounded-xl border-2 border-primary shadow-[0_0_0_9999px_rgba(2,6,23,0.58)] transition-all duration-300 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
        />
      )}

      {/* Tarjeta flotante del paso */}
      <div
        className="fixed z-[101] w-[calc(100vw-2rem)] max-w-[360px] rounded-2xl border bg-card p-5 text-card-foreground shadow-2xl transition-all duration-300"
        style={cardStyle}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Compass className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Paso {stepIndex + 1} de {steps.length}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={finishTour}
            aria-label="Cerrar visita guiada"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-foreground">
          {currentStep.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {currentStep.description}
        </p>

        {currentStep.tip && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-primary/5 border border-primary/15 px-3 py-2 text-xs text-foreground/90">
            <Sparkles className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
            <span>{currentStep.tip}</span>
          </div>
        )}

        {/* Indicadores de progreso */}
        <div className="mt-4 flex items-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Ir al paso ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === stepIndex
                  ? "w-6 bg-primary"
                  : idx < stepIndex
                    ? "w-2 bg-primary/50"
                    : "w-2 bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={finishTour}
            className="text-xs text-muted-foreground hover:text-foreground px-2"
          >
            Omitir
          </Button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStepIndex((i) => i - 1)}
                className="h-8 px-2.5 text-xs"
              >
                <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                Anterior
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => (isLast ? finishTour() : setStepIndex((i) => i + 1))}
              className="h-8 px-3 text-xs"
            >
              {isLast ? (
                <>
                  <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                  Finalizar
                </>
              ) : (
                <>
                  Siguiente
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
