
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2, CalendarIcon , Database, Sparkles, Loader2} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import Papa from "papaparse";
import { useToast } from "@/hooks/use-toast";

// Esquema Zod para ESTUDIANTE_SER_PILO_PAGA (44 campos)
const estudianteSerPiloPagaSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional().nullable(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional().nullable(),
  idTipoDocumentoActual: z.string().min(1, "ID Tipo Documento Actual es requerido."),
  numDocumentoActual: z.string().min(1, "Número de Documento Actual es requerido."),
  idTipoDocumentoIngresoSpp: z.string().min(1, "ID Tipo Documento Ingreso SPP es requerido."),
  numDocumentoIngresoSpp: z.string().min(1, "Número de Documento Ingreso SPP es requerido."),
  idConvocatoria: z.string().min(1, "ID Convocatoria es requerido."),
  serPiloPagaProfe: z.boolean().default(false).optional(),
  proConsecutivo1: z.string().optional().nullable(),
  proConsecutivo2: z.string().optional().nullable(),
  idMunicipioPrograma: z.string().min(1, "ID Municipio Programa es requerido."),
  idEstadoActualIes: z.string().min(1, "ID Estado Actual IES es requerido."),
  motivoRetiroCancelacion: z.string().optional().nullable(),
  seguimiento: z.string().optional().nullable(),
  idMunicipioResidencia: z.string().min(1, "ID Municipio Residencia es requerido."),
  residenciaDireccionActual: z.string().optional().nullable(),
  residenciaTelefonoActual: z.string().optional().nullable(),
  contactoCelular: z.string().optional().nullable(),
  contactoMail: z.string().email({ message: "Email personal inválido." }).optional().nullable().or(z.literal('')),
  idMunicipioFamilia: z.string().min(1, "ID Municipio Familia es requerido."),
  residenciaDireccionFamilia: z.string().optional().nullable(),
  residenciaTelefonoFamilia: z.string().optional().nullable(),
  contactoCelularAcudiente: z.string().optional().nullable(),
  idTipoDiscapacidad: z.string().optional().nullable(),
  ayudasTecnicasDiscapacidad: z.string().optional().nullable(),
  matriculaCursada: z.boolean().default(false).optional(),
  idRenovacionIcetex: z.string().optional().nullable(),
  numAsignaturasInscritas: z.coerce.number().int().min(0).optional().nullable(),
  numAsignaturasCanceladas: z.coerce.number().int().min(0).optional().nullable(),
  numAsignaturasNoAprobadas: z.coerce.number().int().min(0).optional().nullable(),
  promedioAcademicoPerActual: z.coerce.number().min(0).optional().nullable(),
  promedioAcademicoAcumulado: z.coerce.number().min(0).optional().nullable(),
  reconocimiento: z.string().optional().nullable(),
  idCondicionAlertaAprovechamiento: z.string().optional().nullable(),
  idApoyoFinancieroIcetex: z.string().optional().nullable(),
  idApoyoFinancieroSppProfetecnica: z.string().optional().nullable(),
  idApoyoFinancieroSppProfeIng: z.string().optional().nullable(),
  idApoyoFinancieroSppProfeMov: z.string().optional().nullable(),
  idApoyoFinancieroIesTransporte: z.string().optional().nullable(),
  idApoyoFinancieroIesMateriales: z.string().optional().nullable(),
  idApoyoFinancieroIesAlimentacion: z.string().optional().nullable(),
  idApoyoFinancieroIesVivienda: z.string().optional().nullable(),
  idApoyoAcademicoIesApoyo: z.string().optional().nullable(),
  vlrApoyoFinancTotalInvertido: z.coerce.number().min(0).optional().nullable(),
  idCreditoAdicionalIcetex: z.string().optional().nullable(),
});
type EstudianteSerPiloPagaSnies = z.infer<typeof estudianteSerPiloPagaSniesSchema> & { id: string };

const SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS: Record<keyof Omit<EstudianteSerPiloPagaSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    idTipoDocumentoActual: "ID_TIPO_DOCUMENTO_ACTUAL",
    numDocumentoActual: "NUM_DOCUMENTO_ACTUAL",
    idTipoDocumentoIngresoSpp: "ID_TIPO_DOCUMENTO_INGRESO_SPP",
    numDocumentoIngresoSpp: "NUM_DOCUMENTO_INGRESO_SPP",
    idConvocatoria: "ID_CONVOCATORIA",
    serPiloPagaProfe: "SER_PILO_PAGA_PROFE",
    proConsecutivo1: "PRO_CONSECUTIVO_1",
    proConsecutivo2: "PRO_CONSECUTIVO_2",
    idMunicipioPrograma: "ID_MUNICIPIO_PROGRAMA",
    idEstadoActualIes: "ID_ESTADO_ACTUAL_IES",
    motivoRetiroCancelacion: "MOTIVO_RETIRO_O_CANCELACION",
    seguimiento: "SEGUIMIENTO",
    idMunicipioResidencia: "ID_MUNICIPIO_RESIDENCIA",
    residenciaDireccionActual: "RESIDENCIA_DIRECCION_ACTUAL",
    residenciaTelefonoActual: "RESIDENCIA_TELEFONO_ACTUAL",
    contactoCelular: "CONTACTO_CELULAR",
    contactoMail: "CONTACTO_MAIL",
    idMunicipioFamilia: "ID_MUNICIPIO_FAMILIA",
    residenciaDireccionFamilia: "RESIDENCIA_DIRECCION_FAMILIA",
    residenciaTelefonoFamilia: "RESIDENCIA_TELEFONO_FAMILIA",
    contactoCelularAcudiente: "CONTACTO_CELULAR_ACUDIENTE",
    idTipoDiscapacidad: "ID_TIPO_DISCAPACIDAD",
    ayudasTecnicasDiscapacidad: "AYUDAS_TECNICAS_DISCAPACIDAD",
    matriculaCursada: "MATRICULA_CURSADA",
    idRenovacionIcetex: "ID_RENOVACION_ICETEX",
    numAsignaturasInscritas: "NUM_ASIGNATURAS_INSCRITAS",
    numAsignaturasCanceladas: "NUM_ASIGNATURAS_CANCELADAS",
    numAsignaturasNoAprobadas: "NUM_ASIGNATURAS_NO_APROBADAS",
    promedioAcademicoPerActual: "PROMEDIO_ACADEMICO_PER_ACTUAL",
    promedioAcademicoAcumulado: "PROMEDIO_ACADEMICO_ACUMULADO",
    reconocimiento: "RECONOCIMIENTO",
    idCondicionAlertaAprovechamiento: "ID_CONDICION_ALERTA_APROVECHAMIENTO",
    idApoyoFinancieroIcetex: "ID_APOYO_FINANCIERO_ICETEX",
    idApoyoFinancieroSppProfetecnica: "ID_APOYO_FINANCIERO_SPP_PROFE_TECNICA",
    idApoyoFinancieroSppProfeIng: "ID_APOYO_FINANCIERO_SPP_PROFE_ING",
    idApoyoFinancieroSppProfeMov: "ID_APOYO_FINANCIERO_SPP_PROFE_MOV",
    idApoyoFinancieroIesTransporte: "APOYO_FINANCIERO_IES_TRANSPORTE",
    idApoyoFinancieroIesMateriales: "APOYO_FINANCIERO_IES_MATERIALES",
    idApoyoFinancieroIesAlimentacion: "APOYO_FINANCIERO_IES_ALIMENTACION",
    idApoyoFinancieroIesVivienda: "APOYO_FINANCIERO_IES_VIVIENDA",
    idApoyoAcademicoIesApoyo: "APOYO_ACADEMICO_IES_APOYO",
    vlrApoyoFinancTotalInvertido: "VLR_APOYO_FINANC_TOTAL_INVERTIDO",
    idCreditoAdicionalIcetex: "ID_CREDITO_ADICIONAL_ICETEX",
};
const allEstudianteSerPiloPagaFieldKeys = Object.keys(SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS) as (keyof Omit<EstudianteSerPiloPagaSnies, 'id'>)[];
const definedFieldKeys = allEstudianteSerPiloPagaFieldKeys; // All 44 fields are now defined

const SniesEstudiantesSerPiloPagaPage = () => {
  const [registros, setRegistros] = useState<EstudianteSerPiloPagaSnies[]>([]);
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof estudianteSerPiloPagaSniesSchema>>({
    resolver: zodResolver(estudianteSerPiloPagaSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      idTipoDocumentoActual: "",
      numDocumentoActual: "",
      idTipoDocumentoIngresoSpp: "",
      numDocumentoIngresoSpp: "",
      idConvocatoria: "",
      serPiloPagaProfe: false,
      proConsecutivo1: null,
      proConsecutivo2: null,
      idMunicipioPrograma: "",
      idEstadoActualIes: "",
      motivoRetiroCancelacion: null,
      seguimiento: null,
      idMunicipioResidencia: "",
      residenciaDireccionActual: null,
      residenciaTelefonoActual: null,
      contactoCelular: null,
      contactoMail: null,
      idMunicipioFamilia: "",
      residenciaDireccionFamilia: null,
      residenciaTelefonoFamilia: null,
      contactoCelularAcudiente: null,
      idTipoDiscapacidad: null,
      ayudasTecnicasDiscapacidad: null,
      matriculaCursada: false,
      idRenovacionIcetex: null,
      numAsignaturasInscritas: null,
      numAsignaturasCanceladas: null,
      numAsignaturasNoAprobadas: null,
      promedioAcademicoPerActual: null,
      promedioAcademicoAcumulado: null,
      reconocimiento: null,
      idCondicionAlertaAprovechamiento: null,
      idApoyoFinancieroIcetex: null,
      idApoyoFinancieroSppProfetecnica: null,
      idApoyoFinancieroSppProfeIng: null,
      idApoyoFinancieroSppProfeMov: null,
      idApoyoFinancieroIesTransporte: null,
      idApoyoFinancieroIesMateriales: null,
      idApoyoFinancieroIesAlimentacion: null,
      idApoyoFinancieroIesVivienda: null,
      idApoyoAcademicoIesApoyo: null,
      vlrApoyoFinancTotalInvertido: null,
      idCreditoAdicionalIcetex: null,
    },
  });

  function onSubmit(values: z.infer<typeof estudianteSerPiloPagaSniesSchema>) {
    const newRegistro: EstudianteSerPiloPagaSnies = { id: `estspp-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    
    const resetValues: any = {
      ano: form.getValues("ano"),
      semestre: form.getValues("semestre"),
    };
    allEstudianteSerPiloPagaFieldKeys.forEach(key => {
        if (key !== 'ano' && key !== 'semestre') {
            const fieldConfig = (estudianteSerPiloPagaSniesSchema.shape as any)[key];
            if ( fieldConfig && (fieldConfig._def.typeName === 'ZodBoolean' || (fieldConfig._def.innerType && fieldConfig._def.innerType._def.typeName === 'ZodBoolean'))) { 
                resetValues[key] = false;
            } else {
                resetValues[key] = null; // Default to null for optional fields
            }
        }
    });
    form.reset(resetValues);
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allEstudianteSerPiloPagaFieldKeys.map(key => SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allEstudianteSerPiloPagaFieldKeys.forEach(key => {
        const value = reg[key as keyof EstudianteSerPiloPagaSnies]; 
        if (key === 'serPiloPagaProfe' || key === 'matriculaCursada') {
          exportedRow[SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS[key]] = value ? "S" : "N";
        } else {
          exportedRow[SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "ESTUDIANTE_SER_PILO_PAGA.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<EstudianteSerPiloPagaSnies, 'id' | 'serPiloPagaProfe' | 'matriculaCursada'>, label: string, type: "text" | "email" | "number" = "text", isRequired?: boolean, description?: string) => {
    const fieldDefinition = estudianteSerPiloPagaSniesSchema.shape[name as keyof typeof estudianteSerPiloPagaSniesSchema.shape];
    const actualIsRequired = isRequired !== undefined ? isRequired : (fieldDefinition ? !fieldDefinition.isOptional() : false);
    
    return (
        <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
            <FormItem>
            <FormLabel>{label}{actualIsRequired ? "*" : ""}</FormLabel>
            <FormControl>
                <Input 
                    type={type}
                    placeholder={label.replace("*","").trim()}
                    {...field} 
                    value={field.value === null || field.value === undefined ? "" : String(field.value)}
                    onChange={e => {
                    const val = e.target.value;
                    if (type === "number") {
                        field.onChange(val === '' ? null : Number(val));
                    } else {
                        field.onChange(val === '' ? null : val);
                    }
                    }}
                />
            </FormControl>
            {description && <FormDescription>{description}</FormDescription>}
            <FormMessage />
            </FormItem>
        )}
        />
    );
  };


  const renderCheckboxField = (name: "serPiloPagaProfe" | "matriculaCursada", label: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 col-span-1 justify-start h-[72px] mt-auto">
          <FormControl>
            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
          <div className="space-y-1 leading-none">
            <FormLabel>{label}</FormLabel>
          </div>
        </FormItem>
      )}
    />
  );

  // Divide los campos en grupos para el formulario
  const fieldGroups = [
    allEstudianteSerPiloPagaFieldKeys.slice(0, 4),
    allEstudianteSerPiloPagaFieldKeys.slice(4, 8),
    allEstudianteSerPiloPagaFieldKeys.slice(8, 12),
    allEstudianteSerPiloPagaFieldKeys.slice(12, 16),
    allEstudianteSerPiloPagaFieldKeys.slice(16, 20),
    allEstudianteSerPiloPagaFieldKeys.slice(20, 24),
    allEstudianteSerPiloPagaFieldKeys.slice(24, 28),
    allEstudianteSerPiloPagaFieldKeys.slice(28, 32),
    allEstudianteSerPiloPagaFieldKeys.slice(32, 36),
    allEstudianteSerPiloPagaFieldKeys.slice(36, 40),
    allEstudianteSerPiloPagaFieldKeys.slice(40, 44),
  ];



  const handleAutoFill = async () => {
    setIsAutoFilling(true);
    try {
      const response = await fetch('/api/auto-fill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'SNIES',
          seccion: 'informacion',
          datosExistentes: registros,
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
          datosExistentes: registros,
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
        <Link href="/soporte-externo/snies/ser-pilo-paga" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Ser Pilo Paga
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: ESTUDIANTE_SER_PILO_PAGA</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Estudiantes Ser Pilo Paga para el SNIES ({allEstudianteSerPiloPagaFieldKeys.length} campos).
            Los campos marcados con * son obligatorios.
          </CardDescription>
        
          <div className="flex gap-2 ml-auto">
            <Button type="button" variant="outline" size="sm" onClick={handleAutoFill} disabled={isAutoFilling} className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200">
              {isAutoFilling ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Cargando...</>) : (<><Database className="mr-2 h-4 w-4" />Auto-fill desde Base de Datos</>)}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleAiFill} disabled={isAiFilling} className="bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200">
              {isAiFilling ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generando...</>) : (<><Sparkles className="mr-2 h-4 w-4" />IA-fill</>)}
            </Button>
          </div>
</CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              {fieldGroups.map((group, groupIndex) => (
                <div key={`group-${groupIndex}`} className={`grid grid-cols-1 md:grid-cols-2 ${group.length > 2 ? 'lg:grid-cols-4' : (group.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-1')} gap-4`}>
                  {group.map(key => {
                    const fieldDef = estudianteSerPiloPagaSniesSchema.shape[key as keyof typeof estudianteSerPiloPagaSniesSchema.shape];
                    const isReq = fieldDef ? !fieldDef.isOptional() : false;
                    const isNum = ['ano', 'semestre', 'numAsignaturasInscritas', 'numAsignaturasCanceladas', 'numAsignaturasNoAprobadas', 'promedioAcademicoPerActual', 'promedioAcademicoAcumulado', 'vlrApoyoFinancTotalInvertido', 'numDiasMovilidad'].includes(key);
                    const isBoolCheckbox = ['serPiloPagaProfe', 'matriculaCursada'].includes(key);
                    const isSniesRef = ['idTipoDocumentoActual', 'idTipoDocumentoIngresoSpp', 'idConvocatoria', 'idMunicipioPrograma', 'idEstadoActualIes', 'idMunicipioResidencia', 'idMunicipioFamilia', 'idTipoDiscapacidad', 'idRenovacionIcetex', 'idCondicionAlertaAprovechamiento', 'idApoyoFinancieroIcetex', 'idApoyoFinancieroSppProfetecnica', 'idApoyoFinancieroSppProfeIng', 'idApoyoFinancieroSppProfeMov', 'idApoyoFinancieroIesTransporte', 'idApoyoFinancieroIesMateriales', 'idApoyoFinancieroIesAlimentacion', 'idApoyoFinancieroIesVivienda', 'idApoyoAcademicoIesApoyo', 'idCreditoAdicionalIcetex'].includes(key);

                    if (isBoolCheckbox) {
                      return renderCheckboxField(key as "serPiloPagaProfe" | "matriculaCursada", SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS[key]);
                    }
                    return renderFormField(
                      key as keyof Omit<EstudianteSerPiloPagaSnies, 'id' | 'serPiloPagaProfe' | 'matriculaCursada'>,
                      SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS[key],
                      isNum ? 'number' : (key === 'contactoMail' ? 'email' : 'text'),
                      isReq,
                      isSniesRef ? 'Consultar tabla SNIES.' : undefined
                    );
                  })}
                </div>
              ))}
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Estudiante a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Estudiantes Ser Pilo Paga a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allEstudianteSerPiloPagaFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[150px]">{SNIES_ESTUDIANTE_SER_PILO_PAGA_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allEstudianteSerPiloPagaFieldKeys.map(key => (
                      <TableCell key={`cell-estspp-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'serPiloPagaProfe' || key === 'matriculaCursada') ? (reg[key as keyof EstudianteSerPiloPagaSnies] ? "S" : "N") : (reg[key as keyof EstudianteSerPiloPagaSnies] === null || reg[key as keyof EstudianteSerPiloPagaSnies] === undefined ? '' : String(reg[key as keyof EstudianteSerPiloPagaSnies]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allEstudianteSerPiloPagaFieldKeys.length + 1} className="text-center text-muted-foreground">No hay estudiantes añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Estudiante SPP)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesEstudiantesSerPiloPagaPage;
