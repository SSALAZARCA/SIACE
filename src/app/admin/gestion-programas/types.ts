// src/app/admin/gestion-programas/types.ts

// Type for subjects in Plan de Estudios
export interface Subject {
    id: string;
    codigo: string;
    nombre: string;
    creditos: number;
    semestre: number;
}

// Type for the main educational program
export interface ProgramaEducativo {
    id: string;
    nombre: string;
    codigoESNIES?: string;
    unidadResponsableId: string;
    nivel: "Pregrado" | "Especialización" | "Maestría" | "Doctorado" | "Curso" | "Diplomado";
    descripcion?: string;
    perfilEgreso?: string;
    justificacion?: string;
    normatividad?: string;
    estatus: "Activo" | "Inactivo" | "En Creación" | "En Renovación";
}

