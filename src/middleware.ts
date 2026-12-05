import { withAuth } from "next-auth/middleware";

const ROLES_GESTION_ACADEMICA = [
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

export default withAuth({
  callbacks: {
    authorized: ({ req, token }) => {
      if (!token) return false;

      const path = req.nextUrl.pathname;
      const role = (token.role as string) || "";

      // SuperAdmin tiene acceso a todo
      if (role === "SuperAdmin") return true;

      if (path.startsWith("/superadmin")) {
        return false;
      }

      if (path.startsWith("/admin")) {
        if (role === "Administrador General") return true;
        if (path === "/admin/gestion-usuarios" && role === "Director de Programa") return true;
        return false;
      }

      if (
        path.startsWith("/gestion-academica") ||
        path.startsWith("/gestion-horarios") ||
        path.startsWith("/gestion-documental") ||
        path.startsWith("/analisis-informes")
      ) {
        return ROLES_GESTION_ACADEMICA.includes(role);
      }

      if (
        path.startsWith("/docencia") ||
        path.startsWith("/investigacion") ||
        path.startsWith("/extension") ||
        path.startsWith("/bienestar") ||
        path.startsWith("/internacionalizacion") ||
        path.startsWith("/gestion") ||
        path.startsWith("/institucional") ||
        path.startsWith("/soporte-externo") ||
        path.startsWith("/recoleccion-datos") ||
        path.startsWith("/planes-mejoramiento") ||
        path.startsWith("/papmi") ||
        path.startsWith("/api/ai-fill")
      ) {
        return ROLES_SUSTANTIVOS.includes(role);
      }

      return true;
    },
  },
});

export const config = {
  matcher: [
    "/((?!api/auth|api/health|_next/static|_next/image|images|favicon.ico|login|register|$).*)",
  ],
};
