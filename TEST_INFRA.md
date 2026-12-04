# E2E Test Infra: SIACE Platform Audit & Regulatory Verification

## Test Philosophy
- Opaque-box, requirement-driven, regulatory compliance verified.
- Methodology: Category-Partition + Boundary Value Analysis + Pairwise + Real-World Workload Testing.

## Feature Inventory
| # | Feature | Source (requirement) | Tier 1 | Tier 2 | Tier 3 |
|---|---------|---------------------|:------:|:------:|:------:|
| 1 | Unblock `/register` Public Access | ORIGINAL_REQUEST §R1 | 5 | 5 | ✓ |
| 2 | Multitenant Registration Tenant Binding | ORIGINAL_REQUEST §R1 | 5 | 5 | ✓ |
| 3 | SPADIES Student Dropout Calculation | ORIGINAL_REQUEST §R2 | 5 | 5 | ✓ |
| 4 | Classroom Physical Space Occupancy Ratio | ORIGINAL_REQUEST §R2 | 5 | 5 | ✓ |
| 5 | Effective Academic Community Hours | ORIGINAL_REQUEST §R2 | 5 | 5 | ✓ |
| 6 | Decreto 1330 RAPs & Taxation Matrix | ORIGINAL_REQUEST §R3 | 5 | 5 | ✓ |
| 7 | MinCiencias Groups & Researcher Categories | ORIGINAL_REQUEST §R3 | 5 | 5 | ✓ |
| 8 | UI Hydration & Streaming Rendering | ORIGINAL_REQUEST §R4 | 5 | 5 | ✓ |
| 9 | WCAG 2.1 AA Color Contrast Tokens | ORIGINAL_REQUEST §R4 | 5 | 5 | ✓ |
| 10 | WCAG Table Header Scope & ARIA Labels | ORIGINAL_REQUEST §R4 | 5 | 5 | ✓ |
| 11 | Structured SNIES XML Serialization | ORIGINAL_REQUEST §R5 | 5 | 5 | ✓ |
| 12 | Timetable CSP Multi-Session Scheduling | ORIGINAL_REQUEST §R5 | 5 | 5 | ✓ |

## Test Architecture
- Test Runner: Vitest (`npm run test` or `npx vitest run`)
- Test Location: `tests/` directory
- Categories:
  - `tests/men-kpis.test.ts`: MEN KPI formulas, edge cases (zero students, 100% retention, capacity overflows).
  - `tests/horarios-engine.test.ts`: Timetable engine CSP solver (multi-session courses, teacher collision, room collision, semester cohort non-overlap).
  - `tests/auth-multitenant.test.ts`: Public route bypass, user registration with tenant initialization, `getInstitucionIdOrFail()` enforcement.
  - `tests/snies-xml.test.ts`: XML serialization, MEN XSD namespace compliance, ISO 8601 formatting, special character escaping.
  - `tests/wcag-accessibility.test.ts`: Table header scope defaults, aria-labels, contrast tokens.

## Real-World Application Scenarios (Tier 4)
| # | Scenario | Features Exercised | Complexity |
|---|----------|--------------------|------------|
| 1 | Full University Accreditation Cycle (Decreto 1330) | F6, F7, F3, F4, F5 | High |
| 2 | Automated Schedule Generation for 10-Semester Curriculum | F12 | High |
| 3 | Multitenant Institution Onboarding & Quality Evaluation | F1, F2, F8, F10 | Medium |
| 4 | Official SNIES Regulatory Data Submission | F11, F7 | Medium |
| 5 | Longitudinal SPADIES Attrition & Retention Tracking | F3, F4 | Medium |

## Coverage Thresholds
- Tier 1: ≥5 test cases per feature (Happy-path verification)
- Tier 2: ≥5 test cases per feature (Boundary, zero, maximum, and error-prone inputs)
- Tier 3: Pairwise combination tests across intersecting features
- Tier 4: ≥5 realistic university workload application scenarios
