"use client";

import {
  Home, Settings, Users, BookOpen, BarChart3, FileText, LogOut, Bell, Building2, GraduationCap, Database,
  Sigma, Users2, HeartHandshake, Globe, CalendarCheck, FileUp,
  ClipboardSignature, Anchor, User, Crown, CreditCard, Plug, ChevronRight
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import React, { useEffect, useState } from "react";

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
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  subItems?: NavItem[];
  roles?: string[];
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
      { label: "Investigación", href: "/investigacion", icon: Sigma, roles: ["Administrador General", "Investigador", "Director de Programa"] },
      { label: "Extensión", href: "/extension", icon: Users2, roles: ["Administrador General", "Extension", "Director de Programa"] },
      { label: "Bienestar", href: "/bienestar", icon: HeartHandshake, roles: ["Administrador General", "Bienestar", "Director de Programa"] },
      { label: "Internacionalización", href: "/internacionalizacion", icon: Globe, roles: ["Administrador General", "Internacionalizacion", "Director de Programa"] },
      { label: "Gestión Institucional", href: "/gestion", icon: Building2, roles: ["Administrador General", "Personal Administrativo", "Director de Programa"] },
    ]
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
    ]
  },
  {
    label: "Gestión Académica",
    href: "/gestion-academica",
    icon: GraduationCap,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"]
  },
  {
    label: "Gestión Documental",
    href: "/gestion-documental",
    icon: FileText,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"]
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
    ]
  },
  {
    label: "Comunicación y Notificaciones",
    href: "/comunicacion-notificaciones",
    icon: Bell,
    roles: ["all"]
  },
  {
    label: "Análisis e Informes",
    href: "/analisis-informes",
    icon: BarChart3,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"]
  },
  {
    label: "Planes de Mejora",
    href: "/planes-mejoramiento",
    icon: FileUp,
    roles: ["Administrador General", "Director de Programa", "Personal Administrativo", "Encargado de Unidad"]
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
    ]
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

const userRolesOrder = [
  "SuperAdmin", "Administrador General", "Director de Programa",
  "Personal Administrativo", "Encargado de Unidad", "Docente", "Investigador", "Invitado"
];

function getUserRoleDisplay(userData: any): string {
  if (!userData?.role) return "Invitado";
  return userData.role;
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [userData, setUserData] = useState<any>(null);

  const publicRoutes = ["/login", "/", "/register"];
  const isPublicRoute = Boolean(
    pathname &&
      publicRoutes.some(
        (route) =>
          pathname === route || (route !== "/" && pathname.startsWith(`${route}/`))
      )
  );

  useEffect(() => {
    if (isPublicRoute) {
      return;
    }

    if (status === "loading") {
      return;
    }

    if (status === "authenticated" && session?.user) {
      setUserData(session.user);
    } else if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [session, status, router, isPublicRoute]);

  // Para rutas públicas: renderizar children directamente sin shell de dashboard
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Si está resolviendo la sesión en rutas protegidas, mostrar indicador de carga
  if (status === "loading" || (!userData && status !== "unauthenticated")) {
    return <div className="flex h-screen items-center justify-center">Cargando...</div>;
  }

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  const filterNavItemsByRole = (items: NavItem[]): NavItem[] => {
    const userRole = userData?.role;
    return items.filter(item => {
      if (!item.roles) return true;
      if (item.roles.includes("all")) return true;
      if (userRole) return item.roles.includes(userRole);
      return false;
    }).map(item => {
      if (item.subItems) {
        return { ...item, subItems: filterNavItemsByRole(item.subItems) };
      }
      return item;
    });
  };

  const accessibleNavItems = userData?.role === "SuperAdmin" ? superAdminNavItems : filterNavItemsByRole(navItems);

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
            {userData?.role !== "SuperAdmin" && (
              <div className="mt-2 w-full">
                <ProgramSelector fixedProgramaId={userData?.programaId} activeProgramaId={null} />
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
                      defaultOpen={
                        item.subItems.some(sub => sub.href && pathname?.startsWith(sub.href))
                      }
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
            {userData && <UserNav userData={userData} onLogout={handleLogout} />}
          </SidebarFooter>
        </Sidebar>
        <DashboardContent userData={userData} onLogout={handleLogout}>
          {children}
        </DashboardContent>
      </div>
    </SidebarProvider>
  );
}

function UserNav({ userData, onLogout }: { userData: any; onLogout: () => void }) {
  const name = userData?.name ?? "";
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "U";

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
          <DropdownMenuItem onClick={onLogout} className="text-red-600 focus:text-red-600">
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function UserNavHeader({ userData, onLogout }: { userData: any; onLogout: () => void }) {
  const name = userData?.name ?? "";
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "U";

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
        <DropdownMenuItem onClick={onLogout} className="text-red-600 focus:text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          Cerrar Sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DashboardContent({ children, userData, onLogout }: { children: React.ReactNode; userData: any; onLogout: () => void }) {
  const { isOpen, setIsOpen } = useSidebar();

  return (
    <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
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
            {userData && <UserNavHeader userData={userData} onLogout={onLogout} />}
          </div>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
    </div>
  );
}

export { DashboardLayout };