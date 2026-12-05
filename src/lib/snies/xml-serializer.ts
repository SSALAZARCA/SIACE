/**
 * SNIES XML Serializer Module
 * 
 * Genera archivos XML estructurados y válidos conforme a los lineamientos del
 * Ministerio de Educación Nacional (MEN) para el reporte de información al SNIES.
 * 
 * Características:
 * - Declaración XML estándar UTF-8.
 * - Soporte para espacios de nombres (namespaces) del SNIES (XSD v2).
 * - Escape riguroso de entidades XML (&, <, >, ", ').
 * - Sanitización de nombres de etiquetas (eliminación de tildes, espacios y caracteres ilegales).
 * - Formateo de fechas conforme a ISO 8601.
 */

export interface SniesNamespaceConfig {
  prefix?: string;
  uri?: string;
  schemaInstanceUri?: string;
  schemaLocation?: string;
}

export interface SniesXmlOptions {
  includeDeclaration?: boolean;
  useNamespace?: boolean;
  namespacePrefix?: string;
  namespaceUri?: string;
  schemaInstanceUri?: string;
  schemaLocation?: string;
  indent?: string;
  dateFormat?: "iso" | "dateOnly";
}

export interface SniesFormularioHeader {
  id?: string | null;
  tipo: string;
  subtipo?: string | null;
  periodo?: string | null;
  codigoIes?: string | null;
  estado?: string | null;
  fechaCreacion?: Date | string | null;
  creadoPor?: string | null;
  institucionId?: string | null;
  totalRegistros?: number | null;
}

export interface SniesExportResult {
  xml: string;
  nombre: string;
}

const DEFAULT_OPTIONS: Required<SniesXmlOptions> = {
  includeDeclaration: true,
  useNamespace: true,
  namespacePrefix: "snies",
  namespaceUri: "http://men.gov.co/snies/xsd/v2",
  schemaInstanceUri: "http://www.w3.org/2001/XMLSchema-instance",
  schemaLocation: "http://men.gov.co/snies/xsd/v2 snies-export-v2.xsd",
  indent: "  ",
  dateFormat: "iso",
};

/**
 * Escapa caracteres reservados de XML.
 */
export function escapeXml(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Sanitiza una cadena para que sea un nombre de etiqueta XML válido según la especificación W3C:
 * 1. Elimina acentos/diacríticos (ej. Código -> Codigo).
 * 2. Convierte espacios, guiones y caracteres especiales a CamelCase/PascalCase.
 * 3. Remueve caracteres no permitidos en nombres XML.
 * 4. Garantiza que el primer carácter sea una letra o guion bajo.
 */
export function sanitizeTagName(name: string): string {
  if (!name || typeof name !== "string") return "Item";

  // Si incluye namespace (ej. "snies:Registro"), sanitizar AMBAS partes para evitar inyección XML
  if (name.includes(":")) {
    const [rawPfx, ...rest] = name.split(":");
    const safePfx = rawPfx
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]/g, "");
    const safeLocal = sanitizeTagName(rest.join(":"));
    if (safePfx && /^[a-zA-Z_]/.test(safePfx)) {
      return `${safePfx}:${safeLocal}`;
    }
    return safeLocal;
  }

  // 1. Normalizar diacríticos
  let normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  const startsWithInvalid = !/^[a-zA-Z_]/.test(normalized);

  // 2. Convertir palabras separadas por espacios o puntuación a PascalCase
  const words = normalized.split(/[\s\-_.:/\\]+/).filter(Boolean);
  if (words.length > 1) {
    normalized = words
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join("");
  } else if (words.length === 1) {
    normalized = words[0];
  }

  // 3. Eliminar caracteres que no sean alfanuméricos ni guion bajo o punto
  normalized = normalized.replace(/[^a-zA-Z0-9_.-]/g, "");

  // 4. Validar primer carácter
  if (startsWithInvalid || !normalized || !/^[a-zA-Z_]/.test(normalized)) {
    normalized = `Tag_${normalized.replace(/^[^a-zA-Z0-9_]+/, "")}`;
  }

  return normalized || "Item";
}

/**
 * Formatea una fecha u objeto compatible a ISO 8601.
 */
export function formatIsoDate(value: Date | string | number | unknown, format: "iso" | "dateOnly" = "iso"): string {
  if (!value) return "";
  let dateObj: Date;

  if (value instanceof Date) {
    dateObj = value;
  } else if (typeof value === "string" || typeof value === "number") {
    dateObj = new Date(value);
  } else {
    return "";
  }

  if (isNaN(dateObj.getTime())) return "";

  if (format === "dateOnly") {
    return dateObj.toISOString().split("T")[0];
  }
  return dateObj.toISOString();
}

/**
 * Serializa de forma recursiva un objeto o valor a nodos XML.
 */
function serializeNode(
  tagName: string,
  value: unknown,
  depth: number,
  options: Required<SniesXmlOptions>
): string {
  const currentIndent = options.indent.repeat(depth);
  const childIndent = options.indent.repeat(depth + 1);
  const tag = sanitizeTagName(tagName);

  if (value === null || value === undefined) {
    return "";
  }

  // Primitivos y Fechas
  if (value instanceof Date) {
    return `${currentIndent}<${tag}>${escapeXml(formatIsoDate(value, options.dateFormat))}</${tag}>\n`;
  }

  if (typeof value !== "object") {
    return `${currentIndent}<${tag}>${escapeXml(value)}</${tag}>\n`;
  }

  // Arreglos
  if (Array.isArray(value)) {
    if (value.length === 0) return "";
    let xml = "";
    for (const item of value) {
      if (typeof item === "object" && item !== null) {
        xml += serializeNode(tag, item, depth, options);
      } else {
        xml += `${currentIndent}<${tag}>${escapeXml(item)}</${tag}>\n`;
      }
    }
    return xml;
  }

  // Objetos
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) {
    return `${currentIndent}<${tag}/>\n`;
  }

  let childrenXml = "";
  for (const [k, v] of entries) {
    if (v === null || v === undefined) continue;
    if (Array.isArray(v)) {
      // Para arreglos dentro de objetos, envolver en contenedor o serializar items
      const itemTag = sanitizeTagName(k);
      for (const item of v) {
        childrenXml += serializeNode(itemTag, item, depth + 1, options);
      }
    } else {
      childrenXml += serializeNode(k, v, depth + 1, options);
    }
  }

  if (!childrenXml) {
    return `${currentIndent}<${tag}/>\n`;
  }

  return `${currentIndent}<${tag}>\n${childrenXml}${currentIndent}</${tag}>\n`;
}

/**
 * Genera el XML para un formulario individual del SNIES.
 */
export function buildSniesFormularioXml(
  header: SniesFormularioHeader,
  datos: Record<string, unknown> | Array<Record<string, unknown>>,
  customOptions?: Partial<SniesXmlOptions>
): string {
  const opts: Required<SniesXmlOptions> = { ...DEFAULT_OPTIONS, ...customOptions };
  const prefix = opts.useNamespace && opts.namespacePrefix ? `${opts.namespacePrefix}:` : "";

  let xml = "";
  if (opts.includeDeclaration) {
    xml += `<?xml version="1.0" encoding="UTF-8"?>\n`;
  }

  // Atributos de cabecera y namespaces
  const rootTag = `${prefix}FormularioSNIES`;
  const nsAttrs = opts.useNamespace
    ? ` xmlns:${opts.namespacePrefix}="${opts.namespaceUri}" xmlns:xsi="${opts.schemaInstanceUri}" xsi:schemaLocation="${opts.schemaLocation}"`
    : "";

  const tipoAttr = ` tipo="${escapeXml(header.tipo || "General")}"`;
  const subtipoAttr = header.subtipo ? ` subtipo="${escapeXml(header.subtipo)}"` : "";
  const periodoAttr = header.periodo ? ` periodo="${escapeXml(header.periodo)}"` : "";
  const codigoIesAttr = header.codigoIes ? ` codigoIES="${escapeXml(header.codigoIes)}"` : "";

  xml += `<${rootTag}${nsAttrs}${tipoAttr}${subtipoAttr}${periodoAttr}${codigoIesAttr}>\n`;

  // Metadatos de Cabecera
  const indent1 = opts.indent;
  const indent2 = opts.indent.repeat(2);

  xml += `${indent1}<${prefix}Cabecera>\n`;
  if (header.id) xml += `${indent2}<${prefix}Id>${escapeXml(header.id)}</${prefix}Id>\n`;
  xml += `${indent2}<${prefix}Tipo>${escapeXml(header.tipo)}</${prefix}Tipo>\n`;
  if (header.subtipo) xml += `${indent2}<${prefix}Subtipo>${escapeXml(header.subtipo)}</${prefix}Subtipo>\n`;
  if (header.periodo) xml += `${indent2}<${prefix}Periodo>${escapeXml(header.periodo)}</${prefix}Periodo>\n`;
  if (header.codigoIes) xml += `${indent2}<${prefix}CodigoIES>${escapeXml(header.codigoIes)}</${prefix}CodigoIES>\n`;
  if (header.estado) xml += `${indent2}<${prefix}Estado>${escapeXml(header.estado)}</${prefix}Estado>\n`;
  const fechaStr = formatIsoDate(header.fechaCreacion || new Date(), opts.dateFormat);
  xml += `${indent2}<${prefix}FechaGeneracion>${escapeXml(fechaStr)}</${prefix}FechaGeneracion>\n`;
  xml += `${indent1}</${prefix}Cabecera>\n`;

  // Sección de Datos
  xml += `${indent1}<${prefix}Datos>\n`;
  if (Array.isArray(datos)) {
    for (const item of datos) {
      xml += serializeNode(`${prefix}Registro`, item, 2, opts);
    }
  } else if (typeof datos === "object" && datos !== null) {
    // Si contiene sub-propiedades
    for (const [k, v] of Object.entries(datos)) {
      if (v === null || v === undefined) continue;
      xml += serializeNode(k, v, 2, opts);
    }
  }
  xml += `${indent1}</${prefix}Datos>\n`;

  xml += `</${rootTag}>\n`;

  return xml;
}

/**
 * Genera el XML para un lote de formularios del SNIES.
 */
export function buildSniesBatchXml(
  tipo: string,
  formularios: Array<{
    id: string;
    subtipo?: string | null;
    periodo?: string | null;
    estado?: string | null;
    createdAt?: Date | string | null;
    datos: Record<string, unknown> | Array<Record<string, unknown>>;
  }>,
  customOptions?: Partial<SniesXmlOptions>
): string {
  const opts: Required<SniesXmlOptions> = { ...DEFAULT_OPTIONS, ...customOptions };
  const prefix = opts.useNamespace && opts.namespacePrefix ? `${opts.namespacePrefix}:` : "";

  let xml = "";
  if (opts.includeDeclaration) {
    xml += `<?xml version="1.0" encoding="UTF-8"?>\n`;
  }

  const rootTag = `${prefix}ExportacionSNIES`;
  const nsAttrs = opts.useNamespace
    ? ` xmlns:${opts.namespacePrefix}="${opts.namespaceUri}" xmlns:xsi="${opts.schemaInstanceUri}" xsi:schemaLocation="${opts.schemaLocation}"`
    : "";

  xml += `<${rootTag}${nsAttrs} tipo="${escapeXml(tipo)}" total="${formularios.length}">\n`;

  const indent1 = opts.indent;
  const indent2 = opts.indent.repeat(2);
  const indent3 = opts.indent.repeat(3);

  for (const f of formularios) {
    xml += `${indent1}<${prefix}Formulario id="${escapeXml(f.id)}">\n`;
    if (f.subtipo) xml += `${indent2}<${prefix}Subtipo>${escapeXml(f.subtipo)}</${prefix}Subtipo>\n`;
    if (f.periodo) xml += `${indent2}<${prefix}Periodo>${escapeXml(f.periodo)}</${prefix}Periodo>\n`;
    if (f.estado) xml += `${indent2}<${prefix}Estado>${escapeXml(f.estado)}</${prefix}Estado>\n`;
    if (f.createdAt) {
      xml += `${indent2}<${prefix}FechaCreacion>${escapeXml(formatIsoDate(f.createdAt, opts.dateFormat))}</${prefix}FechaCreacion>\n`;
    }

    xml += `${indent2}<${prefix}Datos>\n`;
    if (Array.isArray(f.datos)) {
      for (const item of f.datos) {
        xml += serializeNode(`${prefix}Registro`, item, 3, opts);
      }
    } else if (typeof f.datos === "object" && f.datos !== null) {
      for (const [k, v] of Object.entries(f.datos)) {
        if (v === null || v === undefined) continue;
        xml += serializeNode(k, v, 3, opts);
      }
    }
    xml += `${indent2}</${prefix}Datos>\n`;
    xml += `${indent1}</${prefix}Formulario>\n`;
  }

  xml += `</${rootTag}>\n`;

  return xml;
}

export interface SniesValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Valida la estructura y metadatos mínimos requeridos por el MEN antes de exportar XML SNIES.
 */
export function validateSniesXmlPayload(
  header: SniesFormularioHeader,
  datos: Record<string, unknown> | Array<Record<string, unknown>>
): SniesValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!header.tipo || !header.tipo.trim()) {
    errors.push("El campo 'tipo' del formulario SNIES es obligatorio.");
  }

  if (header.periodo && !/^\d{4}-[12]$/.test(header.periodo.trim())) {
    warnings.push(`El periodo '${header.periodo}' no sigue el formato estándar SNIES YYYY-1 o YYYY-2.`);
  }

  if (header.fechaCreacion && !formatIsoDate(header.fechaCreacion)) {
    errors.push("La fecha de creación no es una fecha válida ISO 8601.");
  }

  if (Array.isArray(datos)) {
    if (datos.length === 0) {
      warnings.push("El formulario no contiene registros en 'datos'.");
    }
  } else if (!datos || typeof datos !== "object" || Object.keys(datos).length === 0) {
    warnings.push("El objeto 'datos' está vacío.");
  }

  if (!header.codigoIes) {
    warnings.push("No se especificó 'codigoIes'; se recomienda incluir el código institucional SNIES.");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

