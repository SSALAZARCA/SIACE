
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2, CalendarIcon , Database, Sparkles, Loader2} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Papa from "papaparse";

// Esquema Zod para DERECHOS_PECUNIARIOS
const derechoPecuniarioSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido"),
  vlrAsistenciaServMedicoPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerExamenHabilitacionPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerSupletoriosPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerPreparatoriosPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerCursosEspecialesPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerCursosPermanentesPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerechosGradoPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerCertificConstanPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerechosInscripcionPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerMatriculExtraordPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerechosComplementarPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrOtrosDerechosPregrado: z.coerce.number().min(0).optional().nullable(),
  vlrAsistenciaServMedicoPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerExamHabilSupletPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerCursosEspecialesPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerCursosPermanentesPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerechosGradoPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerCertificConstanPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerechosInscripcionPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerMatriculExtraordPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrDerechosComplementarPosgrado: z.coerce.number().min(0).optional().nullable(),
  vlrOtrosDerechosPosgrado: z.coerce.number().min(0).optional().nullable(),
});
type DerechoPecuniarioSnies = z.infer<typeof derechoPecuniarioSniesSchema> & { id: string };

const fieldToSniesHeaderMapDerechos: Record<keyof Omit<DerechoPecuniarioSnies, 'id'>, string> = {
  ano: "ANO_INF",
  vlrAsistenciaServMedicoPregrado: "ASISTENC_SERV_MEDICO_PREGRADO",
  vlrDerExamenHabilitacionPregrado: "DER_EXAMEN_HABILITAC_PREGRADO",
  vlrDerSupletoriosPregrado: "DER_SUPLETORIOS_PREGRADO",
  vlrDerPreparatoriosPregrado: "DER_PREPARATORIOS_PREGRADO",
  vlrDerCursosEspecialesPregrado: "DER_CURSOS_ESPECIALES_PREGRADO",
  vlrDerCursosPermanentesPregrado: "DER_CURSOS_PERMANENT_PREGRADO",
  vlrDerechosGradoPregrado: "DERECHOS_GRADO_PREGRADO",
  vlrDerCertificConstanPregrado: "DER_CERTIFIC_CONSTAN_PREGRADO",
  vlrDerechosInscripcionPregrado: "DERECHOS_INSCRIPCION_PREGRADO",
  vlrDerMatriculExtraordPregrado: "DER_MATRICUL_EXTRAORD_PREGRADO",
  vlrDerechosComplementarPregrado: "DERECHOS_COMPLEMENTAR_PREGRADO",
  vlrOtrosDerechosPregrado: "OTROS_DERECHOS_PREGRADO",
  vlrAsistenciaServMedicoPosgrado: "ASISTENC_SERV_MEDICO_POSGRADO",
  vlrDerExamHabilSupletPosgrado: "DER_EXAM_HABIL_SUPLET_POSGRADO",
  vlrDerCursosEspecialesPosgrado: "DER_CURSOS_ESPECIALES_POSGRADO",
  vlrDerCursosPermanentesPosgrado: "DER_CURSOS_PERMANENT_POSGRADO",
  vlrDerechosGradoPosgrado: "DERECHOS_GRADO_POSGRADO",
  vlrDerCertificConstanPosgrado: "DER_CERTIFIC_CONSTAN_POSGRADO",
  vlrDerechosInscripcionPosgrado: "DERECHOS_INSCRIPCION_POSGRADO",
  vlrDerMatriculExtraordPosgrado: "DER_MATRICUL_EXTRAORD_POSGRADO",
  vlrDerechosComplementarPosgrado: "DERECHOS_COMPLEMENTAR_POSGRADO",
  vlrOtrosDerechosPosgrado: "OTROS_DERECHOS_POSGRADO",
};
const allDerechosFieldKeys = Object.keys(fieldToSniesHeaderMapDerechos) as (keyof Omit<DerechoPecuniarioSnies, 'id'>)[];

// Esquema Zod para VALOR_MATRICULA
const valorMatriculaSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099, "Año inválido"),
  semestre: z.coerce.number().int().min(1, "Semestre debe ser 1 o 2").max(2, "Semestre debe ser 1 o 2"),
  proConsecutivo: z.string().min(1, "Consecutivo del Programa/Código SNIES es requerido"),
  idMunicipioOferta: z.string().min(1, "ID Municipio de oferta es requerido"),
  vlrMatriculaAlumnoNuevo: z.coerce.number().min(0).optional().nullable(),
  vlrMatriculaAlumnoAntiguo: z.coerce.number().min(0).optional().nullable(),
  vlrMatricExtraordAlumnoNuevo: z.coerce.number().min(0).optional().nullable(),
  vlrMatricExtraordAlumnoAntiguo: z.coerce.number().min(0).optional().nullable(),
});
type ValorMatriculaSnies = z.infer<typeof valorMatriculaSniesSchema> & { id: string };

const fieldToSniesHeaderMapMatricula: Record<keyof Omit<ValorMatriculaSnies, 'id'>, string> = {
  ano: "ANO_INF",
  semestre: "SEMESTRE_INF",
  proConsecutivo: "PRO_CONSECUTIVO",
  idMunicipioOferta: "ID_MUNICIPIO_OFERTA",
  vlrMatriculaAlumnoNuevo: "VLR_MATRICULA_ALUMNO_NUEVO",
  vlrMatriculaAlumnoAntiguo: "VLR_MATRICULA_ALUMNO_ANTIGUO",
  vlrMatricExtraordAlumnoNuevo: "VLR_MATRIC_EXTRAORD_ALUM_NUEVO",
  vlrMatricExtraordAlumnoAntiguo: "VLR_MATRIC_EXTRAORD_ALUM_ANT",
};
const allMatriculaFieldKeys = Object.keys(fieldToSniesHeaderMapMatricula) as (keyof Omit<ValorMatriculaSnies, 'id'>)[];


const SniesCostosPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registrosDerechos, setRegistrosDerechos] = useState<DerechoPecuniarioSnies[]>([]);
  const [isGeneratingDerechos, setIsGeneratingDerechos] = useState(false);
  
  const [registrosValorMatricula, setRegistrosValorMatricula] = useState<ValorMatriculaSnies[]>([]);
  const [isGeneratingMatricula, setIsGeneratingMatricula] = useState(false);

  const derechosForm = useForm<z.infer<typeof derechoPecuniarioSniesSchema>>({
    resolver: zodResolver(derechoPecuniarioSniesSchema),
    defaultValues: { ano: new Date().getFullYear() },
  });

  const valorMatriculaForm = useForm<z.infer<typeof valorMatriculaSniesSchema>>({
    resolver: zodResolver(valorMatriculaSniesSchema),
    defaultValues: { ano: new Date().getFullYear(), semestre: 1 },
  });

  function onDerechosSubmit(values: z.infer<typeof derechoPecuniarioSniesSchema>) {
    const newRegistro: DerechoPecuniarioSnies = { id: `dp-${Date.now()}`, ...values };
    setRegistrosDerechos((prev) => [newRegistro, ...prev]);
    derechosForm.reset({ ano: derechosForm.getValues("ano") });
  }
  const removeRegistroDerechos = (id: string) => setRegistrosDerechos((prev) => prev.filter((reg) => reg.id !== id));

  function onValorMatriculaSubmit(values: z.infer<typeof valorMatriculaSniesSchema>) {
    const newRegistro: ValorMatriculaSnies = { id: `vm-${Date.now()}`, ...values };
    setRegistrosValorMatricula((prev) => [newRegistro, ...prev]);
    valorMatriculaForm.reset({ ano: valorMatriculaForm.getValues("ano"), semestre: valorMatriculaForm.getValues("semestre") });
  }
  const removeRegistroValorMatricula = (id: string) => setRegistrosValorMatricula((prev) => prev.filter((reg) => reg.id !== id));
  
  const handleGenerateFile = (
    data: any[], 
    fieldMap: Record<string, string>, 
    orderedKeys: string[], 
    filename: string, 
    setIsGenerating: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    setIsGenerating(true);
    const headers = orderedKeys.map(key => fieldMap[key]);
    const dataToExport = data.map((reg) => {
      const exportedRow: any = {};
      orderedKeys.forEach(key => {
        const value = reg[key];
        if (typeof value === 'number' && value !== null) {
            exportedRow[fieldMap[key]] = value;
        } else if (value === null || value === undefined) {
            exportedRow[fieldMap[key]] = "";
        } else {
            exportedRow[fieldMap[key]] = value;
        }
      });
      return exportedRow;
    });

    const csv = Papa.unparse({
        fields: headers,
        data: dataToExport.map(row => headers.map(header => row[header]))
    }, { quotes: false, delimiter: ";", header: true });

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (formInstance: any, name: string, label: string, type: "number" | "text" = "number", isRequired?: boolean) => (
    <FormField
      control={formInstance.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
             <Input 
                type={type}
                placeholder={type === "number" ? "0" : ""}
                {...field} 
                value={field.value === null || field.value === undefined ? "" : String(field.value)}
                onChange={e => {
                  const val = e.target.value;
                  if (type === "number") {
                    field.onChange(val === '' ? null : Number(val));
                  } else {
                    field.onChange(val);
                  }
                }}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
  const handleAutoFill = async () => {
    setIsAutoFilling(true);
    try {
      const response = await fetch('/api/auto-fill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'SNIES',
          seccion: 'informacion',
          datosExistentes: registrosDerechos,
        }),
      });
      const data = await response.json();
      if (data.success && data.datos) {
        // Merge auto-fill data with existing form
        Object.keys(data.datos).forEach((key) => {
          const value = data.datos[key];
          if (value !== null && value !== undefined) {
            const field = document.querySelector(`[name="${key}"]`) as HTMLInputElement;
            if (field) {
              const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype, 'value'
              )?.set;
              nativeInputValueSetter?.call(field, String(value));
              field.dispatchEvent(new Event('input', { bubbles: true }));
              field.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        });
      }
    } catch (error) {
      console.error('Error en auto-fill:', error);
    } finally {
      setIsAutoFilling(false);
    }
  };

  const handleAiFill = async () => {
    setIsAiFilling(true);
    try {
      const pageUrl = window.location.pathname;
      const response = await fetch('/api/ai-fill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageUrl,
          datosExistentes: registrosDerechos,
        }),
      });
      const data = await response.json();
      if (data.success && data.datos) {
        Object.keys(data.datos).forEach((key) => {
          const value = data.datos[key];
          if (value !== null && value !== undefined) {
            const field = document.querySelector(`[name="${key}"]`) as HTMLInputElement;
            if (field) {
              const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype, 'value'
              )?.set;
              nativeInputValueSetter?.call(field, String(value));
              field.dispatchEvent(new Event('input', { bubbles: true }));
              field.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        });
      }
    } catch (error) {
      console.error('Error en IA fill:', error);
    } finally {
      setIsAiFilling(false);
    }
  };


  return (
    <div className="container pt-20 pb-10">
      <div className="mb-6">
        <Link href="/soporte-externo?view=snies" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas SNIES
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: DERECHOS_PECUNIARIOS</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Derechos Pecuniarios (Otros Cobros) para el SNIES. Ingrese 0 si no aplica valor.
          </CardDescription>
        
          <div className="flex gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAutoFill}
              disabled={isAutoFilling}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
            >
              {isAutoFilling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cargando...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Auto-fill desde Base de Datos
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAiFill}
              disabled={isAiFilling}
              className="bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
            >
              {isAiFilling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  IA-fill
                </>
              )}
            </Button>
          </div>
</CardHeader>
        <CardContent>
          <Form {...derechosForm}>
            <form onSubmit={derechosForm.handleSubmit(onDerechosSubmit)} className="space-y-8 p-4 border rounded-md mb-6">
              {renderFormField(derechosForm, "ano", "Año Información*", "number", true)}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                {allDerechosFieldKeys.slice(1).map(key => renderFormField(derechosForm, key, fieldToSniesHeaderMapDerechos[key].replace(/VLR_|DER_|PREGRADO|POSGRADO/g, '').replace(/_/g, ' ').trim()))}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro Derechos Pecuniarios
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Registros de Derechos Pecuniarios</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-muted z-10">Año</TableHead>
                  {allDerechosFieldKeys.slice(1).map(key => (<TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{fieldToSniesHeaderMapDerechos[key].replace(/VLR_|DER_|PREGRADO|POSGRADO/g, '').replace(/_/g, ' ').trim()}</TableHead>))}
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrosDerechos.map((reg) => (
                  <TableRow key={reg.id}>
                    <TableCell className="sticky left-0 bg-background z-10">{reg.ano}</TableCell>
                    {allDerechosFieldKeys.slice(1).map(key => (<TableCell key={`cell-${reg.id}-${key}`}>{reg[key] ?? '-'}</TableCell>))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroDerechos(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosDerechos.length === 0 && (<TableRow><TableCell colSpan={allDerechosFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateFile(registrosDerechos, fieldToSniesHeaderMapDerechos, allDerechosFieldKeys, "DERECHOS_PECUNIARIOS.csv", setIsGeneratingDerechos)} disabled={isGeneratingDerechos || registrosDerechos.length === 0}>
              <Download className="mr-2 h-4 w-4" />
              {isGeneratingDerechos ? "Generando..." : "Generar CSV (Derechos Pecuniarios)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: VALOR_MATRICULA</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Valor de Matrícula para el SNIES. Ingrese 0 si no aplica valor.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...valorMatriculaForm}>
            <form onSubmit={valorMatriculaForm.handleSubmit(onValorMatriculaSubmit)} className="space-y-8 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(valorMatriculaForm, "ano", "Año Información*", "number", true)}
                {renderFormField(valorMatriculaForm, "semestre", "Semestre Información*", "number", true)}
                {renderFormField(valorMatriculaForm, "proConsecutivo", "Consecutivo Programa/Código SNIES*", "text", true)}
                {renderFormField(valorMatriculaForm, "idMunicipioOferta", "ID Municipio Oferta*", "text", true)}
                {renderFormField(valorMatriculaForm, "vlrMatriculaAlumnoNuevo", "Matrícula Alumno Nuevo")}
                {renderFormField(valorMatriculaForm, "vlrMatriculaAlumnoAntiguo", "Matrícula Alumno Antiguo")}
                {renderFormField(valorMatriculaForm, "vlrMatricExtraordAlumnoNuevo", "Matrícula Extraord. Alumno Nuevo")}
                {renderFormField(valorMatriculaForm, "vlrMatricExtraordAlumnoAntiguo", "Matrícula Extraord. Alumno Antiguo")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro Valor Matrícula
              </Button>
            </form>
          </Form>
           <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Registros de Valor de Matrícula</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Año</TableHead>
                  <TableHead>Sem.</TableHead>
                  <TableHead>Prog. Consecutivo</TableHead>
                  <TableHead>ID Municipio</TableHead>
                  <TableHead>Matr. Nuevo</TableHead>
                  <TableHead>Matr. Antiguo</TableHead>
                  <TableHead>Matr. Ext. Nuevo</TableHead>
                  <TableHead>Matr. Ext. Antiguo</TableHead>
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrosValorMatricula.map((reg) => (
                  <TableRow key={reg.id}>
                    <TableCell>{reg.ano}</TableCell>
                    <TableCell>{reg.semestre}</TableCell>
                    <TableCell>{reg.proConsecutivo}</TableCell>
                    <TableCell>{reg.idMunicipioOferta}</TableCell>
                    <TableCell>{reg.vlrMatriculaAlumnoNuevo ?? '-'}</TableCell>
                    <TableCell>{reg.vlrMatriculaAlumnoAntiguo ?? '-'}</TableCell>
                    <TableCell>{reg.vlrMatricExtraordAlumnoNuevo ?? '-'}</TableCell>
                    <TableCell>{reg.vlrMatricExtraordAlumnoAntiguo ?? '-'}</TableCell>
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroValorMatricula(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosValorMatricula.length === 0 && (<TableRow><TableCell colSpan={9} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateFile(registrosValorMatricula, fieldToSniesHeaderMapMatricula, allMatriculaFieldKeys, "VALOR_MATRICULA.csv", setIsGeneratingMatricula)} disabled={isGeneratingMatricula || registrosValorMatricula.length === 0}>
              <Download className="mr-2 h-4 w-4" />
              {isGeneratingMatricula ? "Generando..." : "Generar CSV (Valor Matrícula)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesCostosPage;

    