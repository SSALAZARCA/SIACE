
'use server';
/**
 * @fileOverview Flow para generar texto para las secciones de renovación de programas.
 */

import {ai} from '@/ai/genkit';
import {
  GenerarTextoRenovacionInputSchema,
  GenerarTextoRenovacionOutputSchema,
  type GenerarTextoRenovacionInput,
  type GenerarTextoRenovacionOutput,
} from '@/ai/schemas/renovacion-schemas';

export type {
  GenerarTextoRenovacionInput,
  GenerarTextoRenovacionOutput,
};

// Define a prompt template for generating section text
const generarTextoPrompt = ai.definePrompt({
  name: 'generarTextoRenovacionPrompt',
  input: { schema: GenerarTextoRenovacionInputSchema },
  output: { schema: GenerarTextoRenovacionOutputSchema },
  prompt: `
    Eres un asistente experto en acreditación académica para instituciones de educación superior en Colombia.
    Tu tarea es generar un borrador de texto para la sección "{{nombreSeccion}}" del documento maestro de renovación de registro calificado para el programa "{{programa.nombre}}".

    Utiliza la siguiente información contextual del programa para redactar un texto coherente, profesional y persuasivo que cumpla con los requisitos de CONACES.
    
    Información del Programa:
    - Nombre: {{programa.nombre}}
    - Nivel: {{programa.nivel}}
    - Código SNIES: {{programa.codigoSnies}}
    - Descripción: {{programa.descripcion}}
    - Perfil de Egreso: {{programa.perfilEgreso}}
    - Justificación del Programa: {{programa.justificacion}}
    - Fecha Última Renovación: {{programa.fechaUltimaRenovacion}}
    - Principales Hallazgos de Autoevaluación:
      {{#each programa.principalesHallazgosAutoevaluacion}}
      - {{{this}}}
      {{/each}}
    - Objetivos Estratégicos Institucionales Relevantes:
      {{#each programa.objetivosEstrategicosInstitucionales}}
      - {{{this}}}
      {{/each}}
    - Normativa Aplicable: {{programa.normativaInternaAplicable}}
    - Equipo de Renovación Típico: {{programa.equipoTipicoRenovacion}}
    - Modificaciones Propuestas Anteriores: {{programa.modificacionesPropuestasAnteriores}}
    - Recursos Destacados: {{programa.recursosDestacados}}
    - Convenios Relevantes: {{programa.conveniosRelevantes}}

    Instrucciones específicas para la sección "{{nombreSeccion}}":
    - Si la sección es "Justificación del Programa", expande la justificación existente, conectándola con el contexto nacional, las necesidades del sector de defensa y los objetivos institucionales.
    - Si la sección es "Contexto de la solicitud y motivos", elabora un párrafo que introduzca el proceso de renovación, mencione la fecha de la última renovación y resuma los motivos principales para la solicitud actual, basándote en los hallazgos de la autoevaluación.
    - Para otras secciones, genera un texto apropiado y relevante utilizando la información proporcionada.

    El texto generado debe ser un párrafo o una serie de párrafos bien estructurados.
  `,
});

// Define the flow
const generarTextoFlow = ai.defineFlow(
  {
    name: 'generarTextoSeccionRenovacionFlow',
    inputSchema: GenerarTextoRenovacionInputSchema,
    outputSchema: GenerarTextoRenovacionOutputSchema,
  },
  async (input) => {
    const { output } = await generarTextoPrompt(input);
    if (!output) {
      throw new Error("No se pudo generar el texto para la sección.");
    }
    return output;
  }
);


import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";

// Exportable function that clients can call
export async function generarTextoSeccionRenovacion(
  input: GenerarTextoRenovacionInput
): Promise<GenerarTextoRenovacionOutput> {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("No autorizado. Debe iniciar sesión para usar la IA.");
  }
  return await generarTextoFlow(input);
}
