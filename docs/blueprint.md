# **App Name**: SIAC-ES (Sistema Integral de Aseguramiento de la Calidad - Educación Superior)

## Core Features:

- Quality Dashboards: Dashboards for visualizing the state of quality metrics, filterable by 'Función Sustantiva' (Docencia, Investigación, etc.).
- Digital Instrument Application: Digital forms and surveys tailored to collect data for each 'Función Sustantiva', ensuring targeted feedback from relevant stakeholders.
- Document repository: Centralized repository to store documents relevant to 'Funciones Sustantivas'.
- Qualitative Data Analysis: AI-powered tool to analyze qualitative feedback from surveys and identify recurring themes related to each 'Función Sustantiva'.
- Role based Access: User role management to control access to the modules

## Style Guidelines:

- Primary color: Use the green from the Colombian Army's logo (#386641) to reinforce brand identity.
- Secondary color: A light beige or off-white to provide contrast and readability (#F5F5DC).
- Accent: Gold or a muted yellow (#FFD700 or #B8860B) to highlight important actions and elements.
- Clean and professional typography to ensure readability and a formal appearance.
- Use of simple, clear icons to represent different functions and data points. Icons should align with the visual style of the Colombian Army.
- A clear and structured layout that allows users to easily navigate the different modules and features.

## Original User Request:
Quiero crear una aplicación web **altamente específica**  para implementar un **Sistema Integral de Aseguramiento de la Calidad** de los programas de educación del Ejército Nacional de Colombia. La plataforma debe abordar de manera explícita y detallada la calidad de cada una de las **funciones sustantivas de la educación superior** reconocidas en Colombia: **Docencia, Investigación, Extensión o Proyección Social, Bienestar Universitario, Internacionalización y la Gestión Institucional** como soporte transversal.

Define la estructura inicial de la aplicación web con los siguientes módulos, asegurando que cada uno permita la gestión de datos, procesos e indicadores relacionados **directamente con cada función sustantiva**:

1.  **Módulo de Administración y Configuración:**
    * **Gestión de Usuarios y Roles:** Roles que reflejen la estructura militar y académica, con permisos granulares: Administrador General, Director Unidad Educativa, Coordinador de Programa, Jefe Área (Investigación, Extensión, Bienestar, Internacionalización, Planeación/Gestión), Docente (con sub-roles si se requiere enfoque en investigación/extensión), Estudiante, Egresado, Personal Administrativo de áreas clave, Evaluador Interno/Externo. Campos: Nombre, Apellido, Identificación Militar/Cédula, Correo, Rol(es) asignado(s), Unidad Académica/Área(s) de Responsabilidad (referencia).
    * **Gestión de Unidades Académicas/Áreas Clave:** Registro de escuelas, centros, facultades y áreas administrativas/de apoyo relevantes para las funciones sustantivas (ej: Dirección de Bienestar, Centro de Investigación, Oficina de Proyección Social).
    * **Gestión de Programas Educativos:** Registro de programas con Campos: Nombre, Nivel, Unidad Responsable, Descripción, Perfil de Egreso (alineado a competencias), Justificación (pertinencia para el Ejército y el país), Normatividad Aplicable, Estatus.
    * **Gestión de Modelos de Calidad y Acreditación:** Componente crucial para definir los **factores, características e indicadores** que se evaluarán. Este módulo debe permitir configurar modelos que **mapeen explícitamente criterios a cada función sustantiva**. Por ejemplo:
        * *Factor: Docencia* -> *Característica: Currículo* -> *Indicador: Pertinencia del plan de estudios a las necesidades del Ejército.*
        * *Factor: Investigación* -> *Característica: Producción científica* -> *Indicador: Número de publicaciones indexadas por docente tiempo completo.*
        * *Factor: Extensión* -> *Característica: Proyectos de impacto* -> *Indicador: Número de beneficiarios directos de proyectos de proyección social.*
        * *Factor: Bienestar* -> *Característica: Servicios ofrecidos* -> *Indicador: Tasa de uso de servicios de apoyo psicológico por estudiante.*
        * *Factor: Internacionalización* -> *Característica: Movilidad académica* -> *Indicador: Número de convenios de movilidad saliente firmados y activos.*
        * *Factor: Gestión* -> *Característica: Recursos físicos* -> *Indicador: Disponibilidad y adecuación de laboratorios especializados para los programas.*
    * **Configuración de Flujos de Trabajo:** Posibilidad de definir los pasos de un proceso de evaluación o mejora (ej: Recolección de datos [Docencia, Investigación], Análisis por comité [Todas], Elaboración Plan [Todas], Seguimiento [Todas]).

2.  **Módulo de Recolección y Gestión de Datos de Calidad (Por Función Sustantiva):**
    * **Aplicación de Instrumentos:** Despliegue digital de encuestas, formularios, matrices de evaluación **diseñados específicamente para recoger datos e información sobre cada función sustantiva** a través de los distintos actores (encuestas a estudiantes sobre docencia y bienestar, encuestas a docentes sobre investigación y extensión, encuestas a egresados y empleadores sobre pertinencia y resultados, formatos de reporte de proyectos de investigación/extensión, etc.).
    * **Carga de Evidencias Estructuradas:** Funcionalidad para que los responsables carguen documentos, bases de datos, fotos, videos u otros archivos que sirvan como soporte directo del cumplimiento de indicadores **para cada función sustantiva**. La plataforma debe permitir etiquetar/vincular la evidencia a un indicador específico y a la función sustantiva correspondiente. Ej: Adjuntar lista de publicaciones (Evidencia -> Indicador Prod. Científica -> Función Investigación).
    * **Consolidación Automática de Datos:** El sistema debe agregar y organizar automáticamente los datos recolectados por instrumento, indicador y, fundamentalmente, por **Función Sustantiva**.

3.  **Módulo de Análisis y Generación de Informes (Enfocado en Funciones Sustantivas):**
    * **Tableros de Control (Dashboards) Personalizables:** Visualización gráfica del estado de la calidad, con la **capacidad obligatoria de filtrar y visualizar datos por cada Función Sustantiva**. Mostrar KPIs agregados y detallados por Docencia, Investigación, Extensión, Bienestar, Internacionalización, Gestión.
    * **Informes de Autoevaluación/Heteroevaluación:** Generación estructurada de informes que presenten los hallazgos, fortalezas y debilidades **desglosadas por cada Función Sustantiva**, basándose en los datos y evidencias recopiladas.
    * **Análisis Comparativo:** Herramientas para comparar el desempeño en cada Función Sustantiva entre diferentes programas, unidades académicas o a lo largo del tiempo.
    * **Acceso Controlado a Informes:** Asegurar que solo los usuarios con los roles adecuados puedan acceder a los informes de calidad de cada función.

4.  **Módulo de Planes de Mejoramiento (Acciones por Función Sustantiva):**
    * **Creación de Planes Vinculados a Hallazgos:** Los planes deben generarse directamente a partir de las debilidades identificadas en los informes de evaluación, con la **posibilidad de categorizar las acciones de mejora según la Función Sustantiva** a la que apuntan (ej: Acción para fortalecer semilleros de investigación -> Investigación; Acción para revisar contenidos de un curso -> Docencia).
    * **Asignación y Seguimiento Detallado de Tareas:** Describir tareas, asignar responsables (usuarios/roles), definir plazos y registrar el progreso. Cada tarea debe poder vincularse a una Función Sustantiva.
    * **Carga de Evidencias de Implementación:** Permite adjuntar pruebas del cumplimiento de las acciones, vinculadas a la tarea y, por ende, a la Función Sustantiva que se busca mejorar.

5.  **Módulo de Gestión Documental:**
    * Repositorio central para almacenar **toda la documentación relevante para las funciones sustantivas y los procesos de calidad**: políticas institucionales, lineamientos de investigación, reglamentos estudiantiles (Bienestar), convenios (Internacionalización, Extensión), planes de estudio (Docencia), informes de gestión, etc.
    * **Organización y Búsqueda:** Permitir organizar documentos por categoría, fecha, palabra clave y, crucialmente, por la **Función Sustantiva** a la que se relacionan.

6.  **Módulo de Comunicación y Notificaciones:**
    * Notificaciones automáticas sobre tareas de mejora pendientes (indicando la función sustantiva), solicitudes de evidencia, vencimiento de plazos de evaluación de una función específica, publicación de informes de calidad por función.

7.  **Módulo de Soporte para Procesos Externos:**
    * Capacidad para generar informes y compilar evidencias **estructuradas según los factores y criterios que los entes externos (CNA, CONACES) utilizan**, los cuales están intrínsecamente ligados a la evaluación de las funciones sustantivas. Facilitar el mapeo entre los datos recolectados internamente y los requisitos externos para cada función.

**Configuración de Base de Datos (Firestore):**

La base de datos debe diseñarse para soportar esta especificidad. Las colecciones principales (`ciclosEvaluacion`, `respuestasEvaluacion`, `evidencias`, `planesMejoramiento`, `tareasMejoramiento`, `documentos`, `modelosEvaluacion`) deben incluir campos o subestructuras que permitan **vincular la información explícitamente a la Función Sustantiva** o al criterio/indicador que a su vez está asociado a una función sustantiva. Por ejemplo:

* `respuestasEvaluacion` podría tener un campo `funcionSustantiva` o `criterioRef` donde `criterios` tiene un campo `funcionSustantiva`.
* `tareasMejoramiento` podría tener un campo `funcionSustantivaObjetivo`.
* `evidencias` podría tener campos para vincularse a un indicador/criterio específico o una tarea de mejora, que a su vez están ligados a una función.
* `modelosEvaluacion` debe estructurar sus criterios/indicadores jerárquicamente bajo las Funciones Sustantivas.

Configura la autenticación de usuarios con control de acceso robusto basado en los roles definidos, asegurando que los usuarios solo vean y gestionen la información relevante para su rol y las funciones sustantivas de su competencia.

El objetivo es una aplicación web que no solo gestione datos de calidad, sino que permita evaluar, reportar y mejorar la calidad de manera diferenciada y específica para cada una de las áreas misionales de la educación superior en el Ejército Nacional de Colombia.
  