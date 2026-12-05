import fs from "fs";
import path from "path";

import { describe, expect, it } from "vitest";

import { buildBreadcrumbs } from "@/components/breadcrumbs";
import { COMMAND_ITEMS, filterCommandItems } from "@/components/command-palette";
import { getTourStepsForRole } from "@/components/guided-tour";
import { calculateChecklistProgress } from "@/components/onboarding-checklist";

describe("UI Modernization, Navigation & Guided Tour Suite", () => {
  describe("Breadcrumbs builder", () => {
    it("returns empty array for root path", () => {
      expect(buildBreadcrumbs("/")).toEqual([]);
      expect(buildBreadcrumbs(null)).toEqual([]);
    });

    it("formats known Spanish academic routes accurately", () => {
      const crumbs = buildBreadcrumbs("/docencia/raps");
      expect(crumbs).toEqual([
        { label: "Docencia", href: "/docencia", isCurrent: false },
        { label: "Matriz RAPs (Dec. 1330)", href: "/docencia/raps", isCurrent: true },
      ]);
    });

    it("formats nested CNA/SNIES paths cleanly", () => {
      const crumbs = buildBreadcrumbs("/soporte-externo/acreditacion/cm-convenios");
      expect(crumbs[0].label).toBe("Soporte Externo");
      expect(crumbs[1].label).toBe("Acreditación CNA Pregrado");
      expect(crumbs[2].label).toBe("Cuadro Convenios");
      expect(crumbs[2].isCurrent).toBe(true);
    });
  });

  describe("Command Palette (Ctrl+K) role isolation and search", () => {
    it("shows SuperAdmin platform items only to non-impersonating SuperAdmin", () => {
      const saItems = filterCommandItems(COMMAND_ITEMS, "SuperAdmin", false, "");
      expect(saItems.some((i) => i.href === "/superadmin/instituciones")).toBe(true);
      expect(saItems.some((i) => i.href === "/docencia/raps")).toBe(false);
    });

    it("switches SuperAdmin in impersonation mode to IES operational modules", () => {
      const impItems = filterCommandItems(COMMAND_ITEMS, "SuperAdmin", true, "");
      expect(impItems.some((i) => i.href === "/superadmin/instituciones")).toBe(false);
      expect(impItems.some((i) => i.href === "/docencia/raps")).toBe(true);
      expect(impItems.some((i) => i.href === "/soporte-externo")).toBe(true);
    });

    it("prevents Docente from seeing SuperAdmin or Admin-only items", () => {
      const docenteItems = filterCommandItems(COMMAND_ITEMS, "Docente", false, "");
      expect(docenteItems.some((i) => i.href?.startsWith("/superadmin"))).toBe(false);
      expect(docenteItems.some((i) => i.href === "/admin/gestion-unidades")).toBe(false);
      expect(docenteItems.some((i) => i.href === "/docencia/raps")).toBe(true);
      expect(docenteItems.some((i) => i.href === "/soporte-externo")).toBe(true);
    });

    it("matches items by Spanish keywords", () => {
      const results = filterCommandItems(COMMAND_ITEMS, "Administrador General", false, "1330");
      expect(results.some((i) => i.href === "/docencia/raps")).toBe(true);

      const sniesResults = filterCommandItems(COMMAND_ITEMS, "Administrador General", false, "xml");
      expect(sniesResults.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe("Role-tailored Guided Tour steps", () => {
    it("provides tailored SaaS steps for global SuperAdmin", () => {
      const steps = getTourStepsForRole("SuperAdmin", false);
      expect(steps.length).toBeGreaterThanOrEqual(4);
      expect(steps[0].id).toBe("welcome-sa");
      expect(steps.some((s) => s.target === "command-palette")).toBe(true);
    });

    it("provides IES/IU academic & program selector steps for university roles", () => {
      const steps = getTourStepsForRole("Administrador General", false);
      expect(steps.some((s) => s.target === "program-selector")).toBe(true);
      expect(steps.some((s) => s.target === "notifications")).toBe(true);
      expect(steps.some((s) => s.target === "sidebar")).toBe(true);
    });
  });

  describe("Onboarding Checklist progress calculation", () => {
    it("computes accurate completion percentage", () => {
      const progress = calculateChecklistProgress([
        { id: "1", title: "A", description: "", href: "/a", completed: true, ctaLabel: "Ir" },
        { id: "2", title: "B", description: "", href: "/b", completed: true, ctaLabel: "Ir" },
        { id: "3", title: "C", description: "", href: "/c", completed: false, ctaLabel: "Ir" },
        { id: "4", title: "D", description: "", href: "/d", completed: false, ctaLabel: "Ir" },
      ]);
      expect(progress).toEqual({ completed: 2, total: 4, percent: 50 });
    });

    it("handles empty checklist safely", () => {
      expect(calculateChecklistProgress([])).toEqual({ completed: 0, total: 0, percent: 100 });
    });
  });

  describe("Navigation completeness in DashboardLayout", () => {
    it("exposes Soporte Externo, Administración IES, PAPMI, RAPs, Ayuda, and UX controls", () => {
      const layoutPath = path.resolve(__dirname, "../src/components/DashboardLayout.tsx");
      const content = fs.readFileSync(layoutPath, "utf-8");

      expect(content).toContain('"/soporte-externo"');
      expect(content).toContain('"/admin/gestion-usuarios"');
      expect(content).toContain('"/admin/gestion-unidades"');
      expect(content).toContain('"/admin/gestion-programas"');
      expect(content).toContain('"/admin/gestion-modelos"');
      expect(content).toContain('"/papmi"');
      expect(content).toContain('"/docencia/raps"');
      expect(content).toContain('"/ayuda"');
      expect(content).toContain("<CommandPalette");
      expect(content).toContain("<Breadcrumbs");
      expect(content).toContain("<ThemeToggle");
      expect(content).toContain("<GuidedTour");
      expect(content).toContain('"/api/shell-context"');
      expect(content).not.toContain("getActiveShellContextAction");
    });
  });
});
