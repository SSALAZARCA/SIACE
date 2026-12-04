import { describe, expect, it } from "vitest";

import {
  buildSniesBatchXml,
  buildSniesFormularioXml,
  escapeXml,
  formatIsoDate,
  sanitizeTagName,
} from "@/lib/snies/xml-serializer";

describe("Structured SNIES XML Serializer (src/lib/snies/xml-serializer.ts)", () => {
  describe("XML Special Character Escaping (escapeXml)", () => {
    it("escapes all five predefined XML entities (&, <, >, \", ')", () => {
      const rawText = `Investigación & Desarrollo <I+D> "Calidad Superior" 'Acreditación'`;
      const escaped = escapeXml(rawText);

      expect(escaped).toBe(
        `Investigación &amp; Desarrollo &lt;I+D&gt; &quot;Calidad Superior&quot; &apos;Acreditación&apos;`
      );
    });

    it("handles null, undefined, numbers, and boolean values gracefully", () => {
      expect(escapeXml(null)).toBe("");
      expect(escapeXml(undefined)).toBe("");
      expect(escapeXml(12345)).toBe("12345");
      expect(escapeXml(true)).toBe("true");
      expect(escapeXml(0)).toBe("0");
    });
  });

  describe("XML Tag Sanitization (sanitizeTagName)", () => {
    it("removes accents and diacritics while converting spaced phrases to PascalCase", () => {
      expect(sanitizeTagName("Código Institución")).toBe("CodigoInstitucion");
      expect(sanitizeTagName("Año Académico")).toBe("AnoAcademico");
      expect(sanitizeTagName("Número de Estudiantes")).toBe("NumeroDeEstudiantes");
      expect(sanitizeTagName("Créditos / Horas")).toBe("CreditosHoras");
    });

    it("sanitizes tags with special symbols and punctuation", () => {
      expect(sanitizeTagName("Programa (SNIES-2024)")).toBe("ProgramaSNIES2024");
      expect(sanitizeTagName("Valor $ Total")).toBe("ValorTotal");
      expect(sanitizeTagName("Porcentaje %")).toBe("Porcentaje");
    });

    it("prefixes tags starting with numbers or invalid characters to comply with W3C XML standard", () => {
      expect(sanitizeTagName("123Registro")).toBe("Tag_123Registro");
      expect(sanitizeTagName("-invalid")).toBe("Tag_invalid");
      expect(sanitizeTagName("")).toBe("Item");
    });
  });

  describe("ISO 8601 Date Formatting (formatIsoDate)", () => {
    it("formats Date objects and ISO strings accurately", () => {
      const date = new Date("2026-08-31T14:30:00.000Z");
      expect(formatIsoDate(date, "iso")).toBe("2026-08-31T14:30:00.000Z");
      expect(formatIsoDate(date, "dateOnly")).toBe("2026-08-31");
    });

    it("handles string dates and timestamps", () => {
      expect(formatIsoDate("2026-05-15T00:00:00.000Z")).toBe("2026-05-15T00:00:00.000Z");
      expect(formatIsoDate(new Date("2026-01-01").getTime())).toContain("2026-01-01");
    });

    it("returns empty string on invalid dates", () => {
      expect(formatIsoDate("fecha-invalida")).toBe("");
      expect(formatIsoDate(null)).toBe("");
    });
  });

  describe("Structured Single Formulario SNIES XML (buildSniesFormularioXml)", () => {
    it("generates well-formed XML with standard header, MEN SNIES namespace, and schema location", () => {
      const header = {
        id: "snies-form-001",
        tipo: "Docentes",
        subtipo: "EscalafonDocente",
        periodo: "2026-1",
        codigoIes: "1101",
        estado: "Guardado",
        fechaCreacion: new Date("2026-08-31T10:00:00.000Z"),
      };

      const datos = [
        {
          tipoDocumento: "CC",
          numeroDocumento: "1020304050",
          nombres: "María Elena",
          apellidos: "Gómez & Restrepo",
          escalafon: "Titular",
          dedicacion: "Tiempo Completo",
        },
      ];

      const xml = buildSniesFormularioXml(header, datos);

      // Verify XML Declaration
      expect(xml).toContain(`<?xml version="1.0" encoding="UTF-8"?>`);

      // Verify MEN SNIES namespace attributes
      expect(xml).toContain(`xmlns:snies="http://men.gov.co/snies/xsd/v2"`);
      expect(xml).toContain(`xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"`);
      expect(xml).toContain(`xsi:schemaLocation="http://men.gov.co/snies/xsd/v2 snies-export-v2.xsd"`);

      // Verify root element and attributes
      expect(xml).toContain(`<snies:FormularioSNIES`);
      expect(xml).toContain(`tipo="Docentes"`);
      expect(xml).toContain(`subtipo="EscalafonDocente"`);
      expect(xml).toContain(`periodo="2026-1"`);
      expect(xml).toContain(`codigoIES="1101"`);

      // Verify Header block
      expect(xml).toContain(`<snies:Cabecera>`);
      expect(xml).toContain(`<snies:Id>snies-form-001</snies:Id>`);
      expect(xml).toContain(`<snies:Tipo>Docentes</snies:Tipo>`);
      expect(xml).toContain(`<snies:CodigoIES>1101</snies:CodigoIES>`);
      expect(xml).toContain(`</snies:Cabecera>`);

      // Verify Data block and entity escaping
      expect(xml).toContain(`<snies:Datos>`);
      expect(xml).toContain(`<snies:Registro>`);
      expect(xml).toContain(`<tipoDocumento>CC</tipoDocumento>`);
      expect(xml).toContain(`<apellidos>Gómez &amp; Restrepo</apellidos>`);
      expect(xml).toContain(`</snies:Registro>`);
      expect(xml).toContain(`</snies:Datos>`);
      expect(xml).toContain(`</snies:FormularioSNIES>`);
    });

    it("correctly serializes nested JSON objects and arrays into structured XML tags", () => {
      const header = { tipo: "Programas", periodo: "2026-1" };
      const datos = {
        codigoSnies: 105432,
        nombrePrograma: "Ingeniería de Software & Computación",
        resolucionRegistro: {
          numeroResolucion: "014520",
          fechaResolucion: new Date("2024-06-15T00:00:00.000Z"),
          vigenciaAnos: 7,
        },
        sedes: ["Bogotá D.C.", "Medellín", "Cali"],
      };

      const xml = buildSniesFormularioXml(header, datos);

      expect(xml).toContain(`<codigoSnies>105432</codigoSnies>`);
      expect(xml).toContain(`<nombrePrograma>Ingeniería de Software &amp; Computación</nombrePrograma>`);
      expect(xml).toContain(`<resolucionRegistro>`);
      expect(xml).toContain(`<numeroResolucion>014520</numeroResolucion>`);
      expect(xml).toContain(`</resolucionRegistro>`);
      expect(xml).toContain(`<sedes>Bogotá D.C.</sedes>`);
      expect(xml).toContain(`<sedes>Medellín</sedes>`);
      expect(xml).toContain(`<sedes>Cali</sedes>`);
    });
  });

  describe("Structured Batch Export SNIES XML (buildSniesBatchXml)", () => {
    it("generates structured batch XML for multiple records", () => {
      const formularios = [
        {
          id: "form-1",
          subtipo: "Matriculados",
          periodo: "2026-1",
          estado: "Aprobado",
          createdAt: new Date("2026-08-30T12:00:00.000Z"),
          datos: [{ estudianteId: "E01", matriculado: true }],
        },
        {
          id: "form-2",
          subtipo: "Graduados",
          periodo: "2026-1",
          estado: "Aprobado",
          createdAt: new Date("2026-08-30T12:30:00.000Z"),
          datos: [{ estudianteId: "E02", fechaGrado: "2026-08-15" }],
        },
      ];

      const xml = buildSniesBatchXml("Estudiantes", formularios);

      expect(xml).toContain(`<?xml version="1.0" encoding="UTF-8"?>`);
      expect(xml).toContain(`<snies:ExportacionSNIES`);
      expect(xml).toContain(`tipo="Estudiantes" total="2"`);
      expect(xml).toContain(`<snies:Formulario id="form-1">`);
      expect(xml).toContain(`<snies:Subtipo>Matriculados</snies:Subtipo>`);
      expect(xml).toContain(`<snies:Formulario id="form-2">`);
      expect(xml).toContain(`<snies:Subtipo>Graduados</snies:Subtipo>`);
      expect(xml).toContain(`</snies:ExportacionSNIES>`);
    });
  });
});
