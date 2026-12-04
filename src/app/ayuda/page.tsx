
"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const AyudaPage = () => {
  const faqs = [
    {
      question: "¿Cómo gestiono usuarios y roles?",
      answer: "Dirígete a la sección 'Administración > Gestión Usuarios'. Allí podrás crear, editar y asignar roles a los usuarios del sistema.",
    },
    {
      question: "¿Dónde configuro los modelos de calidad?",
      answer: "La configuración de modelos, factores, características e indicadores se realiza en 'Administración > Gestión Modelos'.",
    },
    {
      question: "¿Cómo inicio un ciclo de evaluación?",
      answer: "Los ciclos de evaluación se gestionan en 'Recolección Datos > Ciclos Evaluación'. Desde allí puedes crear nuevos ciclos, definir sus parámetros y asociar programas.",
    },
    {
      question: "¿Dónde cargo las evidencias para un ciclo?",
      answer: "Las evidencias se cargan en 'Recolección Datos > Cargar Evidencias', vinculándolas al ciclo y criterio correspondiente.",
    },
    {
      question: "¿Cómo consulto los informes de resultados?",
      answer: "El 'Análisis Informes' te permite visualizar KPIs y tendencias. Los reportes consolidados y la generación de documentos específicos se encuentran en desarrollo.",
    },
    {
        question: "¿Cómo genero los cuadros maestros para el CNA?",
        answer: "En el módulo 'Soporte Externo', selecciona la opción 'Acreditación CNA (Pregrado)', 'Acreditación CNA (Posgrado)' o 'Acreditación Institucional'. Luego, elige el programa académico (si aplica) y el cuadro maestro específico que deseas diligenciar y generar.",
    },
    {
        question: "¿Dónde se encuentran las plantillas para SNIES?",
        answer: "En el módulo 'Soporte Externo', selecciona la opción 'SNIES'. Desde allí podrás acceder a las diferentes plantillas para el cargue de información al Sistema Nacional de Información de la Educación Superior.",
    }
  ];

  return (
    <div className="container pt-20 pb-10">
      <h1 className="scroll-m-20 pb-4 text-3xl font-semibold tracking-tight first:mt-0">
        Ayuda y Preguntas Frecuentes (FAQ)
      </h1>
      <p className="leading-7 text-muted-foreground mb-8">
        Encuentra respuestas a preguntas comunes sobre el uso del SIAC-ES.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Preguntas Frecuentes</CardTitle>
          <CardDescription>
            Si no encuentras la respuesta aquí, por favor contacta al soporte técnico.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
};

export default AyudaPage;
