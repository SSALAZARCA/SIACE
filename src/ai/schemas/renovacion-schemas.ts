
import {z} from 'zod';

export const ProgramaSchema = z.object({
  id: z.string().describe("ID interno del programa"),
  nombre: z.string().describe("Nombre oficial del programa académico."),
  nivel: z.string().describe("Nivel de formación (Ej: Pregrado, Maestría)."),
  codigoSnies: z.string().describe("Código del programa en el sistema SNIES."),
  descripcion: z.string().describe("Descripción general del programa."),
  perfilEgreso: z.string().describe("Perfil del egresado del programa."),
  justificacion: z.string().describe("Justificación de la existencia y pertinencia del programa."),
  fechaUltimaRenovacion: z.string().describe("Fecha de la última renovación del registro calificado."),
  principalesHallazgosAutoevaluacion: z.array(z.string()).describe("Lista de los hallazgos más importantes del último proceso de autoevaluación."),
  objetivosEstrategicosInstitucionales: z.array(z.string()).describe("Lista de objetivos estratégicos de la institución que se relacionan con el programa."),
  normativaInternaAplicable: z.string().describe("Normativa interna relevante para el programa."),
  equipoTipicoRenovacion: z.string().describe("Descripción del equipo humano que típicamente participa en el proceso de renovación."),
  modificacionesPropuestasAnteriores: z.string().describe("Resumen de las modificaciones que se propusieron en renovaciones anteriores."),
  recursosDestacados: z.string().describe("Descripción de los recursos físicos, tecnológicos y bibliográficos más destacados que apoyan al programa."),
  conveniosRelevantes: z.string().describe("Descripción de los convenios nacionales o internacionales más relevantes para el programa."),
});

export const GenerarTextoRenovacionInputSchema = z.object({
  nombreSeccion: z.string().describe("El nombre exacto de la sección del documento maestro para la cual se generará el texto."),
  programa: ProgramaSchema.describe("Objeto que contiene toda la información contextual del programa académico."),
});
export type GenerarTextoRenovacionInput = z.infer<typeof GenerarTextoRenovacionInputSchema>;


export const GenerarTextoRenovacionOutputSchema = z.object({
  textoGenerado: z.string().describe("El texto generado por la IA para la sección especificada."),
});
export type GenerarTextoRenovacionOutput = z.infer<typeof GenerarTextoRenovacionOutputSchema>;
