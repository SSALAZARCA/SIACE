# Project: SIACE Platform Audit, Technical Resolution and Regulatory Verification

## Architecture
SIACE (Sistema Integrado de Autoevaluación y Calidad para la Educación Superior) is a Next.js 14 App Router application with React 18, Tailwind CSS, Prisma ORM, NextAuth, and Lucide icons.
The architecture operates under a multi-tenant model partitioned by Higher Education Institution (`Institucion`), with role-based access control (`SuperAdmin`, `Administrador General`, `Docente`, `Estudiante`, `Invitado`).
Key functional modules include:
- **Authentication & Multi-tenancy**: NextAuth credentials provider, tenant extraction via `src/lib/tenant.ts` (`getActiveInstitucionId()`), public vs protected routes.
- **MEN KPIs & Regulatory Metrics**: SPADIES student dropout/attrition, classroom physical occupancy rate (formerly mislabeled as net coverage), and academic community service / social projection hours.
- **Accreditation Data Model**: Prisma schema supporting Decreto 1330 de 2019 Program Learning Outcomes (RAPs), Course taxation matrix (`MatrizTributacionRAP`), and MinCiencias research groups/researchers categorization.
- **UI Ergonomics & WCAG 2.1 AA**: Fluid hydration without `clientReady` artificial gates, Tailwind CSS semantic design tokens for data visualization charts, and accessible table headers / interactive buttons with `aria-label` / `scope="col"`.
- **SNIES XML & Automated Testing**: Structured XSD-compliant XML export for MEN reporting, CSP timetable scheduling engine (`horarios-engine.ts`), and Vitest automated test suite.

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Unblock `/register` Public Access | Allow anonymous users to navigate to `/register` without forced redirection to `/login` in `DashboardLayout.tsx` | M1 | ORIGINAL_REQUEST §R1 |
| 2 | Multitenant Registration Binding | Automatically bind new registrants to an active default `Institucion` in `auth.ts` and ensure `getInstitucionIdOrFail()` succeeds | M1 | ORIGINAL_REQUEST §R1 |
| 3 | SPADIES Student Dropout Formula | Implement accurate student dropout/attrition formula in `men-kpis.ts` based on student status (`Desertor`/`Retirado`/`Inactivo`) without subtracting graduates from total | M2 | ORIGINAL_REQUEST §R2 |
| 4 | Classroom Physical Space Occupancy Metric | Reclassify and calculate classroom capacity ratio (`totalEstudiantes / capacidadTotal`) as "Tasa de Ocupación de Espacio Físico / Aulas" instead of "Cobertura Neta" | M2 | ORIGINAL_REQUEST §R2 |
| 5 | Effective Academic Community Hours | Calculate social projection / community extension hours based on effective academic dedication instead of 24/7 calendar diff | M2 | ORIGINAL_REQUEST §R2 |
| 6 | Decreto 1330 RAPs & Taxation Matrix | Extend Prisma schema with `ResultadoAprendizaje` and `MatrizTributacionRAP` models linked to `ProgramaEducativo` and `Asignatura` | M3 | ORIGINAL_REQUEST §R3 |
| 7 | MinCiencias Research Categorization | Extend Prisma schema with standardized MinCiencias classifications for research groups (`A1`, `A`, `B`, `C`, `Reconocido`) and researchers (`Senior`, `Asociado`, `Junior`, `Emérito`) | M3 | ORIGINAL_REQUEST §R3 |
| 8 | UI Hydration & Streaming Optimization | Remove artificial `clientReady` state and hydration flicker across analytical and management views, leveraging Next.js 14 SSR/streaming | M4 | ORIGINAL_REQUEST §R4 |
| 9 | Tailwind Color Tokens for Visualizations | Replace hardcoded hex colors in Recharts/charts with semantic CSS custom properties and Tailwind tokens meeting WCAG 2.1 AA contrast | M4 | ORIGINAL_REQUEST §R4 |
| 10 | WCAG 2.1 AA Accessibility Attributes | Add `scope="col"` default on `TableHead` and `aria-label` / descriptive titles on action buttons and interactive controls | M4 | ORIGINAL_REQUEST §R4 |
| 11 | Structured SNIES XML Serialization | Replace manual XML string concatenation with structured XML serializer adhering to MEN XSD schemas and ISO formats | M5 | ORIGINAL_REQUEST §R5 |
| 12 | Timetable Engine CSP Optimization | Fix `horarios-engine.ts` multi-session scheduling, concurrency race condition, cohort overlap constraints, and transactional writes | M5 | ORIGINAL_REQUEST §R5 |
| 13 | Automated Unit & Integration Test Suite | Configure Vitest and implement unit test suites validating KPI formulas, timetable engine edge cases, SNIES XML, and multitenancy | M5 | ORIGINAL_REQUEST §R5 |
| 14 | 100% E2E Verification & Adversarial Hardening | Execute full test suite, verify acceptance criteria across all modules, and perform adversarial coverage hardening | Final Milestone | Project Pattern |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Auth, Public Access & Multitenancy Isolation | R1: `DashboardLayout.tsx`, `src/app/actions/auth.ts`, `src/lib/auth.ts`, `src/lib/tenant.ts`, `login-client.tsx` | none | DONE |
| M2 | Regulatory MEN KPIs (SPADIES / SNIES / CNA) | R2: `src/app/actions/men-kpis.ts` (dropout, classroom occupancy, effective extension hours) | none | DONE |
| M3 | Prisma Data Model Evolution (Decreto 1330 & MinCiencias) | R3: `prisma/schema.prisma` (RAPs, MatrizTributacionRAP, MinCiencias groups & researchers, schema validation) | none | DONE |
| M4 | UI Hydration, Ergonomics & WCAG 2.1 AA | R4: `src/app/analisis-informes/page.tsx`, `src/components/ui/table.tsx`, Tailwind tokens, `aria-label` on buttons | none | DONE |
| M5 | SNIES XML Serialization & Timetable Engine & Test Suite | R5: `src/app/actions/snies.ts`, `src/app/actions/horarios-engine.ts`, Vitest setup & unit test suites | M1, M2, M3, M4 | IN_PROGRESS |
| Final | 100% E2E Test Suite Pass & Adversarial Hardening | Full test execution, acceptance verification, adversarial coverage review, and forensic integrity audit | M1, M2, M3, M4, M5 | PLANNED |

## Interface Contracts
### Auth & Multitenancy ↔ Server Actions
- `registerUser(formData)`: Must persist `User` with valid `institucionId` (linked to active default institution).
- `getActiveInstitucionId()`: Returns `string | null` (never undefined).
- `getInstitucionIdOrFail()`: Returns `Promise<string>`. Must succeed for all authenticated institutional users.

### MEN KPIs Contract
- `getDocenciaKPIsMEN(institucionId?: string)` returns:
  - `tasaDesercion`: percentage ($0..100$) calculated as $(\text{estudiantesInactivos} / \text{totalBase}) \times 100$.
  - `tasaGraduacion`: percentage ($0..100$) calculated as $(\text{graduados} / \text{totalBase}) \times 100$.
  - `tasaOcupacionAulas`: percentage ($0..100$) calculated as $(\text{estudiantesMatriculados} / \text{capacidadTotalAulas}) \times 100$.
  - `coberturaNeta`: alias for `tasaOcupacionAulas` (backwards compatibility).
- `getExtensionKPIsMEN(institucionId?: string)` returns:
  - `horasServicioComunitario`: number of effective academic dedication hours ($\text{weeks} \times \text{weekly intensity}$ or explicit `horasDedicacion`).

### Data Model Contracts
- `ResultadoAprendizaje`: `{ id, codigo, descripcion, nivel, programaId, institucionId }`
- `MatrizTributacionRAP`: `{ id, rapId, asignaturaId, nivelAporte, institucionId }`
- `GrupoInvestigacion`: `{ categoriaMinciencias: "A1" | "A" | "B" | "C" | "Reconocido", codigoMinciencias, ... }`
- `Docente`: `{ categoriaMinciencias: "Senior" | "Asociado" | "Junior" | "Emérito", cvlacUrl, codigoOrcid, ... }`

### SNIES XML Serializer Contract
- `exportarSNIESDocentesXML(institucionId?: string)`: Returns valid UTF-8 XML string matching MEN SNIES XSD header and schema format.
- `exportarSNIESProgramasXML(institucionId?: string)`: Returns valid UTF-8 XML string.

## Code Layout
- `src/components/DashboardLayout.tsx`: Shell layout handling client-side session and public route bypass.
- `src/app/actions/auth.ts`: Authentication actions (registration, password hashing, tenant assignment).
- `src/lib/auth.ts`: NextAuth configuration and credentials provider.
- `src/lib/tenant.ts`: Tenant context resolution.
- `src/app/actions/men-kpis.ts`: MEN regulatory indicators logic.
- `prisma/schema.prisma`: Database schema definitions.
- `src/app/analisis-informes/page.tsx`: Analytical dashboard view.
- `src/components/ui/table.tsx`: Core UI table component with WCAG table header scopes.
- `src/lib/snies/xml-serializer.ts`: Structured XSD-compliant XML builder.
- `src/app/actions/snies.ts`: SNIES export actions.
- `src/app/actions/horarios-engine.ts`: Timetable CSP scheduling algorithm.
- `tests/`: Automated Vitest test suites:
  - `tests/men-kpis.test.ts`: MEN KPI formulas and boundary cases.
  - `tests/horarios-engine.test.ts`: Timetable engine CSP constraints and multi-session logic.
  - `tests/auth-multitenant.test.ts`: User registration and multitenant isolation.
  - `tests/snies-xml.test.ts`: Structured XML serialization and XSD conformity.
  - `tests/wcag-accessibility.test.ts`: Table header scope defaults, aria-labels, contrast tokens.
