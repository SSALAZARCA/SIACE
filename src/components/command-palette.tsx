"use client";

import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  ClipboardSignature,
  Compass,
  CreditCard,
  Crown,
  Database,
  FileText,
  FileUp,
  Globe,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Layers,
  Moon,
  Plug,
  Search,
  Settings,
  ShieldCheck,
  Sigma,
  Sun,
  Target,
  User,
  Users,
  Users2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";

import { triggerGuidedTour } from "@/components/guided-tour";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  category: string;
  keywords: string[];
  href?: string;
  action?: "tour" | "theme-light" | "theme-dark";
  icon: React.ElementType;
  roles?: string[]; // undefined = all non-SuperAdmin or impersonating; ["SuperAdmin"] = global SuperAdmin only
  superAdminOnly?: boolean;
}

const ADMIN_ROLES = ["Administrador General", "Director de Programa"];
const MANAGEMENT_ROLES = [
  "Administrador General",
  "Director de Programa",
  "Personal Administrativo",
  "Encargado de Unidad",
  "Coordinador de Calidad",
];

export const COMMAND_ITEMS: CommandItem[] = [
  // SuperAdmin Global
  { id: "sa-home", label: "Panel Global SuperAdmin", category: "SuperAdmin", keywords: ["saas", "inicio", "global"], href: "/superadmin", icon: Home, superAdminOnly: true },
  { id: "sa-inst", label: "Instituciones (IES / IU)", category: "SuperAdmin", keywords: ["universidades", "tenants", "codigo", "invitacion"], href: "/superadmin/instituciones", icon: Building2, superAdminOnly: true },
  { id: "sa-users", label: "Usuarios Globales", category: "SuperAdmin", keywords: ["cuentas", "roles", "admin"], href: "/superadmin/usuarios", icon: Users, superAdminOnly: true },
  { id: "sa-planes", label: "Planes y Licenciamiento", category: "SuperAdmin", keywords: ["precios", "tarifas", "saas"], href: "/superadmin/planes", icon: CreditCard, superAdminOnly: true },
  { id: "sa-subs", label: "Suscripciones y Cobros", category: "SuperAdmin", keywords: ["pagos", "facturacion"], href: "/superadmin/suscripciones", icon: Crown, superAdminOnly: true },
  { id: "sa-int", label: "Integraciones y API Keys", category: "SuperAdmin", keywords: ["stripe", "gemini", "api"], href: "/superadmin/integraciones", icon: Plug, superAdminOnly: true },

  // General
  { id: "home", label: "Inicio / Resumen Institucional", category: "Principal", keywords: ["dashboard", "kpi", "resumen"], href: "/dashboard", icon: Home },
  { id: "notif", label: "Comunicación y Notificaciones", category: "Principal", keywords: ["alertas", "mensajes", "avisos"], href: "/comunicacion-notificaciones", icon: Bell },
  { id: "perfil", label: "Mi Perfil y Contraseña", category: "Principal", keywords: ["cuenta", "clave", "seguridad"], href: "/perfil", icon: User },
  { id: "ayuda", label: "Centro de Ayuda y FAQs", category: "Principal", keywords: ["faq", "soporte", "guia", "manual"], href: "/ayuda", icon: HelpCircle },

  // Funciones Sustantivas
  { id: "docencia", label: "Docencia", category: "Funciones Sustantivas", keywords: ["profesores", "curriculo", "evaluacion"], href: "/docencia", icon: BookOpen },
  { id: "raps", label: "Matriz RAPs y Tributación (Decreto 1330)", category: "Funciones Sustantivas", keywords: ["resultados aprendizaje", "1330", "matriz", "asignaturas"], href: "/docencia/raps", icon: Target },
  { id: "curriculo", label: "Currículo y Plan de Estudios", category: "Funciones Sustantivas", keywords: ["malla", "asignaturas", "creditos"], href: "/docencia/curriculo", icon: Layers },
  { id: "investigacion", label: "Investigación y Semilleros", category: "Funciones Sustantivas", keywords: ["proyectos", "grupos", "colciencias", "minciencias"], href: "/investigacion", icon: Sigma },
  { id: "extension", label: "Extensión y Proyección Social", category: "Funciones Sustantivas", keywords: ["convenios", "impacto", "beneficiarios"], href: "/extension", icon: Users2 },
  { id: "bienestar", label: "Bienestar Universitario", category: "Funciones Sustantivas", keywords: ["servicios", "actividades", "permanencia"], href: "/bienestar", icon: HeartHandshake },
  { id: "internac", label: "Internacionalización y Movilidad", category: "Funciones Sustantivas", keywords: ["redes", "intercambio", "exterior"], href: "/internacionalizacion", icon: Globe },
  { id: "gestion-inst", label: "Gestión Institucional", category: "Funciones Sustantivas", keywords: ["auditorias", "procesos", "recursos"], href: "/gestion", icon: Building2 },

  // Calidad y Autoevaluación
  { id: "analisis", label: "Análisis e Informes (KPIs MEN)", category: "Calidad y Autoevaluación", keywords: ["reportes", "graficas", "indicadores", "men"], href: "/analisis-informes", icon: BarChart3, roles: MANAGEMENT_ROLES },
  { id: "planes-mejora", label: "Planes de Mejoramiento", category: "Calidad y Autoevaluación", keywords: ["acciones", "hallazgos", "metas"], href: "/planes-mejoramiento", icon: FileUp, roles: MANAGEMENT_ROLES },
  { id: "papmi", label: "PAPMI (Aseguramiento Interno)", category: "Calidad y Autoevaluación", keywords: ["plan", "aseguramiento", "calidad"], href: "/papmi", icon: ShieldCheck },
  { id: "ciclos", label: "Ciclos de Evaluación", category: "Calidad y Autoevaluación", keywords: ["autoevaluacion", "periodo", "encuestas"], href: "/recoleccion-datos/ciclos-evaluacion", icon: CalendarCheck, roles: MANAGEMENT_ROLES },
  { id: "evidencias", label: "Carga de Evidencias", category: "Calidad y Autoevaluación", keywords: ["soportes", "documentos", "archivos", "pdf"], href: "/recoleccion-datos/carga-evidencias", icon: FileUp, roles: MANAGEMENT_ROLES },
  { id: "instrumentos", label: "Respuesta a Instrumentos", category: "Calidad y Autoevaluación", keywords: ["encuestas", "formularios", "rubricas"], href: "/recoleccion-datos/respuesta-instrumentos", icon: ClipboardSignature, roles: MANAGEMENT_ROLES },
  { id: "revision-eval", label: "Revisión de Evaluadores", category: "Calidad y Autoevaluación", keywords: ["pares", "calificacion"], href: "/recoleccion-datos/revision-evaluadores", icon: User, roles: MANAGEMENT_ROLES },
  { id: "eval-externa", label: "Evaluación Externa (Pares)", category: "Calidad y Autoevaluación", keywords: ["visita", "conaces", "cna"], href: "/recoleccion-datos/evaluacion-externa", icon: Award },

  // Operación Académica
  { id: "academica", label: "Gestión Académica", category: "Operación Académica", keywords: ["estudiantes", "cohortes", "matriculas"], href: "/gestion-academica", icon: GraduationCap, roles: MANAGEMENT_ROLES },
  { id: "documental", label: "Gestión Documental", category: "Operación Académica", keywords: ["repositorio", "actas", "normatividad"], href: "/gestion-documental", icon: FileText, roles: MANAGEMENT_ROLES },
  { id: "horarios-vis", label: "Horarios — Visualizar", category: "Operación Académica", keywords: ["calendario", "clases", "salones", "aulas"], href: "/gestion-horarios/visualizar", icon: CalendarCheck, roles: MANAGEMENT_ROLES },
  { id: "horarios-gen", label: "Horarios — Generador Automático (CSP)", category: "Operación Académica", keywords: ["motor", "algoritmo", "conflictos", "generar"], href: "/gestion-horarios/generar", icon: CalendarCheck, roles: MANAGEMENT_ROLES },
  { id: "horarios-doc", label: "Horarios — Asignar Docentes", category: "Operación Académica", keywords: ["carga", "profesores"], href: "/gestion-horarios/asignar-docentes", icon: Users, roles: MANAGEMENT_ROLES },

  // Soporte Externo (MEN / SNIES / CNA)
  { id: "soporte-ext", label: "Soporte Externo (Hub MEN / CNA / SNIES)", category: "Soporte Externo (MEN / CNA)", keywords: ["acreditacion", "snies", "cna", "registro", "conaces"], href: "/soporte-externo", icon: Award },
  { id: "snies-pob", label: "SNIES — Población Estudiantil", category: "Soporte Externo (MEN / CNA)", keywords: ["xml", "matriculados", "admitidos", "graduados"], href: "/soporte-externo/snies/poblacion-estudiantil", icon: Database },
  { id: "snies-rh", label: "SNIES — Recurso Humano y Docentes", category: "Soporte Externo (MEN / CNA)", keywords: ["xml", "docentes", "directivos", "contratos"], href: "/soporte-externo/snies/recurso-humano", icon: Users },
  { id: "snies-inv", label: "SNIES — Investigación", category: "Soporte Externo (MEN / CNA)", keywords: ["xml", "grupos", "productos", "proyectos"], href: "/soporte-externo/snies/investigacion", icon: Sigma },
  { id: "snies-fin", label: "SNIES — Información Financiera", category: "Soporte Externo (MEN / CNA)", keywords: ["ingresos", "egresos", "presupuesto"], href: "/soporte-externo/snies/informacion-financiera", icon: CreditCard },
  { id: "cna-pre", label: "CNA Pregrado — Cuadro Maestro 01", category: "Soporte Externo (MEN / CNA)", keywords: ["alta calidad", "cuadros maestros", "pregrado"], href: "/soporte-externo/acreditacion/cuadro-01", icon: Award },
  { id: "cna-inst", label: "CNA Institucional — Información General IES", category: "Soporte Externo (MEN / CNA)", keywords: ["acreditacion institucional", "multicampus"], href: "/soporte-externo/acreditacion-institucional/info-general-ies", icon: Building2 },
  { id: "renovacion", label: "Renovación de Registro Calificado (IA)", category: "Soporte Externo (MEN / CNA)", keywords: ["gemini", "condiciones", "documento maestro"], href: "/soporte-externo/renovacion", icon: FileText },

  // Administración IES / IU
  { id: "adm-dash", label: "Administración — Panel Institucional", category: "Administración IES/IU", keywords: ["resumen", "configuracion"], href: "/admin/dashboard", icon: Settings, roles: ["Administrador General"] },
  { id: "adm-users", label: "Administración — Usuarios y Roles", category: "Administración IES/IU", keywords: ["crear usuario", "suspender", "clave temporal"], href: "/admin/gestion-usuarios", icon: Users, roles: ADMIN_ROLES },
  { id: "adm-unid", label: "Administración — Unidades y Facultades", category: "Administración IES/IU", keywords: ["facultades", "departamentos", "centros"], href: "/admin/gestion-unidades", icon: Building2, roles: ["Administrador General"] },
  { id: "adm-prog", label: "Administración — Programas Académicos", category: "Administración IES/IU", keywords: ["pregrado", "posgrado", "snies"], href: "/admin/gestion-programas", icon: GraduationCap, roles: ["Administrador General"] },
  { id: "adm-mod", label: "Administración — Modelos de Calidad", category: "Administración IES/IU", keywords: ["factores", "caracteristicas", "indicadores"], href: "/admin/gestion-modelos", icon: Layers, roles: ["Administrador General"] },
  { id: "adm-fluj", label: "Administración — Configuración de Flujos", category: "Administración IES/IU", keywords: ["aprobaciones", "workflow"], href: "/admin/configuracion-flujos", icon: Settings, roles: ["Administrador General"] },

  // Acciones Rápidas
  { id: "act-tour", label: "Iniciar Visita Guiada Interactiva", category: "Acciones Rápidas", keywords: ["tour", "onboarding", "tutorial", "ayuda"], action: "tour", icon: Compass },
  { id: "act-dark", label: "Activar Modo Oscuro", category: "Acciones Rápidas", keywords: ["tema", "dark", "noche"], action: "theme-dark", icon: Moon },
  { id: "act-light", label: "Activar Modo Claro", category: "Acciones Rápidas", keywords: ["tema", "light", "dia"], action: "theme-light", icon: Sun },
];

export function filterCommandItems(
  items: CommandItem[],
  role: string | undefined,
  impersonating: boolean,
  query: string
): CommandItem[] {
  const isGlobalSuperAdmin = role === "SuperAdmin" && !impersonating;
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    if (item.superAdminOnly) {
      if (!isGlobalSuperAdmin) return false;
    } else if (isGlobalSuperAdmin && !item.action && item.href !== "/perfil" && item.href !== "/ayuda") {
      return false;
    } else if (role !== "SuperAdmin" && item.roles && role && !item.roles.includes(role)) {
      return false;
    }

    if (!normalizedQuery) return true;
    const haystack = `${item.label} ${item.category} ${item.keywords.join(" ")}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function CommandPalette({
  role,
  impersonating = false,
}: {
  role?: string;
  impersonating?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const { setTheme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () => filterCommandItems(COMMAND_ITEMS, role, impersonating, query),
    [role, impersonating, query]
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const executeItem = (item: CommandItem) => {
    setOpen(false);
    setQuery("");
    if (item.href) {
      router.push(item.href);
    } else if (item.action === "tour") {
      setTimeout(() => triggerGuidedTour(), 150);
    } else if (item.action === "theme-dark") {
      setTheme("dark");
    } else if (item.action === "theme-light") {
      setTheme("light");
    }
  };

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeItem(filtered[selectedIndex] || filtered[0]);
    }
  };

  // Agrupar resultados por categoría conservando el índice plano para navegación con teclado
  const grouped = useMemo(() => {
    const map = new Map<string, { item: CommandItem; flatIndex: number }[]>();
    filtered.forEach((item, flatIndex) => {
      const list = map.get(item.category) || [];
      list.push({ item, flatIndex });
      map.set(item.category, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        data-tour="command-palette"
        aria-label="Abrir buscador rápido de módulos y acciones"
        className="h-9 gap-2 rounded-lg bg-muted/50 px-3 text-xs text-muted-foreground hover:bg-muted hover:text-foreground border-border/80"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline">Buscar módulo o acción...</span>
        <kbd className="hidden lg:inline-flex h-5 select-none items-center gap-0.5 rounded border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          Ctrl K
        </kbd>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 gap-0 overflow-hidden sm:max-w-[560px]">
          <DialogHeader className="sr-only">
            <DialogTitle>Buscador rápido de SIACE</DialogTitle>
          </DialogHeader>
          <div className="flex items-center border-b px-3.5 py-2.5">
            <Search className="mr-2.5 h-4 w-4 text-muted-foreground shrink-0" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyNavigation}
              placeholder="Escribe un módulo, cuadro CNA, plantilla SNIES, RAPs o acción..."
              className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 h-9 text-sm"
              autoFocus
            />
          </div>

          <div className="max-h-[380px] overflow-y-auto p-2">
            {grouped.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No se encontraron módulos para &ldquo;{query}&rdquo;.
              </div>
            ) : (
              grouped.map(([category, entries]) => (
                <div key={category} className="mb-2 last:mb-0">
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {category}
                  </div>
                  <div className="space-y-0.5">
                    {entries.map(({ item, flatIndex }) => {
                      const Icon = item.icon;
                      const isSelected = flatIndex === selectedIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => executeItem(item)}
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                            isSelected
                              ? "bg-primary/10 text-primary font-medium"
                              : "text-foreground hover:bg-muted"
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0 opacity-80" />
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.href && (
                            <span className="text-[11px] text-muted-foreground hidden sm:inline truncate max-w-[160px]">
                              {item.href}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t bg-muted/40 px-3.5 py-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-3">
              <span>↑↓ navegar</span>
              <span>↵ abrir</span>
              <span>Esc cerrar</span>
            </div>
            <span>{filtered.length} accesos disponibles</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
