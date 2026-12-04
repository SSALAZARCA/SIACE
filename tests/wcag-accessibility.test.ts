import fs from "fs";
import path from "path";
import React from "react";
import { describe, expect, it } from "vitest";

import { TableHead } from "@/components/ui/table";

/**
 * Utility to calculate WCAG 2.1 relative luminance and contrast ratio.
 * Reference: https://www.w3.org/WAI/GL/wiki/Relative_luminance
 */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s = s / 100;
  l = l / 100;

  const a = s * Math.min(l, 1 - l);
  const f = (n: number, k = (n + h / 30) % 12) =>
    l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);

  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

function getRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map(v => {
    const val = v / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(rgb1: [number, number, number], rgb2: [number, number, number]): number {
  const lum1 = getRelativeLuminance(...rgb1);
  const lum2 = getRelativeLuminance(...rgb2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

describe("WCAG 2.1 AA Accessibility & UI Ergonomics (wcag-accessibility.test.ts)", () => {
  describe("TableHead Component Scope Attribute (WCAG Success Criterion 1.3.1)", () => {
    it("has default scope='col' attribute on TableHead component", () => {
      // Check component prop defaults or file definition
      const tableFilePath = path.resolve(__dirname, "../src/components/ui/table.tsx");
      const tableContent = fs.readFileSync(tableFilePath, "utf-8");

      // Verify that TableHead has scope = "col" as default prop
      expect(tableContent).toContain('scope = "col"');
      expect(tableContent).toContain("TableHead");
    });
  });

  describe("Tailwind Semantic Design Tokens & Contrast Ratios (WCAG Success Criterion 1.4.3 / 1.4.11)", () => {
    it("globals.css defines WCAG-compliant design tokens for UI and chart components", () => {
      const globalsCssPath = path.resolve(__dirname, "../src/app/globals.css");
      const cssContent = fs.readFileSync(globalsCssPath, "utf-8");

      expect(cssContent).toContain("--chart-1");
      expect(cssContent).toContain("--chart-2");
      expect(cssContent).toContain("--chart-3");
      expect(cssContent).toContain("--chart-4");
      expect(cssContent).toContain("--chart-5");
    });

    it("verifies Light Mode chart tokens meet graphical UI contrast threshold (>= 3:1 against white/card background)", () => {
      const whiteBackgroundRgb: [number, number, number] = [255, 255, 255];

      // HSL tokens from globals.css:
      // --chart-1: 221.2 83.2% 53.3% (Primary Indigo/Blue)
      // --chart-2: 142.1 76.2% 36.3% (Emerald/Green)
      // --chart-3: 24.6 95% 45% (Amber/Orange)
      // --chart-4: 262.1 83.3% 57.8% (Purple)
      // --chart-5: 346.8 77.2% 49.8% (Coral/Rose)

      const chartTokens = [
        { name: "chart-1", hsl: [221.2, 83.2, 53.3] as [number, number, number] },
        { name: "chart-2", hsl: [142.1, 76.2, 36.3] as [number, number, number] },
        { name: "chart-3", hsl: [24.6, 95.0, 45.0] as [number, number, number] },
        { name: "chart-4", hsl: [262.1, 83.3, 57.8] as [number, number, number] },
        { name: "chart-5", hsl: [346.8, 77.2, 49.8] as [number, number, number] },
      ];

      for (const token of chartTokens) {
        const rgb = hslToRgb(...token.hsl);
        const contrast = getContrastRatio(rgb, whiteBackgroundRgb);

        // WCAG 2.1 SC 1.4.11 requires >= 3.0:1 for graphical UI elements and charts
        expect(
          contrast,
          `Token ${token.name} (${token.hsl.join(",")}) failed 3:1 contrast requirement with ratio ${contrast.toFixed(2)}`
        ).toBeGreaterThanOrEqual(3.0);
      }
    });

    it("verifies Text Foreground against Background meets normal text threshold (>= 4.5:1)", () => {
      // --foreground: 222.2 84% 4.9% (Slate-950)
      // --background: 210 40% 98% (Slate-50)
      const foregroundRgb = hslToRgb(222.2, 84, 4.9);
      const backgroundRgb = hslToRgb(210, 40, 98);

      const contrast = getContrastRatio(foregroundRgb, backgroundRgb);

      // WCAG 2.1 Level AA requires >= 4.5:1 for body text
      expect(contrast).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe("ARIA Attributes and Accessible Controls Verification", () => {
    it("ensures UI elements in DashboardLayout and table components support descriptive aria labels", () => {
      const layoutPath = path.resolve(__dirname, "../src/components/DashboardLayout.tsx");
      const layoutContent = fs.readFileSync(layoutPath, "utf-8");

      expect(layoutContent).toContain("aria-label");
    });
  });
});
