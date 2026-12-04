
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Download, PlusCircle, Trash2 , Database, Sparkles, Loader2} from "lucide-react";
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
import Papa from "papaparse";
import { useToast } from "@/hooks/use-toast";

// Esquema Zod para IES_SER_PILO_PAGA (Total 20 campos)
const iesSerPiloPagaSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional().nullable(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional().nullable(),
  nombreSede: z.string().optional().nullable(),
  idMunicipioSedeIes: z.string().min(1, "ID Municipio Sede IES es requerido."),
  apoyoPsicosocPsicologIndiv: z.boolean().default(false).optional(),
  apoyoPsicosocPsicologGrup: z.boolean().default(false).optional(),
  apoyoPsicosocOso: z.boolean().default(false).optional(),
  apoyoPsicosocDeporte: z.boolean().default(false).optional(),
  apoyoPsicosocCulturales: z.boolean().default(false).optional(),
  apoyoPsicosocRecreativas: z.boolean().default(false).optional(),
  apoyoPsicosocSalud: z.boolean().default(false).optional(),
  apoyoPsicosocAdaptaVida: z.boolean().default(false).optional(),
  apoyoPsicosocAdaptaCiudad: z.boolean().default(false).optional(),
  apoyoEducacionFinanciera: z.boolean().default(false).optional(),
  recHumDocentesAdicionales: z.boolean().default(false).optional(),
  recHumAdmitivosAdicionales: z.boolean().default(false).optional(),
  recHumProfApoyoAdicionales: z.boolean().default(false).optional(),
  recursosTecnologicosAdicionales: z.boolean().default(false).optional(),
  recursosFisicosAdicionales: z.boolean().default(false).optional(),
  apoyoFinancRecPropiosIes: z.boolean().default(false).optional(),
});
type IesSerPiloPagaSnies = z.infer<typeof iesSerPiloPagaSniesSchema> & { id: string };

const SNIES_IES_SER_PILO_PAGA_HEADERS: Record<keyof Omit<IesSerPiloPagaSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    nombreSede: "SEDE_NOMBRE",
    idMunicipioSedeIes: "ID_MUNICIPIO_SEDE_IES",
    apoyoPsicosocPsicologIndiv: "APOYO_PSICOSOC_PSICOLOG_INDIV",
    apoyoPsicosocPsicologGrup: "APOYO_PSICOSOC_PSICOLOG_GRUP",
    apoyoPsicosocOso: "APOYO_PSICOSOC_OSO",
    apoyoPsicosocDeporte: "APOYO_PSICOSOC_DEPORTE",
    apoyoPsicosocCulturales: "APOYO_PSICOSOC_CULTURALES",
    apoyoPsicosocRecreativas: "APOYO_PSICOSOC_RECREATIVAS",
    apoyoPsicosocSalud: "APOYO_PSICOSOC_SALUD",
    apoyoPsicosocAdaptaVida: "APOYO_PSICOSOC_ADAPTA_VIDA",
    apoyoPsicosocAdaptaCiudad: "APOYO_PSICOSOC_ADAPTA_CIUDAD",
    apoyoEducacionFinanciera: "APOYO_EDUCACION_FINANCIERA",
    recHumDocentesAdicionales: "REC_HUM_DOCENTES_ADICIONALES",
    recHumAdmitivosAdicionales: "REC_HUM_ADMITIVOS_ADICIONALES",
    recHumProfApoyoAdicionales: "REC_HUM_PROF_APOYO_ADICIONALES",
    recursosTecnologicosAdicionales: "RECURSOS_TECNOLOGICOS_ADICIONALES",
    recursosFisicosAdicionales: "RECURSOS_FISICOS_ADICIONALES",
    apoyoFinancRecPropiosIes: "APOYO_FINANC_REC_PROPIOS_IES",
};

const allIesSerPiloPagaFieldKeys = Object.keys(SNIES_IES_SER_PILO_PAGA_HEADERS) as (keyof Omit<IesSerPiloPagaSnies, 'id'>)[];
const definedFieldKeys = allIesSerPiloPagaFieldKeys; // All 20 fields are now defined


const SniesIesSerPiloPagaPage = () => {
  const [registros, setRegistros] = useState<IesSerPiloPagaSnies[]>([]);
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const form = useForm<z.infer<typeof iesSerPiloPagaSniesSchema>>({
    resolver: zodResolver(iesSerPiloPagaSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      nombreSede: null,
      idMunicipioSedeIes: "",
      apoyoPsicosocPsicologIndiv: false,
      apoyoPsicosocPsicologGrup: false,
      apoyoPsicosocOso: false,
      apoyoPsicosocDeporte: false,
      apoyoPsicosocCulturales: false,
      apoyoPsicosocRecreativas: false,
      apoyoPsicosocSalud: false,
      apoyoPsicosocAdaptaVida: false,
      apoyoPsicosocAdaptaCiudad: false,
      apoyoEducacionFinanciera: false,
      recHumDocentesAdicionales: false,
      recHumAdmitivosAdicionales: false,
      recHumProfApoyoAdicionales: false,
      recursosTecnologicosAdicionales: false,
      recursosFisicosAdicionales: false,
      apoyoFinancRecPropiosIes: false,
    },
  });

  function onSubmit(values: z.infer<typeof iesSerPiloPagaSniesSchema>) {
    const newRegistro: IesSerPiloPagaSnies = { id: `iesspp-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    form.reset({ // Reset to initial defaults after submission
      ano: new Date().getFullYear(),
      semestre: 1,
      nombreSede: null,
      idMunicipioSedeIes: "",
      apoyoPsicosocPsicologIndiv: false,
      apoyoPsicosocPsicologGrup: false,
      apoyoPsicosocOso: false,
      apoyoPsicosocDeporte: false,
      apoyoPsicosocCulturales: false,
      apoyoPsicosocRecreativas: false,
      apoyoPsicosocSalud: false,
      apoyoPsicosocAdaptaVida: false,
      apoyoPsicosocAdaptaCiudad: false,
      apoyoEducacionFinanciera: false,
      recHumDocentesAdicionales: false,
      recHumAdmitivosAdicionales: false,
      recHumProfApoyoAdicionales: false,
      recursosTecnologicosAdicionales: false,
      recursosFisicosAdicionales: false,
      apoyoFinancRecPropiosIes: false,
    });
  }

  const removeRegistro = (id: string) => {
    setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  };
  
  const handleGenerateCsv = () => {
    setIsGenerating(true);
    const headers = allIesSerPiloPagaFieldKeys.map(key => SNIES_IES_SER_PILO_PAGA_HEADERS[key]);
    const dataToExport = registros.map((reg) => {
      const exportedRow: any = {};
      allIesSerPiloPagaFieldKeys.forEach(key => {
        const value = reg[key];
        if (typeof value === 'boolean') {
          exportedRow[SNIES_IES_SER_PILO_PAGA_HEADERS[key]] = value ? "S" : "N";
        } else {
          exportedRow[SNIES_IES_SER_PILO_PAGA_HEADERS[key]] = value === null || value === undefined ? "" : String(value);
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
    link.setAttribute("download", "IES_SER_PILO_PAGA.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsGenerating(false);
  };
  
  const renderFormField = (name: keyof Omit<IesSerPiloPagaSnies, 'id' | 'apoyoPsicosocPsicologIndiv' | 'apoyoPsicosocPsicologGrup' | 'apoyoPsicosocOso' | 'apoyoPsicosocDeporte' | 'apoyoPsicosocCulturales' | 'apoyoPsicosocRecreativas' | 'apoyoPsicosocSalud' | 'apoyoPsicosocAdaptaVida' | 'apoyoPsicosocAdaptaCiudad' | 'apoyoEducacionFinanciera' | 'recHumDocentesAdicionales' | 'recHumAdmitivosAdicionales' | 'recHumProfApoyoAdicionales' | 'recursosTecnologicosAdicionales' | 'recursosFisicosAdicionales' | 'apoyoFinancRecPropiosIes'>, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string) => {
    const fieldDefinition = iesSerPiloPagaSniesSchema.shape[name];
    const actualIsRequired = isRequired !== undefined ? isRequired : (fieldDefinition ? !fieldDefinition.isOptional() && !fieldDefinition.isNullable() : false);
    
    return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}{actualIsRequired && "*"}</FormLabel>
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

  const renderCheckboxField = (name: "apoyoPsicosocPsicologIndiv" | "apoyoPsicosocPsicologGrup" | "apoyoPsicosocOso" | "apoyoPsicosocDeporte" | "apoyoPsicosocCulturales" | "apoyoPsicosocRecreativas" | "apoyoPsicosocSalud" | "apoyoPsicosocAdaptaVida" | "apoyoPsicosocAdaptaCiudad" | "apoyoEducacionFinanciera" | "recHumDocentesAdicionales" | "recHumAdmitivosAdicionales" | "recHumProfApoyoAdicionales" | "recursosTecnologicosAdicionales" | "recursosFisicosAdicionales" | "apoyoFinancRecPropiosIes", label: string) => (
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
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas Ser Pilo Paga
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: IES_SER_PILO_PAGA</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Información de la IES para Ser Pilo Paga ({allIesSerPiloPagaFieldKeys.length} campos).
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField("ano", "Año*", "number", true)}
                {renderFormField("semestre", "Semestre*", "number", true)}
                {renderFormField("nombreSede", "Sede Nombre", "text", false)}
                {renderFormField("idMunicipioSedeIes", "ID Municipio Sede IES*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Tipos de Apoyo Psicosocial (Marcar si aplica S/N)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {renderCheckboxField("apoyoPsicosocPsicologIndiv", "Psicológico Individual")}
                {renderCheckboxField("apoyoPsicosocPsicologGrup", "Psicológico Grupal")}
                {renderCheckboxField("apoyoPsicosocOso", "Orientación Socio Ocupacional (OSO)")}
                {renderCheckboxField("apoyoPsicosocDeporte", "Deporte")}
                {renderCheckboxField("apoyoPsicosocCulturales", "Culturales")}
                {renderCheckboxField("apoyoPsicosocRecreativas", "Recreativas")}
                {renderCheckboxField("apoyoPsicosocSalud", "Salud")}
                {renderCheckboxField("apoyoPsicosocAdaptaVida", "Adaptación Vida Univ.")}
                {renderCheckboxField("apoyoPsicosocAdaptaCiudad", "Adaptación Ciudad")}
                {renderCheckboxField("apoyoEducacionFinanciera", "Educación Financiera")}
              </div>
              <h4 className="text-md font-semibold border-t pt-4 mt-4">Recursos Adicionales (Marcar si aplica S/N)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {renderCheckboxField("recHumDocentesAdicionales", "RH Docentes Adicionales")}
                {renderCheckboxField("recHumAdmitivosAdicionales", "RH Administrativos Adicionales")}
                {renderCheckboxField("recHumProfApoyoAdicionales", "RH Profesionales Apoyo Adicionales")}
                {renderCheckboxField("recursosTecnologicosAdicionales", "Recursos Tecnológicos Adicionales")}
                {renderCheckboxField("recursosFisicosAdicionales", "Recursos Físicos Adicionales")}
                {renderCheckboxField("apoyoFinancRecPropiosIes", "Apoyo Financiero Recursos Propios IES")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Registros IES Ser Pilo Paga a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {definedFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_IES_SER_PILO_PAGA_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {definedFieldKeys.map(key => (
                      <TableCell key={`cell-iesspp-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {typeof reg[key] === 'boolean' ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={definedFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={handleGenerateCsv} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (IES Ser Pilo Paga)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  );
};

export default SniesIesSerPiloPagaPage;
    

