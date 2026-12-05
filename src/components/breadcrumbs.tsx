"use client";

import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export interface BreadcrumbItem {
  label: string;
  href: string;
  isCurrent: boolean;
}

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Inicio",
  superadmin: "SuperAdmin",
  instituciones: "Instituciones (IES/IU)",
  usuarios: "Usuarios Globales",
  planes: "Planes SaaS",
  suscripciones: "Suscripciones",
  integraciones: "Integraciones",
  docencia: "Docencia",
  raps: "Matriz RAPs (Dec. 1330)",
  curriculo: "Currículo",
  desempeno: "Desempeño Docente",
  "progreso-estudiantil": "Progreso Estudiantil",
  recursos: "Recursos",
  investigacion: "Investigación",
  "gestion-proyectos": "Proyectos",
  "gestion-formativa": "Investigación Formativa",
  extension: "Extensión",
  "gestion-actividades": "Actividades",
  "gestion-convenios": "Convenios",
  bienestar: "Bienestar",
  "gestion-servicios": "Servicios",
  "seguimiento-participacion": "Participación",
  internacionalizacion: "Internacionalización",
  "redes-internacionales": "Redes Internacionales",
  "seguimiento-movilidad": "Movilidad",
  gestion: "Gestión Institucional",
  "auditorias-evaluaciones": "Auditorías y Evaluaciones",
  "indicadores-reportes": "Indicadores y Reportes",
  "procesos-administrativos": "Procesos Administrativos",
  institucional: "Institucional",
  administracion: "Administración",
  "gestion-academica": "Gestión Académica",
  "gestion-documental": "Gestión Documental",
  "gestion-horarios": "Horarios",
  visualizar: "Visualizar",
  generar: "Generar",
  "asignar-docentes": "Asignar Docentes",
  datos: "Datos Base",
  informes: "Informes",
  "comunicacion-notificaciones": "Notificaciones",
  "analisis-informes": "Análisis e Informes",
  "planes-mejoramiento": "Planes de Mejora",
  papmi: "PAPMI",
  "recoleccion-datos": "Recolección de Datos",
  "ciclos-evaluacion": "Ciclos de Evaluación",
  "carga-evidencias": "Carga de Evidencias",
  "respuesta-instrumentos": "Respuesta a Instrumentos",
  "revision-evaluadores": "Revisión de Evaluadores",
  "evaluacion-externa": "Evaluación Externa",
  "soporte-externo": "Soporte Externo",
  snies: "SNIES",
  acreditacion: "Acreditación CNA Pregrado",
  "acreditacion-posgrado": "Acreditación CNA Posgrado",
  "acreditacion-institucional": "Acreditación Institucional",
  renovacion: "Renovación Registro Calificado",
  admin: "Administración",
  "gestion-usuarios": "Usuarios y Roles",
  "gestion-unidades": "Unidades y Facultades",
  "gestion-programas": "Programas Académicos",
  "gestion-modelos": "Modelos de Calidad",
  "configuracion-flujos": "Configuración de Flujos",
  perfil: "Mi Perfil",
  ayuda: "Centro de Ayuda",
};

function formatSegment(segment: string): string {
  if (SEGMENT_LABELS[segment]) {
    return SEGMENT_LABELS[segment];
  }
  return segment
    .replace(/^cm-/, "cuadro-")
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

export function buildBreadcrumbs(pathname: string | null | undefined): BreadcrumbItem[] {
  if (!pathname || pathname === "/") return [];

  const segments = pathname.split("/").filter(Boolean);
  return segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    return {
      label: formatSegment(segment),
      href,
      isCurrent: index === segments.length - 1,
    };
  });
}

export function Breadcrumbs({ homeHref = "/dashboard" }: { homeHref?: string }) {
  const pathname = usePathname();
  const items = buildBreadcrumbs(pathname);

  if (items.length === 0) return null;

  return (
    <nav aria-label="Ruta de navegación" className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
      <Link
        href={homeHref}
        className="flex items-center hover:text-foreground transition-colors shrink-0"
        aria-label="Ir al inicio"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {items.map((item) => (
        <React.Fragment key={item.href}>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
          {item.isCurrent ? (
            <span className="font-semibold text-foreground truncate max-w-[220px]" aria-current="page">
              {item.label}
            </span>
          ) : (
            <Link
              href={item.href}
              className="hover:text-foreground transition-colors truncate max-w-[160px]"
            >
              {item.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
