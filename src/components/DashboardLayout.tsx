"use client";

import {
  Home, Settings, Users, BookOpen, BarChart3, FileText, LogOut, Bell, Building2, GraduationCap, Database,
  Sigma, Users2, HeartHandshake, Globe, CalendarCheck, FileUp,
  ClipboardSignature, Anchor, User, Crown, CreditCard, Plug, ChevronRight, ShieldAlert, KeyRound, Target
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import React, { useEffect, useState } from "react";

import { getActiveProgramaIdAction } from "@/app/actions/tenant";
import { ProgramSelector } from "@/components/program-selector";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  SidebarProvider, Sidebar, SidebarBody, SidebarNav, SidebarNavMain,
  SidebarNavLink, SidebarNavHeaderTitle, SidebarToggle,
  SidebarGroup, SidebarGroupHeader, SidebarGroupTitle, SidebarFooter, useSidebar,
  SidebarHeader
} from "@/components/ui/sidebar";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  subItems?: NavItem[];
  roles?: string[];
}

interface ImpersonationState {
  impersonating: boolean;
  institucion?: {
    id: string;
    nombre: string;
    tipologia?: string;
  };
}

const navItems: NavItem[] = [
  { label: "Inicio", href: "/dashboard", icon: Home, roles: ["all"] },
  {
    label: "Funciones Sustantivas (Programas)",
    href: "#",
    icon: Anchor,
    roles: ["Administrador General", "Docente", "Investigador", "Extension", "Bienestar", "Estudiante", "Director de Programa"],
    subItems: [
      { label: "Docencia", href: "/docencia", icon: BookOpen, roles: ["Administrador General", "Docente", "Director de Programa"] },
      { label: "Matriz RAPs (Dec. 1330)", href: "/docencia/raps", icon: Target, roles: ["Administrador General", "Docente", "Director de Programa"] },
      { label: "Investigación", href: "/investigacion", icon: Sigma, roles: ["Administrador General", "Investigador", "Director de Programa"] },
      { label: "Extensión", href: "/extension", icon: Users2, roles: ["Administrador General", "Extension", "Director de Programa"] },
      { label: "Bienestar", href: "/bienestar", icon: HeartHandshake, roles: ["Administrador General", "Bienestar", "Director de Programa"] },
      { label: "Internacionalización", href: "/internacionalizacion", icon: Globe, roles: ["Administrador General", "Internacionalizacion", "Director de Programa"] },
      { label: "Gestión Institucional", href: "/gestion", icon: Building2, roles: ["Administrador General", "Personal Administrativo", "Director de Programa"] },
    ],
  },
  {
    label: "Institucional",
    href: "#",
    icon: Building2,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo"],
    subItems: [
      { label: "Administración", href: "/institucional/administracion", icon: Settings },
      { label: "Investigación", href: "/institucional/investigacion", icon: Sigma },
      { label: "Recursos", href: "/institucional/recursos", icon: Database },
    ],
  },
  {
    label: "Gestión Académica",
    href: "/gestion-academica",
    icon: GraduationCap,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"],
  },
  {
    label: "Gestión Documental",
    href: "/gestion-documental",
    icon: FileText,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"],
  },
  {
    label: "Gestión de Horarios",
    href: "/gestion-horarios",
    icon: CalendarCheck,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"],
    subItems: [
      { label: "Visualizar", href: "/gestion-horarios/visualizar", icon: BookOpen },
      { label: "Generar", href: "/gestion-horarios/generar", icon: FileUp },
      { label: "Asignar Docentes", href: "/gestion-horarios/asignar-docentes", icon: Users },
      { label: "Datos", href: "/gestion-horarios/datos", icon: Database },
      { label: "Informes", href: "/gestion-horarios/informes", icon: ClipboardSignature },
    ],
  },
  {
    label: "Comunicación y Notificaciones",
    href: "/comunicacion-notificaciones",
    icon: Bell,
    roles: ["all"],
  },
  {
    label: "Análisis e Informes",
    href: "/analisis-informes",
    icon: BarChart3,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"],
  },
  {
    label: "Planes de Mejora",
    href: "/planes-mejoramiento",
    icon: FileUp,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"],
  },
  {
    label: "Recolección de Datos",
    href: "#",
    icon: Database,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"],
    subItems: [
      { label: "Ciclos de Evaluación", href: "/recoleccion-datos/ciclos-evaluacion", icon: CalendarCheck },
      { label: "Carga de Evidencias", href: "/recoleccion-datos/carga-evidencias", icon: FileUp },
      { label: "Respuesta a Instrumentos", href: "/recoleccion-datos/respuesta-instrumentos", icon: ClipboardSignature },
      { label: "Revisión de Evaluadores", href: "/recoleccion-datos/revision-evaluadores", icon: User },
    ],
  },
];

const superAdminNavItems: NavItem[] = [
  { label: "Dashboard", href: "/superadmin", icon: Home },
  { label: "Instituciones", href: "/superadmin/instituciones", icon: Building2 },
  { label: "Usuarios Globales", href: "/superadmin/usuarios", icon: Users },
  { label: "Planes", href: "/superadmin/planes", icon: CreditCard },
  { label: "Suscripciones", href: "/superadmin/suscripciones", icon: Crown },
  { label: "Integraciones", href: "/superadmin/integraciones", icon: Plug },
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
  const [activeProgramaId, setActiveProgramaId] = useState<string | null>(null);
  const [impersonation, setImpersonation] = useState<ImpersonationState>({ impersonating: false });

  const publicRoutes = ["/login", "/", "/register"];
  const isPublicRoute = Boolean(
    pathname &&
      publicRoutes.some(
        (route) =>
          pathname === route || (route !== "/" && pathname.startsWith(`${route}/`))
      )
  );

  useEffect(() => {
    if (isPublicRoute || status === "loading") {
      return;
    }

    if (status === "authenticated" && session?.user) {
      setUserData(session.user);
    } else if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [session, status, router, isPublicRoute]);

  useEffect(() => {
    if (isPublicRoute || status !== "authenticated" || !session?.user) return;

    if (session.user.role === "SuperAdmin") {
      fetch("/api/impersonate")
        .then((r) => (r.ok ? r.json() : { impersonating: false }))
        .then((data: ImpersonationState) => setImpersonation(data))
        .catch(() => setImpersonation({ impersonating: false }));
    } else {
      getActiveProgramaIdAction()
        .then((pid) => setActiveProgramaId(pid))
        .catch(() => setActiveProgramaId(null));
    }
  }, [isPublicRoute, status, session, pathname]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (status === "loading" || (!userData && status !== "unauthenticated")) {
    return <div className="flex h-screen items-center justify-center">Cargando...</div>;
  }

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  const handleExitImpersonation = async () => {
    try {
      const csrfToken =
        typeof window !== "undefined" ? window.sessionStorage.getItem("siace_impersonate_csrf") || "" : "";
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

  const filterNavItemsByRole = (items: NavItem[]): NavItem[] => {
    const userRole = userData?.role;
    return items
      .filter((item) => {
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
      });
  };

  const accessibleNavItems =
    userData?.role === "SuperAdmin" && !impersonation.impersonating
      ? superAdminNavItems
      : userData?.role === "SuperAdmin"
        ? navItems
        : filterNavItemsByRole(navItems);

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <Sidebar className="bg-card/80 backdrop-blur-2xl border-r border-white/10 shadow-xl">
          <SidebarHeader className="p-4 border-b">
            <div className="flex items-center justify-between w-full">
              <Link href="/" className="flex items-center gap-2.5 min-w-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-7 w-7 text-primary shrink-0"
                  data-ai-hint="logo"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                </svg>
                <SidebarNavHeaderTitle className="text-lg font-bold tracking-tight text-primary truncate">
                  SIAC-ES
                </SidebarNavHeaderTitle>
              </Link>
              <SidebarToggle />
            </div>
            {(userData?.role !== "SuperAdmin" || impersonation.impersonating) && (
              <div className="mt-2 w-full">
                <ProgramSelector fixedProgramaId={userData?.programaId} activeProgramaId={activeProgramaId} />
              </div>
            )}
          </SidebarHeader>
          <SidebarBody>
            <SidebarNav>
              <SidebarNavMain>
                {accessibleNavItems.map((item) =>
                  item.subItems && item.subItems.length > 0 ? (
                    <SidebarGroup
                      key={item.label}
                      defaultOpen={item.subItems.some((sub) => sub.href && pathname?.startsWith(sub.href))}
                      items={item.subItems}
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
            </SidebarNav>
          </SidebarBody>
          <SidebarFooter>
            {userData && <UserMenu userData={userData} onLogout={handleLogout} compact={false} />}
          </SidebarFooter>
        </Sidebar>
        <DashboardContent
          userData={userData}
          onLogout={handleLogout}
          impersonation={impersonation}
          onExitImpersonation={handleExitImpersonation}
        >
          {children}
        </DashboardContent>
      </div>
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
            <Avatar className="h-9 w-9">
              <AvatarImage src={userData?.image ?? undefined} alt={userData?.name} />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium">{userData?.name}</p>
              <p className="text-xs text-muted-foreground">{userData?.email}</p>
              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary">
                {getUserRoleDisplay(userData)}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/perfil">Mi Perfil</Link>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onLogout} className="text-red-600 focus:text-red-600">
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarImage src={userData?.image ?? undefined} alt={userData?.name} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{userData?.name ?? "Usuario"}</p>
        <p className="text-xs text-muted-foreground truncate">{userData?.email}</p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 rounded-full shrink-0" aria-label="Opciones de usuario">
            <Settings className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium">{userData?.name}</p>
              <p className="text-xs text-muted-foreground">{userData?.email}</p>
              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary">
                {getUserRoleDisplay(userData)}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/perfil">Mi Perfil</Link>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onLogout} className="text-red-600 focus:text-red-600">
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
  onLogout,
  impersonation,
  onExitImpersonation,
}: {
  children: React.ReactNode;
  userData: any;
  onLogout: () => void;
  impersonation: ImpersonationState;
  onExitImpersonation: () => void;
}) {
  const { isOpen, setIsOpen } = useSidebar();

  return (
    <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
      {impersonation.impersonating && impersonation.institucion && (
        <div
          role="status"
          className="bg-amber-500/15 border-b border-amber-500/40 px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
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
          className="bg-blue-500/10 border-b border-blue-500/30 px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-blue-600 shrink-0" />
            <span>Tu cuenta usa una contraseña temporal. Te recomendamos actualizarla en tu perfil.</span>
          </div>
          <Link href="/perfil" className="font-semibold underline text-primary">
            Cambiar contraseña
          </Link>
        </div>
      )}

      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            {!isOpen && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(true)}
                aria-label="Expandir barra lateral"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                {getUserRoleDisplay(userData)}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {userData?.role === "SuperAdmin" ? "Panel de SuperAdministrador" : "Sistema Integrado de Calidad"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {userData && <UserMenu userData={userData} onLogout={onLogout} compact />}
          </div>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
    </div>
  );
}

export { DashboardLayout };