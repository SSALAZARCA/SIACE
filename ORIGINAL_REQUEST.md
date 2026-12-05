# Original User Request

## 2026-08-31T18:48:29Z

Auditoría integral, resolución técnica y verificación normativa de la plataforma SIACE (Sistema Integrado de Autoevaluación y Calidad para la Educación Superior), corrigiendo fallas críticas de flujo, fórmulas de KPIs del MEN, modelo de datos de acreditación (Decreto 1330 / MinCiencias) y accesibilidad web.

Working directory: c:/DESARROLLOS/SIACE
Integrity mode: development

## Requirements

### R1. Corrección de Autenticación, Acceso Público y Aislamiento Multitenant
- Desbloquear la navegación hacia la ruta de registro (`/register`) en la capa de layout/cliente (`DashboardLayout.tsx`), asegurando que los usuarios no autenticados puedan acceder a ella sin ser redirigidos forzosamente a `/login`.
- Asegurar que el flujo de registro en `src/app/actions/auth.ts` inicialice o vincule al usuario con una institución activa predeterminada o mediante creación contextual, garantizando que llamadas subsiguientes a `getInstitucionIdOrFail()` no fallen por ausencia de tenant activo.

### R2. Corrección Normativa de Fórmulas y KPIs del MEN (SPADIES / SNIES / CNA)
- Corregir el cálculo de deserción estudiantil en `src/app/actions/men-kpis.ts`. La métrica no debe restar graduados del total general (`totalEstudiantes - graduados`), sino implementar la lógica de deserción intersemestral o por cohorte según los lineamientos de SPADIES.
- Separar y reclasificar la métrica de capacidad de aulas (`capacidadTotal` / `totalEstudiantes`) como "Tasa de Ocupación de Espacio Físico / Aulas", evitando etiquetarla como "Cobertura Neta" (la cual corresponde al indicador demográfico nacional MEN de 17 a 21 años).
- Ajustar el cálculo de dedicación a proyectos de proyección social / servicio comunitario para contabilizar horas de dedicación académica efectiva en lugar de la diferencia bruta de horas continuas de calendario entre fechas.

### R3. Evolución del Modelo de Datos para Acreditación (Decreto 1330 y MinCiencias)
- Extender el esquema `prisma/schema.prisma` para soportar Resultados de Aprendizaje del Programa (RAPs) y su matriz de tributación con asignaturas, en cumplimiento de las condiciones de programa del Decreto 1330 de 2019.
- Incorporar la categorización estandarizada oficial de MinCiencias para grupos de investigación (A1, A, B, C, Reconocido) e investigadores (Senior, Asociado, Junior, Emérito) en los modelos pertinentes.
- Generar o validar la migración correspondiente asegurando la integridad del esquema (`npx prisma validate`).

### R4. Optimización de UI, Ergonomía y Accesibilidad (WCAG 2.1 AA)
- Eliminar el parpadeo de hidratación y estados de espera artificiales (`clientReady`) en vistas analíticas (`src/app/analisis-informes/page.tsx`), aprovechando streaming y componentes de servidor de Next.js 14.
- Unificar la paleta de colores de visualización de datos empleando tokens de diseño de Tailwind CSS en lugar de colores hexadecimales hardcodeados.
- Incorporar atributos accesibles obligatorios (`aria-label`, títulos descriptivos y atributos `scope` en cabeceras de tablas) en elementos interactivos y tablas de datos para cumplir con WCAG 2.1 AA.

### R5. Serialización Robusta y Suite de Pruebas Automatizadas
- Reemplazar la concatenación manual de cadenas de texto XML en `src/app/actions/snies.ts` por serialización estructurada que garantice el cumplimiento del estándar XSD del MEN.
- Implementar una suite de pruebas unitarias automatizadas para validar:
  - Fórmulas corregidas de KPIs (deserción, ocupación de aulas, horas comunitarias).
  - Casos de borde del motor de asignación de horarios (`horarios-engine.ts`).
  - Flujo de creación de usuarios y aislamiento multitenant.

## Acceptance Criteria

### Compilación y Calidad de Código
- [ ] La aplicación compila limpiamente sin errores de TypeScript (`npx tsc --noEmit` o `npm run build`).
- [ ] El esquema de Prisma valida correctamente (`npx prisma validate`).

### Flujo de Usuario y Seguridad
- [ ] Un usuario anónimo puede navegar a `/register` y completar el registro sin ser redirigido a `/login`.
- [ ] Al registrar un nuevo usuario e iniciar sesión, las funciones protegidas por tenant (`getInstitucionIdOrFail()`) operan sin lanzar excepciones.

### Verificación Normativa y Matemáticas
- [ ] La fórmula de deserción en `men-kpis.ts` calcula tasas realistas basadas en inactividad/cohorte y no genera tasas espurias de 90%+ por restar graduados del total general.
- [ ] La métrica de aulas se nombra y calcula como Ocupación de Aulas/Espacio Físico.
- [ ] Las horas comunitarias reflejan dedicación académica efectiva.

### Accesibilidad y Pruebas
- [ ] Todos los botones de acción rápida en tablas cuentan con `aria-label`.
- [ ] Se ejecutan pruebas automatizadas y pasan exitosamente (100% de tests de KPIs y lógica multitenant aprobados).
