"use client";

import {
  Anchor,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  Check,
  ChevronRight,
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
  KeyRound,
  Layers,
  LogOut,
  Menu,
  Plug,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sigma,
  Target,
  User,
  Users,
  Users2,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { CommandPalette } from "@/components/command-palette";
import { GuidedTour, triggerGuidedTour } from "@/components/guided-tour";
import { ProgramSelector, type ProgramOption } from "@/components/program-selector";
import { ThemeToggle } from "@/components/theme-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sidebar,
  SidebarBody,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupHeader,
  SidebarGroupTitle,
  SidebarHeader,
  SidebarNav,
  SidebarNavHeaderTitle,
  SidebarNavLink,
  SidebarNavMain,
  SidebarProvider,
  SidebarSectionLabel,
  SidebarToggle,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  subItems?: NavItem[];
  roles?: string[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface ImpersonationState {
  impersonating: boolean;
  institucion?: {
    id: string;
    nombre: string;
    tipologia?: string | null;
  };
}

interface ShellContextData {
  institucion: {
    id: string;
    nombre: string;
    tipologia: string | null;
  } | null;
  activeProgramaId: string | null;
  activeProgramaNombre: string | null;
  programs: ProgramOption[];
  unreadNotifications: number;
  recentNotifications: {
    id: string;
    asunto: string;
    mensaje: string;
    leida: boolean;
    fecha: string;
    urlDestino: string | null;
  }[];
}

const ROLES_GESTION = [
  "Administrador General",
  "Director de Programa",
  "Personal Administrativo",
  "Encargado de Unidad",
  "Coordinador de Calidad",
];

const ROLES_SUSTANTIVOS = [
  "Administrador General",
  "Director de Programa",
  "Personal Administrativo",
  "Encargado de Unidad",
  "Docente",
  "Investigador",
  "Par Evaluador Interno",
  "Par Evaluador Externo",
  "Coordinador de Calidad",
  "Comité de Currículo",
  "Comité de Investigación",
  "Extension",
  "Bienestar",
  "Internacionalizacion",
];

const navSections: NavSection[] = [
  {
    title: "Principal",
    items: [
      { label: "Inicio", href: "/dashboard", icon: Home, roles: ["all"] },
      { label: "Notificaciones", href: "/comunicacion-notificaciones", icon: Bell, roles: ["all"] },
    ],
  },
  {
    title: "Ejes Misionales",
    items: [
      {
        label: "Funciones Sustantivas",
        href: "#",
        icon: Anchor,
        roles: [...ROLES_SUSTANTIVOS, "Estudiante"],
        subItems: [
          { label: "Docencia", href: "/docencia", icon: BookOpen, roles: ["Administrador General", "Docente", "Director de Programa", "Coordinador de Calidad"] },
          { label: "Matriz RAPs (Dec. 1330)", href: "/docencia/raps", icon: Target, roles: ["Administrador General", "Docente", "Director de Programa", "Coordinador de Calidad"] },
          { label: "Investigación", href: "/investigacion", icon: Sigma, roles: ["Administrador General", "Investigador", "Director de Programa", "Comité de Investigación"] },
          { label: "Extensión", href: "/extension", icon: Users2, roles: ["Administrador General", "Extension", "Director de Programa"] },
          { label: "Bienestar", href: "/bienestar", icon: HeartHandshake, roles: ["Administrador General", "Bienestar", "Director de Programa"] },
          { label: "Internacionalización", href: "/internacionalizacion", icon: Globe, roles: ["Administrador General", "Internacionalizacion", "Director de Programa"] },
          { label: "Gestión Institucional", href: "/gestion", icon: Building2, roles: ROLES_GESTION },
        ],
      },
      {
        label: "Institucional",
        href: "#",
        icon: Building2,
        roles: ROLES_GESTION,
        subItems: [
          { label: "Administración", href: "/institucional/administracion", icon: Settings },
          { label: "Investigación", href: "/institucional/investigacion", icon: Sigma },
          { label: "Recursos", href: "/institucional/recursos", icon: Database },
        ],
      },
    ],
  },
  {
    title: "Calidad y Acreditación",
    items: [
      { label: "Análisis e Informes", href: "/analisis-informes", icon: BarChart3, roles: ROLES_GESTION },
      { label: "Planes de Mejora", href: "/planes-mejoramiento", icon: FileUp, roles: ROLES_SUSTANTIVOS },
      { label: "PAPMI", href: "/papmi", icon: ShieldCheck, roles: ROLES_SUSTANTIVOS },
      {
        label: "Recolección de Datos",
        href: "#",
        icon: Database,
        roles: ROLES_SUSTANTIVOS,
        subItems: [
          { label: "Ciclos de Evaluación", href: "/recoleccion-datos/ciclos-evaluacion", icon: CalendarCheck },
          { label: "Carga de Evidencias", href: "/recoleccion-datos/carga-evidencias", icon: FileUp },
          { label: "Instrumentos", href: "/recoleccion-datos/respuesta-instrumentos", icon: ClipboardSignature },
          { label: "Revisión Evaluadores", href: "/recoleccion-datos/revision-evaluadores", icon: User },
          { label: "Evaluación Externa", href: "/recoleccion-datos/evaluacion-externa", icon: Award },
        ],
      },
      {
        label: "Soporte Externo (MEN/CNA)",
        href: "#",
        icon: Award,
        roles: ROLES_SUSTANTIVOS,
        subItems: [
          { label: "Panel General MEN/CNA", href: "/soporte-externo", icon: Compass },
          { label: "SNIES — Población", href: "/soporte-externo/snies/poblacion-estudiantil", icon: Database },
          { label: "SNIES — Recurso Humano", href: "/soporte-externo/snies/recurso-humano", icon: Users },
          { label: "CNA Pregrado (Cuadros)", href: "/soporte-externo/acreditacion/cuadro-01", icon: Award },
          { label: "CNA Institucional", href: "/soporte-externo/acreditacion-institucional/info-general-ies", icon: Building2 },
          { label: "Renovación Reg. Calificado", href: "/soporte-externo/renovacion", icon: FileText },
        ],
      },
    ],
  },
  {
    title: "Operación Académica",
    items: [
      { label: "Gestión Académica", href: "/gestion-academica", icon: GraduationCap, roles: ROLES_GESTION },
      { label: "Gestión Documental", href: "/gestion-documental", icon: FileText, roles: ROLES_GESTION },
      {
        label: "Gestión de Horarios",
        href: "#",
        icon: CalendarCheck,
        roles: ROLES_GESTION,
        subItems: [
          { label: "Visualizar", href: "/gestion-horarios/visualizar", icon: BookOpen },
          { label: "Generar (CSP)", href: "/gestion-horarios/generar", icon: FileUp },
          { label: "Asignar Docentes", href: "/gestion-horarios/asignar-docentes", icon: Users },
          { label: "Datos Base", href: "/gestion-horarios/datos", icon: Database },
          { label: "Informes", href: "/gestion-horarios/informes", icon: ClipboardSignature },
        ],
      },
    ],
  },
  {
    title: "Administración IES/IU",
    items: [
      {
        label: "Administración",
        href: "#",
        icon: Settings,
        roles: ["Administrador General", "Director de Programa"],
        subItems: [
          { label: "Panel Administrativo", href: "/admin/dashboard", icon: BarChart3, roles: ["Administrador General"] },
          { label: "Usuarios y Roles", href: "/admin/gestion-usuarios", icon: Users, roles: ["Administrador General", "Director de Programa"] },
          { label: "Unidades y Facultades", href: "/admin/gestion-unidades", icon: Building2, roles: ["Administrador General"] },
          { label: "Programas Académicos", href: "/admin/gestion-programas", icon: GraduationCap, roles: ["Administrador General"] },
          { label: "Modelos de Calidad", href: "/admin/gestion-modelos", icon: Layers, roles: ["Administrador General"] },
          { label: "Flujos y Procesos", href: "/admin/configuracion-flujos", icon: Settings, roles: ["Administrador General"] },
        ],
      },
      { label: "Centro de Ayuda", href: "/ayuda", icon: HelpCircle, roles: ["all"] },
    ],
  },
];

const superAdminSections: NavSection[] = [
  {
    title: "Plataforma Multi-IES",
    items: [
      { label: "Panel Global", href: "/superadmin", icon: Home },
      { label: "Instituciones (IES/IU)", href: "/superadmin/instituciones", icon: Building2 },
      { label: "Usuarios Globales", href: "/superadmin/usuarios", icon: Users },
    ],
  },
  {
    title: "Comercial y Operación",
    items: [
      { label: "Planes y Tarifas", href: "/superadmin/planes", icon: CreditCard },
      { label: "Suscripciones", href: "/superadmin/suscripciones", icon: Crown },
      { label: "Integraciones API", href: "/superadmin/integraciones", icon: Plug },
    ],
  },
  {
    title: "Soporte",
    items: [{ label: "Centro de Ayuda", href: "/ayuda", icon: HelpCircle }],
  },
];

function getUserRoleDisplay(userData: { role?: string } | null): string {
  if (!userData?.role) return "Invitado";
  return userData.role;
}

function getInitials(name?: string | null): string {
  if (!name) return "U";
  return (
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"
  );
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [userData, setUserData] = useState<any>(null);
  const [shellCtx, setShellCtx] = useState<ShellContextData>({
    institucion: null,
    activeProgramaId: null,
    activeProgramaNombre: null,
    programs: [],
    unreadNotifications: 0,
    recentNotifications: [],
  });
  const [impersonation, setImpersonation] = useState<ImpersonationState>({ impersonating: false });

  const publicRoutes = ["/login", "/", "/register"];
  const isPublicRoute = Boolean(
    pathname &&
      publicRoutes.some(
        (route) => pathname === route || (route !== "/" && pathname.startsWith(`${route}/`))
      )
  );

  useEffect(() => {
    if (isPublicRoute || status === "loading") return;

    if (status === "authenticated" && session?.user) {
      setUserData(session.user);
    } else if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [session, status, router, isPublicRoute]);

  useEffect(() => {
    if (isPublicRoute || status !== "authenticated" || !session?.user) return;

    const controller = new AbortController();

    fetch("/api/shell-context", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setImpersonation(data.impersonation || { impersonating: false });
        setShellCtx({
          institucion: data.institucion ?? null,
          activeProgramaId: data.activeProgramaId ?? null,
          activeProgramaNombre: data.activeProgramaNombre ?? null,
          programs: Array.isArray(data.programs) ? data.programs : [],
          unreadNotifications: data.unreadNotifications ?? 0,
          recentNotifications: Array.isArray(data.recentNotifications)
            ? data.recentNotifications
            : [],
        });
      })
      .catch(() => {
        // Ignorar abortos de navegación o fallos transitorios
      });

    return () => controller.abort();
  }, [isPublicRoute, status, session, pathname]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (status === "loading" || (!userData && status !== "unauthenticated")) {
    return (
      <div className="flex h-screen bg-background">
        <div className="hidden lg:flex w-72 flex-col border-r bg-card p-4 gap-4">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-9 w-full" />
          <div className="space-y-2 pt-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          <div className="h-16 border-b px-6 flex items-center justify-between">
            <Skeleton className="h-6 w-52" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-44" />
              <Skeleton className="h-9 w-9 rounded-full" />
            </div>
          </div>
          <div className="p-6 space-y-6">
            <Skeleton className="h-10 w-80" />
            <div className="grid gap-6 md:grid-cols-3">
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  const handleExitImpersonation = async () => {
    try {
      const csrfToken =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem("siace_impersonate_csrf") || ""
          : "";
      const res = await fetch("/api/impersonate", {
        method: "DELETE",
        headers: { "x-csrf-token": csrfToken },
      });
      if (res.ok) {
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem("siace_impersonate_csrf");
        }
        setImpersonation({ impersonating: false });
        router.push("/superadmin/instituciones");
        router.refresh();
      }
    } catch (e) {
      console.error("Error saliendo de suplantación:", e);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      const res = await fetch("/api/shell-context", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
      if (!res.ok) return;
      setShellCtx((prev) => ({
        ...prev,
        unreadNotifications: Math.max(0, prev.unreadNotifications - 1),
        recentNotifications: prev.recentNotifications.map((n) =>
          n.id === id ? { ...n, leida: true } : n
        ),
      }));
    } catch {
      // ignore
    }
  };

  const filterNavItemsByRole = (items: NavItem[]): NavItem[] => {
    const userRole = userData?.role;
    return items
      .filter((item) => {
        if (userRole === "SuperAdmin") return true;
        if (!item.roles) return true;
        if (item.roles.includes("all")) return true;
        if (userRole) return item.roles.includes(userRole);
        return false;
      })
      .map((item) => {
        if (item.subItems) {
          return { ...item, subItems: filterNavItemsByRole(item.subItems) };
        }
        return item;
      })
      .filter((item) => !item.subItems || item.subItems.length > 0);
  };

  const isGlobalSuperAdmin = userData?.role === "SuperAdmin" && !impersonation.impersonating;
  const accessibleSections = isGlobalSuperAdmin
    ? superAdminSections
    : navSections
        .map((section) => ({
          ...section,
          items: filterNavItemsByRole(section.items),
        }))
        .filter((section) => section.items.length > 0);

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background text-foreground overflow-hidden">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center justify-between w-full gap-2">
              <Link
                href={isGlobalSuperAdmin ? "/superadmin" : "/dashboard"}
                className="flex items-center gap-2.5 min-w-0"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shrink-0">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <SidebarNavHeaderTitle className="text-base font-extrabold tracking-tight text-foreground truncate">
                  SIAC<span className="text-primary">-ES</span>
                </SidebarNavHeaderTitle>
              </Link>
              <SidebarToggle />
            </div>

            {!isGlobalSuperAdmin && (
              <div className="w-full">
                <ProgramSelector
                  fixedProgramaId={userData?.programaId}
                  activeProgramaId={shellCtx.activeProgramaId}
                  activeProgramaNombre={shellCtx.activeProgramaNombre}
                  programs={shellCtx.programs}
                />
              </div>
            )}
          </SidebarHeader>

          <SidebarBody>
            <SidebarNav>
              {accessibleSections.map((section) => (
                <div key={section.title} className="space-y-1">
                  <SidebarSectionLabel>{section.title}</SidebarSectionLabel>
                  <SidebarNavMain>
                    {section.items.map((item) =>
                      item.subItems && item.subItems.length > 0 ? (
                        <SidebarGroup
                          key={item.label}
                          defaultOpen={item.subItems.some(
                            (sub) => sub.href && pathname?.startsWith(sub.href)
                          )}
                          items={item.subItems.map((sub) => ({
                            ...sub,
                            active:
                              pathname === sub.href ||
                              (sub.href !== "/soporte-externo" &&
                                Boolean(pathname?.startsWith(`${sub.href}/`))),
                          }))}
                        >
                          <SidebarGroupHeader>
                            <SidebarGroupTitle icon={item.icon}>{item.label}</SidebarGroupTitle>
                          </SidebarGroupHeader>
                        </SidebarGroup>
                      ) : (
                        <SidebarNavLink
                          key={item.label}
                          href={item.href}
                          icon={item.icon}
                          active={pathname === item.href}
                          label={item.label}
                        >
                          {item.label}
                        </SidebarNavLink>
                      )
                    )}
                  </SidebarNavMain>
                </div>
              ))}
            </SidebarNav>
          </SidebarBody>

          <SidebarFooter>
            {userData && <UserMenu userData={userData} onLogout={handleLogout} compact={false} />}
          </SidebarFooter>
        </Sidebar>

        <DashboardContent
          userData={userData}
          shellCtx={shellCtx}
          isGlobalSuperAdmin={isGlobalSuperAdmin}
          onLogout={handleLogout}
          impersonation={impersonation}
          onExitImpersonation={handleExitImpersonation}
          onMarkNotificationRead={handleMarkNotificationRead}
        >
          {children}
        </DashboardContent>
      </div>

      <GuidedTour
        role={userData?.role}
        impersonating={impersonation.impersonating}
        userId={userData?.id}
      />
    </SidebarProvider>
  );
}

function UserMenu({
  userData,
  onLogout,
  compact,
}: {
  userData: any;
  onLogout: () => void;
  compact: boolean;
}) {
  const initials = getInitials(userData?.name);

  if (compact) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-9 w-9 rounded-full" aria-label="Menú de usuario">
            <Avatar className="h-9 w-9 border border-border">
              <AvatarImage src={userData?.image ?? undefined} alt={userData?.name} />
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-semibold leading-none">{userData?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{userData?.email}</p>
              <span className="mt-1 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-primary/10 text-primary">
                {getUserRoleDisplay(userData)}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/perfil">
              <User className="mr-2 h-4 w-4" />
              Mi Perfil y Contraseña
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/ayuda">
              <HelpCircle className="mr-2 h-4 w-4" />
              Centro de Ayuda
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => triggerGuidedTour()}>
            <Compass className="mr-2 h-4 w-4 text-primary" />
            Repetir Visita Guiada
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Avatar className="h-8 w-8 shrink-0 border border-border">
        <AvatarImage src={userData?.image ?? undefined} alt={userData?.name} />
        <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold truncate">{userData?.name ?? "Usuario"}</p>
        <p className="text-[11px] text-muted-foreground truncate">{getUserRoleDisplay(userData)}</p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg shrink-0 text-muted-foreground hover:text-foreground"
            aria-label="Opciones de usuario"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-semibold">{userData?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{userData?.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/perfil">Mi Perfil</Link>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => triggerGuidedTour()}>
            <Compass className="mr-2 h-4 w-4 text-primary" />
            Visita Guiada
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function DashboardContent({
  children,
  userData,
  shellCtx,
  isGlobalSuperAdmin,
  onLogout,
  impersonation,
  onExitImpersonation,
  onMarkNotificationRead,
}: {
  children: React.ReactNode;
  userData: any;
  shellCtx: ShellContextData;
  isGlobalSuperAdmin: boolean;
  onLogout: () => void;
  impersonation: ImpersonationState;
  onExitImpersonation: () => void;
  onMarkNotificationRead: (id: string) => void;
}) {
  const { isOpen, setIsOpen, setIsMobileOpen } = useSidebar();
  const activeInst = impersonation.impersonating
    ? impersonation.institucion
    : shellCtx.institucion;

  return (
    <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
      {impersonation.impersonating && impersonation.institucion && (
        <div
          role="status"
          className="bg-amber-500/15 border-b border-amber-500/40 px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              Modo Suplantación SuperAdmin activo:{" "}
              <strong>{impersonation.institucion.nombre}</strong>
              {impersonation.institucion.tipologia ? ` (${impersonation.institucion.tipologia})` : ""}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            onClick={onExitImpersonation}
            aria-label="Salir del modo suplantación"
          >
            Salir de suplantación
          </Button>
        </div>
      )}

      {userData?.debeCambiarPassword && (
        <div
          role="status"
          className="bg-blue-500/10 border-b border-blue-500/30 px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>Tu cuenta usa una contraseña temporal. Te recomendamos actualizarla en tu perfil.</span>
          </div>
          <Link href="/perfil" className="font-semibold underline text-primary">
            Cambiar contraseña
          </Link>
        </div>
      )}

      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-6">
          {/* Izquierda: Menú móvil + Breadcrumbs + Contexto IES/IU */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Abrir menú de navegación"
              className="lg:hidden h-9 w-9 text-muted-foreground hover:text-foreground shrink-0"
            >
              <Menu className="h-5 w-5" />
            </Button>

            {!isOpen && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(true)}
                aria-label="Expandir barra lateral"
                className="hidden lg:inline-flex h-8 w-8 text-muted-foreground hover:text-foreground shrink-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}

            <div className="flex flex-col min-w-0">
              <Breadcrumbs homeHref={isGlobalSuperAdmin ? "/superadmin" : "/dashboard"} />
              <div className="flex items-center gap-2 min-w-0 mt-0.5">
                {activeInst ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground truncate max-w-[260px]">
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{activeInst.nombre}</span>
                    {activeInst.tipologia && (
                      <Badge variant="secondary" className="hidden xl:inline-flex text-[10px] px-1.5 py-0 h-4">
                        {activeInst.tipologia}
                      </Badge>
                    )}
                  </span>
                ) : (
                  <span className="text-xs font-medium text-muted-foreground truncate">
                    {isGlobalSuperAdmin ? "Panel Global Multi-IES / IU" : "Sistema Integral de Calidad"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Derecha: Buscador Ctrl+K + Notificaciones + Visita Guiada + Tema + Usuario */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <CommandPalette
              role={userData?.role}
              impersonating={impersonation.impersonating}
            />

            {/* Campana de Notificaciones */}
            {!isGlobalSuperAdmin && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    data-tour="notifications"
                    aria-label="Ver notificaciones"
                    className="relative h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    <Bell className="h-4 w-4" />
                    {shellCtx.unreadNotifications > 0 && (
                      <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                        {shellCtx.unreadNotifications > 9 ? "9+" : shellCtx.unreadNotifications}
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0">
                  <div className="flex items-center justify-between border-b px-4 py-2.5">
                    <span className="text-sm font-semibold">Notificaciones</span>
                    <Badge variant="secondary" className="text-[11px]">
                      {shellCtx.unreadNotifications} sin leer
                    </Badge>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y">
                    {shellCtx.recentNotifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                        No tienes notificaciones pendientes.
                      </div>
                    ) : (
                      shellCtx.recentNotifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs transition-colors ${
                            n.leida ? "bg-transparent opacity-75" : "bg-primary/[0.04]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-foreground leading-snug">{n.asunto}</p>
                            {!n.leida && (
                              <button
                                type="button"
                                onClick={() => onMarkNotificationRead(n.id)}
                                title="Marcar como leída"
                                aria-label="Marcar notificación como leída"
                                className="rounded p-1 text-primary hover:bg-primary/10 shrink-0"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-muted-foreground line-clamp-2">{n.mensaje}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="border-t p-2 text-center">
                    <Button asChild variant="ghost" size="sm" className="w-full h-8 text-xs">
                      <Link href="/comunicacion-notificaciones">Ver todas las notificaciones</Link>
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            )}

            {/* Botón de Visita Guiada */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => triggerGuidedTour()}
              data-tour="tour-trigger"
              aria-label="Iniciar visita guiada interactiva"
              title="Iniciar visita guiada"
              className="h-9 w-9 rounded-lg text-muted-foreground hover:text-primary"
            >
              <Compass className="h-4 w-4" />
            </Button>

            <ThemeToggle />

            {userData && <UserMenu userData={userData} onLogout={onLogout} compact />}
          </div>
        </div>
      </header>

      <main data-tour="main-content" className="flex-1 overflow-y-auto p-4 lg:p-6">
        {children}
      </main>
    </div>
  );
}

export { DashboardLayout };