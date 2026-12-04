"use client";

import { Download } from "lucide-react";
import { useState } from "react";

import { exportarFormularioSnies } from "@/app/actions/snies";
import { Button } from "@/components/ui/button";
import { buildSniesFormularioXml } from "@/lib/snies/xml-serializer";

interface SniesXmlExportButtonProps {
  formularioId: string;
  label?: string;
}

export function SniesXmlExportButton({ formularioId, label = "Exportar XML" }: SniesXmlExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const result = await exportarFormularioSnies(formularioId);
      if (result) {
        const blob = new Blob([result.xml], { type: "application/xml;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", result.nombre);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Error exportando XML:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={isExporting}
      aria-label={`${label} para formulario ${formularioId}`}
    >
      <Download className="mr-2 h-4 w-4" />
      {isExporting ? "Exportando..." : label}
    </Button>
  );
}

interface SniesLocalXmlExportButtonProps {
  tipo: string;
  subtipo: string;
  datos: any[];
  label?: string;
}

/**
 * Exports local (unsaved) SNIES data as XML without requiring a DB ID.
 * Uses structured XML serialization conforming to MEN XSD schemas.
 */
export function SniesLocalXmlExportButton({ tipo, subtipo, datos, label = "Exportar XML" }: SniesLocalXmlExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const xml = buildSniesFormularioXml(
        {
          tipo,
          subtipo,
          fechaCreacion: new Date(),
        },
        datos
      );

      const blob = new Blob([xml], { type: "application/xml;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `SNIES_${tipo}_${subtipo || "general"}.xml`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exportando XML local:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={isExporting}
      aria-label={`${label} para ${tipo} ${subtipo}`}
    >
      <Download className="mr-2 h-4 w-4" />
      {isExporting ? "Exportando..." : label}
    </Button>
  );
}
