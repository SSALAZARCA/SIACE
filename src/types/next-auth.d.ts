import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
    institucionId?: string | null;
    unidadId?: string | null;
    programaId?: string | null;
  }

  interface Session {
    user: User & {
      id: string;
      role: string;
      institucionId?: string | null;
      unidadId?: string | null;
      programaId?: string | null;
    };
  }
}
