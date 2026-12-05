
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

// Esquema Zod para SERVICIOS_EXTENSION
const servicioExtensionSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacional: z.string().optional().nullable(),
  codigoServicio: z.string().min(1, "Código de servicio requerido"),
  nombreServicio: z.string().min(1, "Nombre del servicio requerido"),
  descripcionServicio: z.string().optional().nullable(),
  valorServicio: z.coerce.number().min(0, "Valor debe ser >= 0").optional().nullable(),
  idAreaExtension: z.string().optional().nullable(), 
  fechaInicio: z.date().optional().nullable(),
  fechaFinal: z.date().optional().nullable(),
  nombreContacto: z.string().optional().nullable(),
  apellidoContacto: z.string().optional().nullable(),
  telefonoContacto: z.string().optional().nullable(),
  emailContacto: z.string().email({ message: "Email inválido" }).optional().nullable(),
  tieneCosto: z.boolean().default(false),
  criterioElegibilidad: z.string().optional().nullable(),
});
type ServicioExtensionSnies = z.infer<typeof servicioExtensionSniesSchema> & { id: string };

const SNIES_SERVICIOS_EXTENSION_HEADERS: Record<keyof Omit<ServicioExtensionSnies, 'id'>, string> = {
    ano: "ANO_INF",
    semestre: "SEMESTRE_INF",
    codigoUnidadOrganizacional: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoServicio: "CODIGO_SERVICIO",
    nombreServicio: "NOMBRE_SERVICIO",
    descripcionServicio: "DESCRIPCION_SERVICIO",
    valorServicio: "VALOR_SERVICIO",
    idAreaExtension: "ID_AREA_EXTENSION",
    fechaInicio: "FECHA_INICIO",
    fechaFinal: "FECHA_FINAL",
    nombreContacto: "NOMBRE_CONTACTO",
    apellidoContacto: "APELLIDO_CONTACTO",
    telefonoContacto: "TELEFONO_CONTACTO",
    emailContacto: "EMAIL_CONTACTO",
    tieneCosto: "TIENE_COSTO",
    criterioElegibilidad: "CRITERIO_ELEGIBILIDAD",
};
const allServicioExtensionFieldKeys = Object.keys(SNIES_SERVICIOS_EXTENSION_HEADERS) as (keyof Omit<ServicioExtensionSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_AREA_TRABAJO
const servExtAreaTrabajoSniesSchema = z.object({
  anoArea: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreArea: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalArea: z.string().optional().nullable(),
  codigoServicioArea: z.string().min(1, "Código de servicio requerido"),
  idAreaTrabajo: z.string().min(1, "ID Área de Trabajo requerido"),
});
type ServExtAreaTrabajoSnies = z.infer<typeof servExtAreaTrabajoSniesSchema> & { id: string };

const SNIES_SERV_EXT_AREA_TRABAJO_HEADERS: Record<keyof Omit<ServExtAreaTrabajoSnies, 'id'>, string> = {
    anoArea: "ANO_INF",
    semestreArea: "SEMESTRE_INF",
    codigoUnidadOrganizacionalArea: "COD_UNIDAD_ORGANIZACIONAL",
    codigoServicioArea: "CODIGO_SERVICIO",
    idAreaTrabajo: "ID_AREA_TRABAJO",
};
const allServExtAreaTrabajoFieldKeys = Object.keys(SNIES_SERV_EXT_AREA_TRABAJO_HEADERS) as (keyof Omit<ServExtAreaTrabajoSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_CICLO_VITAL
const servExtCicloVitalSniesSchema = z.object({
  anoCicloVital: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreCicloVital: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalCicloVital: z.string().optional().nullable(),
  codigoServicioCicloVital: z.string().min(1, "Código de servicio requerido"),
  idCicloVital: z.string().min(1, "ID Ciclo Vital requerido"),
});
type ServExtCicloVitalSnies = z.infer<typeof servExtCicloVitalSniesSchema> & { id: string };

const SNIES_SERV_EXT_CICLO_VITAL_HEADERS: Record<keyof Omit<ServExtCicloVitalSnies, 'id'>, string> = {
    anoCicloVital: "ANO_INF",
    semestreCicloVital: "SEMESTRE_INF",
    codigoUnidadOrganizacionalCicloVital: "COD_UNIDAD_ORGANIZACIONAL",
    codigoServicioCicloVital: "CODIGO_SERVICIO",
    idCicloVital: "ID_CICLO_VITAL",
};
const allServExtCicloVitalFieldKeys = Object.keys(SNIES_SERV_EXT_CICLO_VITAL_HEADERS) as (keyof Omit<ServExtCicloVitalSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_ENTIDAD_NACIONAL
const servExtEntidadNacionalSniesSchema = z.object({
  anoEntidadNacional: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreEntidadNacional: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalEntidadNacional: z.string().optional().nullable(),
  codigoServicioEntidadNacional: z.string().min(1, "Código de servicio requerido"),
  idEntidadNacional: z.string().min(1, "ID Entidad Nacional requerido"),
});
type ServExtEntidadNacionalSnies = z.infer<typeof servExtEntidadNacionalSniesSchema> & { id: string };

const SNIES_SERV_EXT_ENTIDAD_NACIONAL_HEADERS: Record<keyof Omit<ServExtEntidadNacionalSnies, 'id'>, string> = {
    anoEntidadNacional: "ANO_INF",
    semestreEntidadNacional: "SEMESTRE_INF",
    codigoUnidadOrganizacionalEntidadNacional: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoServicioEntidadNacional: "CODIGO_SERVICIO",
    idEntidadNacional: "ID_ENTIDAD_NACIONAL",
};
const allServExtEntidadNacionalFieldKeys = Object.keys(SNIES_SERV_EXT_ENTIDAD_NACIONAL_HEADERS) as (keyof Omit<ServExtEntidadNacionalSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_FUENTE_INTERNACIONAL
const servExtFuenteInternacionalSniesSchema = z.object({
  anoFuenteInt: z.coerce.number().int().min(2000).max(2099).optional(),
  semestreFuenteInt: z.coerce.number().int().min(1).max(2).optional(),
  codigoUnidadOrganizacionalFuenteInt: z.string().optional().nullable(),
  codigoServicioFuenteInt: z.string().min(1, "Código de servicio requerido"),
  nombreInstitucionFuenteInt: z.string().min(1, "Nombre de institución fuente internacional requerido"),
  idPaisFinanciadorFuenteInt: z.string().min(1, "ID País Financiador requerido"),
  idFuenteInternacional: z.string().min(1, "ID Fuente Internacional requerido"),
  valorFinanciacionInternacional: z.coerce.number().min(0, "Valor debe ser >=0").optional().nullable(),
});
type ServExtFuenteInternacionalSnies = z.infer<typeof servExtFuenteInternacionalSniesSchema> & { id: string };

const SNIES_SERV_EXT_FUENTE_INTERNACIONAL_HEADERS: Record<keyof Omit<ServExtFuenteInternacionalSnies, 'id'>, string> = {
    anoFuenteInt: "ANO_INF",
    semestreFuenteInt: "SEMESTRE_INF",
    codigoUnidadOrganizacionalFuenteInt: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoServicioFuenteInt: "CODIGO_SERVICIO",
    nombreInstitucionFuenteInt: "NOMBRE_INSTITUCION",
    idPaisFinanciadorFuenteInt: "ID_PAIS_FINANCIADOR",
    idFuenteInternacional: "ID_FUENTE_INTERNACIONAL",
    valorFinanciacionInternacional: "VALOR_FINANCIACION",
};
const allServExtFuenteInternacionalFieldKeys = Object.keys(SNIES_SERV_EXT_FUENTE_INTERNACIONAL_HEADERS) as (keyof Omit<ServExtFuenteInternacionalSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_FUENTE_NACIONAL
const servExtFuenteNacionalSniesSchema = z.object({
  anoFuenteNac: z.coerce.number().int().min(2000).max(2099).optional(),
  semestreFuenteNac: z.coerce.number().int().min(1).max(2).optional(),
  codigoUnidadOrganizacionalFuenteNac: z.string().optional().nullable(),
  codigoServicioFuenteNac: z.string().min(1, "Código de servicio requerido"),
  idFuenteNacional: z.string().min(1, "ID Fuente Nacional requerido"),
  valorFinanciacionNacional: z.coerce.number().min(0,"Valor debe ser >= 0").optional().nullable(),
});
type ServExtFuenteNacionalSnies = z.infer<typeof servExtFuenteNacionalSniesSchema> & { id: string };

const SNIES_SERV_EXT_FUENTE_NACIONAL_HEADERS: Record<keyof Omit<ServExtFuenteNacionalSnies, 'id'>, string> = {
    anoFuenteNac: "ANO_INF",
    semestreFuenteNac: "SEMESTRE_INF",
    codigoUnidadOrganizacionalFuenteNac: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoServicioFuenteNac: "CODIGO_SERVICIO",
    idFuenteNacional: "ID_FUENTE_NACIONAL",
    valorFinanciacionNacional: "VALOR_FINANCIACION",
};
const allServExtFuenteNacionalFieldKeys = Object.keys(SNIES_SERV_EXT_FUENTE_NACIONAL_HEADERS) as (keyof Omit<ServExtFuenteNacionalSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_OTRAS_ENTIDADES
const servExtOtrasEntidadesSniesSchema = z.object({
  anoOtrasEntidades: z.coerce.number().int().min(2000).max(2099).optional(),
  semestreOtrasEntidades: z.coerce.number().int().min(1).max(2).optional(),
  codigoUnidadOrganizacionalOtrasEntidades: z.string().optional().nullable(),
  codigoServicioOtrasEntidades: z.string().min(1, "Código de servicio requerido"),
  nombreEntidadOtrasEntidades: z.string().min(1, "Nombre de entidad requerido"),
  idPaisEntidadOtrasEntidades: z.string().min(1, "ID País Entidad requerido"),
  idSectorEntidadOtrasEntidades: z.string().min(1, "ID Sector Entidad requerido"),
});
type ServExtOtrasEntidadesSnies = z.infer<typeof servExtOtrasEntidadesSniesSchema> & { id: string };

const SNIES_SERV_EXT_OTRAS_ENTIDADES_HEADERS: Record<keyof Omit<ServExtOtrasEntidadesSnies, 'id'>, string> = {
  anoOtrasEntidades: "ANO_INF",
  semestreOtrasEntidades: "SEMESTRE_INF",
  codigoUnidadOrganizacionalOtrasEntidades: "CODIGO_UNIDAD_ORGANIZACIONAL",
  codigoServicioOtrasEntidades: "CODIGO_SERVICIO",
  nombreEntidadOtrasEntidades: "NOMBRE_ENTIDAD",
  idPaisEntidadOtrasEntidades: "ID_PAIS_ENTIDAD",
  idSectorEntidadOtrasEntidades: "ID_SECTOR_ENTIDAD",
};
const allServExtOtrasEntidadesFieldKeys = Object.keys(SNIES_SERV_EXT_OTRAS_ENTIDADES_HEADERS) as (keyof Omit<ServExtOtrasEntidadesSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_POBL_CONDICION
const servExtPoblCondicionSniesSchema = z.object({
  anoPoblCondicion: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestrePoblCondicion: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalPoblCondicion: z.string().optional().nullable(),
  codigoServicioPoblCondicion: z.string().min(1, "Código de servicio requerido"),
  idPoblacionPorCondicion: z.string().min(1, "ID Población por Condición requerido"),
  cantidadPoblCondicion: z.coerce.number().int().min(0, "Cantidad debe ser >= 0"),
});
type ServExtPoblCondicionSnies = z.infer<typeof servExtPoblCondicionSniesSchema> & { id: string };

const SNIES_SERV_EXT_POBL_CONDICION_HEADERS: Record<keyof Omit<ServExtPoblCondicionSnies, 'id'>, string> = {
    anoPoblCondicion: "ANO_INF",
    semestrePoblCondicion: "SEMESTRE_INF",
    codigoUnidadOrganizacionalPoblCondicion: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoServicioPoblCondicion: "CODIGO_SERVICIO",
    idPoblacionPorCondicion: "ID_POBLACION_POR_CONDICION",
    cantidadPoblCondicion: "CANTIDAD",
};
const allServExtPoblCondicionFieldKeys = Object.keys(SNIES_SERV_EXT_POBL_CONDICION_HEADERS) as (keyof Omit<ServExtPoblCondicionSnies, 'id'>)[];

// Esquema Zod para SERV_EXT_POBL_GRUPO
const servExtPoblGrupoSniesSchema = z.object({
  anoPoblGrupo: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestrePoblGrupo: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoUnidadOrganizacionalPoblGrupo: z.string().optional().nullable(),
  codigoServicioPoblGrupo: z.string().min(1, "Código de servicio requerido"),
  idPoblacionPorGrupo: z.string().min(1, "ID Población por Grupo requerido"),
  cantidadPoblGrupo: z.coerce.number().int().min(0, "Cantidad debe ser >= 0"),
});
type ServExtPoblGrupoSnies = z.infer<typeof servExtPoblGrupoSniesSchema> & { id: string };

const SNIES_SERV_EXT_POBL_GRUPO_HEADERS: Record<keyof Omit<ServExtPoblGrupoSnies, 'id'>, string> = {
    anoPoblGrupo: "ANO_INF",
    semestrePoblGrupo: "SEMESTRE_INF",
    codigoUnidadOrganizacionalPoblGrupo: "CODIGO_UNIDAD_ORGANIZACIONAL",
    codigoServicioPoblGrupo: "CODIGO_SERVICIO",
    idPoblacionPorGrupo: "ID_POBLACION_POR_GRUPO",
    cantidadPoblGrupo: "CANTIDAD",
};
const allServExtPoblGrupoFieldKeys = Object.keys(SNIES_SERV_EXT_POBL_GRUPO_HEADERS) as (keyof Omit<ServExtPoblGrupoSnies, 'id'>)[];


const SniesServiciosExtensionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<ServicioExtensionSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [registrosAreaTrabajo, setRegistrosAreaTrabajo] = useState<ServExtAreaTrabajoSnies[]>([]);
  const [isGeneratingAreaTrabajo, setIsGeneratingAreaTrabajo] = useState(false);

  const [registrosCicloVital, setRegistrosCicloVital] = useState<ServExtCicloVitalSnies[]>([]);
  const [isGeneratingCicloVital, setIsGeneratingCicloVital] = useState(false);
  
  const [registrosEntidadNacional, setRegistrosEntidadNacional] = useState<ServExtEntidadNacionalSnies[]>([]);
  const [isGeneratingEntidadNacional, setIsGeneratingEntidadNacional] = useState(false);

  const [registrosFuenteInternacional, setRegistrosFuenteInternacional] = useState<ServExtFuenteInternacionalSnies[]>([]);
  const [isGeneratingFuenteInternacional, setIsGeneratingFuenteInternacional] = useState(false);

  const [registrosFuenteNacional, setRegistrosFuenteNacional] = useState<ServExtFuenteNacionalSnies[]>([]);
  const [isGeneratingFuenteNacional, setIsGeneratingFuenteNacional] = useState(false);
  
  const [registrosOtrasEntidades, setRegistrosOtrasEntidades] = useState<ServExtOtrasEntidadesSnies[]>([]);
  const [isGeneratingOtrasEntidades, setIsGeneratingOtrasEntidades] = useState(false);

  const [registrosPoblCondicion, setRegistrosPoblCondicion] = useState<ServExtPoblCondicionSnies[]>([]);
  const [isGeneratingPoblCondicion, setIsGeneratingPoblCondicion] = useState(false);
  
  const [registrosPoblGrupo, setRegistrosPoblGrupo] = useState<ServExtPoblGrupoSnies[]>([]);
  const [isGeneratingPoblGrupo, setIsGeneratingPoblGrupo] = useState(false);

  const form = useForm<z.infer<typeof servicioExtensionSniesSchema>>({
    resolver: zodResolver(servicioExtensionSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      codigoUnidadOrganizacional: null,
      codigoServicio: "",
      nombreServicio: "",
      descripcionServicio: null,
      valorServicio: null,
      idAreaExtension: null,
      fechaInicio: null,
      fechaFinal: null,
      nombreContacto: null,
      apellidoContacto: null,
      telefonoContacto: null,
      emailContacto: null,
      tieneCosto: false,
      criterioElegibilidad: null,
    },
  });

  const areaTrabajoForm = useForm<z.infer<typeof servExtAreaTrabajoSniesSchema>>({
    resolver: zodResolver(servExtAreaTrabajoSniesSchema),
    defaultValues: {
      anoArea: new Date().getFullYear(),
      semestreArea: 1,
      codigoUnidadOrganizacionalArea: null,
      codigoServicioArea: "",
      idAreaTrabajo: "",
    },
  });

  const cicloVitalForm = useForm<z.infer<typeof servExtCicloVitalSniesSchema>>({
    resolver: zodResolver(servExtCicloVitalSniesSchema),
    defaultValues: {
      anoCicloVital: new Date().getFullYear(),
      semestreCicloVital: 1,
      codigoUnidadOrganizacionalCicloVital: null,
      codigoServicioCicloVital: "",
      idCicloVital: "",
    },
  });
  
  const entidadNacionalForm = useForm<z.infer<typeof servExtEntidadNacionalSniesSchema>>({
    resolver: zodResolver(servExtEntidadNacionalSniesSchema),
    defaultValues: {
      anoEntidadNacional: new Date().getFullYear(),
      semestreEntidadNacional: 1,
      codigoUnidadOrganizacionalEntidadNacional: null,
      codigoServicioEntidadNacional: "",
      idEntidadNacional: "",
    },
  });

  const fuenteInternacionalForm = useForm<z.infer<typeof servExtFuenteInternacionalSniesSchema>>({
    resolver: zodResolver(servExtFuenteInternacionalSniesSchema),
    defaultValues: {
      anoFuenteInt: new Date().getFullYear(),
      semestreFuenteInt: 1,
      codigoUnidadOrganizacionalFuenteInt: null,
      codigoServicioFuenteInt: "",
      nombreInstitucionFuenteInt: "",
      idPaisFinanciadorFuenteInt: "",
      idFuenteInternacional: "",
      valorFinanciacionInternacional: null,
    },
  });

  const fuenteNacionalForm = useForm<z.infer<typeof servExtFuenteNacionalSniesSchema>>({
    resolver: zodResolver(servExtFuenteNacionalSniesSchema),
    defaultValues: {
      anoFuenteNac: new Date().getFullYear(),
      semestreFuenteNac: 1,
      codigoUnidadOrganizacionalFuenteNac: null,
      codigoServicioFuenteNac: "",
      idFuenteNacional: "",
      valorFinanciacionNacional: null,
    },
  });

  const otrasEntidadesForm = useForm<z.infer<typeof servExtOtrasEntidadesSniesSchema>>({
    resolver: zodResolver(servExtOtrasEntidadesSniesSchema),
    defaultValues: {
      anoOtrasEntidades: new Date().getFullYear(),
      semestreOtrasEntidades: 1,
      codigoUnidadOrganizacionalOtrasEntidades: null,
      codigoServicioOtrasEntidades: "",
      nombreEntidadOtrasEntidades: "",
      idPaisEntidadOtrasEntidades: "",
      idSectorEntidadOtrasEntidades: "",
    },
  });

  const poblCondicionForm = useForm<z.infer<typeof servExtPoblCondicionSniesSchema>>({
    resolver: zodResolver(servExtPoblCondicionSniesSchema),
    defaultValues: {
      anoPoblCondicion: new Date().getFullYear(),
      semestrePoblCondicion: 1,
      codigoUnidadOrganizacionalPoblCondicion: null,
      codigoServicioPoblCondicion: "",
      idPoblacionPorCondicion: "",
      cantidadPoblCondicion: 0,
    },
  });
  
  const poblGrupoForm = useForm<z.infer<typeof servExtPoblGrupoSniesSchema>>({
    resolver: zodResolver(servExtPoblGrupoSniesSchema),
    defaultValues: {
      anoPoblGrupo: new Date().getFullYear(),
      semestrePoblGrupo: 1,
      codigoUnidadOrganizacionalPoblGrupo: null,
      codigoServicioPoblGrupo: "",
      idPoblacionPorGrupo: "",
      cantidadPoblGrupo: 0,
    },
  });


  function onSubmit(values: z.infer<typeof servicioExtensionSniesSchema>) {
    const newRegistro: ServicioExtensionSnies = { id: `serv-ext-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    const currentYear = form.getValues("ano");
    const currentSemestre = form.getValues("semestre");
    const currentUnidad = form.getValues("codigoUnidadOrganizacional");

    form.reset({
        ano: currentYear,
        semestre: currentSemestre,
        codigoUnidadOrganizacional: currentUnidad,
        codigoServicio: "",
        nombreServicio: "",
        descripcionServicio: null,
        valorServicio: null,
        idAreaExtension: null,
        fechaInicio: null,
        fechaFinal: null,
        nombreContacto: null,
        apellidoContacto: null,
        telefonoContacto: null,
        emailContacto: null,
        tieneCosto: false,
        criterioElegibilidad: null,
    });
    
    const commonValuesForSubForms = {
        ano: currentYear,
        semestre: currentSemestre,
        codigoUnidadOrganizacional: currentUnidad,
        codigoServicio: newRegistro.codigoServicio,
    };

    areaTrabajoForm.reset({ ...areaTrabajoForm.getValues(), ...commonValuesForSubForms, codigoServicioArea: newRegistro.codigoServicio, idAreaTrabajo: "" });
    cicloVitalForm.reset({ ...cicloVitalForm.getValues(), ...commonValuesForSubForms, codigoServicioCicloVital: newRegistro.codigoServicio, idCicloVital: "" });
    entidadNacionalForm.reset({ ...entidadNacionalForm.getValues(), ...commonValuesForSubForms, codigoServicioEntidadNacional: newRegistro.codigoServicio, idEntidadNacional: "" });
    fuenteInternacionalForm.reset({ ...fuenteInternacionalForm.getValues(), ...commonValuesForSubForms, codigoServicioFuenteInt: newRegistro.codigoServicio, nombreInstitucionFuenteInt: "", idPaisFinanciadorFuenteInt: "", idFuenteInternacional: "", valorFinanciacionInternacional: null });
    fuenteNacionalForm.reset({ ...fuenteNacionalForm.getValues(), ...commonValuesForSubForms, codigoServicioFuenteNac: newRegistro.codigoServicio, idFuenteNacional: "", valorFinanciacionNacional: null });
    otrasEntidadesForm.reset({ ...otrasEntidadesForm.getValues(), ...commonValuesForSubForms, codigoServicioOtrasEntidades: newRegistro.codigoServicio, nombreEntidadOtrasEntidades: "", idPaisEntidadOtrasEntidades: "", idSectorEntidadOtrasEntidades: "" });
    poblCondicionForm.reset({ ...poblCondicionForm.getValues(), ...commonValuesForSubForms, codigoServicioPoblCondicion: newRegistro.codigoServicio, idPoblacionPorCondicion: "", cantidadPoblCondicion: 0});
    poblGrupoForm.reset({ ...poblGrupoForm.getValues(), ...commonValuesForSubForms, codigoServicioPoblGrupo: newRegistro.codigoServicio, idPoblacionPorGrupo: "", cantidadPoblGrupo: 0 });
  }

  function onAreaTrabajoSubmit(values: z.infer<typeof servExtAreaTrabajoSniesSchema>) {
    const newRegistro: ServExtAreaTrabajoSnies = { id: `servarea-${Date.now()}`, ...values };
    setRegistrosAreaTrabajo((prev) => [...prev, newRegistro]);
    areaTrabajoForm.reset({
        ...areaTrabajoForm.getValues(),
        codigoServicioArea: values.codigoServicioArea,
        idAreaTrabajo: "",
    });
  }

  function onCicloVitalSubmit(values: z.infer<typeof servExtCicloVitalSniesSchema>) {
    const newRegistro: ServExtCicloVitalSnies = { id: `servcv-${Date.now()}`, ...values };
    setRegistrosCicloVital((prev) => [...prev, newRegistro]);
    cicloVitalForm.reset({
        ...cicloVitalForm.getValues(),
        codigoServicioCicloVital: values.codigoServicioCicloVital,
        idCicloVital: "",
    });
  }
  
  function onEntidadNacionalSubmit(values: z.infer<typeof servExtEntidadNacionalSniesSchema>) {
    const newRegistro: ServExtEntidadNacionalSnies = { id: `serventnac-${Date.now()}`, ...values };
    setRegistrosEntidadNacional((prev) => [...prev, newRegistro]);
    entidadNacionalForm.reset({
        ...entidadNacionalForm.getValues(),
        codigoServicioEntidadNacional: values.codigoServicioEntidadNacional,
        idEntidadNacional: "",
    });
  }

  function onFuenteInternacionalSubmit(values: z.infer<typeof servExtFuenteInternacionalSniesSchema>) {
    const newRegistro: ServExtFuenteInternacionalSnies = { id: `servfint-${Date.now()}`, ...values };
    setRegistrosFuenteInternacional((prev) => [...prev, newRegistro]);
    fuenteInternacionalForm.reset({
        ...fuenteInternacionalForm.getValues(),
        codigoServicioFuenteInt: values.codigoServicioFuenteInt,
        nombreInstitucionFuenteInt: "",
        idPaisFinanciadorFuenteInt: "",
        idFuenteInternacional: "",
        valorFinanciacionInternacional: null,
    });
  }

  function onFuenteNacionalSubmit(values: z.infer<typeof servExtFuenteNacionalSniesSchema>) {
    const newRegistro: ServExtFuenteNacionalSnies = { id: `servfnac-${Date.now()}`, ...values };
    setRegistrosFuenteNacional((prev) => [...prev, newRegistro]);
    fuenteNacionalForm.reset({
        ...fuenteNacionalForm.getValues(),
        codigoServicioFuenteNac: values.codigoServicioFuenteNac,
        idFuenteNacional: "",
        valorFinanciacionNacional: null,
    });
  }

  function onOtrasEntidadesSubmit(values: z.infer<typeof servExtOtrasEntidadesSniesSchema>) {
    const newRegistro: ServExtOtrasEntidadesSnies = { id: `servotrasent-${Date.now()}`, ...values };
    setRegistrosOtrasEntidades((prev) => [...prev, newRegistro]);
    otrasEntidadesForm.reset({
        ...otrasEntidadesForm.getValues(),
        codigoServicioOtrasEntidades: values.codigoServicioOtrasEntidades,
        nombreEntidadOtrasEntidades: "",
        idPaisEntidadOtrasEntidades: "",
        idSectorEntidadOtrasEntidades: "",
    });
  }

  function onPoblCondicionSubmit(values: z.infer<typeof servExtPoblCondicionSniesSchema>) {
    const newRegistro: ServExtPoblCondicionSnies = { id: `servpoblcond-${Date.now()}`, ...values };
    setRegistrosPoblCondicion((prev) => [...prev, newRegistro]);
    poblCondicionForm.reset({
        ...poblCondicionForm.getValues(),
        codigoServicioPoblCondicion: values.codigoServicioPoblCondicion,
        idPoblacionPorCondicion: "",
        cantidadPoblCondicion: 0,
    });
  }
  
  function onPoblGrupoSubmit(values: z.infer<typeof servExtPoblGrupoSniesSchema>) {
    const newRegistro: ServExtPoblGrupoSnies = { id: `servpoblgrupo-${Date.now()}`, ...values };
    setRegistrosPoblGrupo((prev) => [...prev, newRegistro]);
    poblGrupoForm.reset({
        ...poblGrupoForm.getValues(),
        codigoServicioPoblGrupo: values.codigoServicioPoblGrupo,
        idPoblacionPorGrupo: "",
        cantidadPoblGrupo: 0,
    });
  }

  const removeRegistro = (id: string) => setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroAreaTrabajo = (id: string) => setRegistrosAreaTrabajo((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroCicloVital = (id: string) => setRegistrosCicloVital((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroEntidadNacional = (id: string) => setRegistrosEntidadNacional((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroFuenteInternacional = (id: string) => setRegistrosFuenteInternacional((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroFuenteNacional = (id: string) => setRegistrosFuenteNacional((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroOtrasEntidades = (id: string) => setRegistrosOtrasEntidades((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroPoblCondicion = (id: string) => setRegistrosPoblCondicion((prev) => prev.filter((reg) => reg.id !== id));
  const removeRegistroPoblGrupo = (id: string) => setRegistrosPoblGrupo((prev) => prev.filter((reg) => reg.id !== id));
  
  const formatDateForSnies = (date: Date | null | undefined) => date ? format(date, "dd/MM/yyyy") : "";

  const handleGenerateCsv = (
    data: any[], 
    fieldMap: Record<string, string>, 
    orderedKeys: string[], 
    filename: string, 
    setIsGeneratingState: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    setIsGeneratingState(true);
    const headers = orderedKeys.map(key => fieldMap[key]);
    const dataToExport = data.map((reg) => {
      const exportedRow: any = {};
      orderedKeys.forEach(key => {
        const value = reg[key];
        if (key === 'fechaInicio' || key === 'fechaFinal' || key === 'fechaActoAdminCrea') { 
          exportedRow[fieldMap[key]] = formatDateForSnies(value as Date | null);
        } else if (key === 'tieneCosto') {
          exportedRow[fieldMap[key]] = value ? "S" : "N";
        } else if (value === null || value === undefined) {
            exportedRow[fieldMap[key]] = "";
        } else {
            exportedRow[fieldMap[key]] = String(value);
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
    setIsGeneratingState(false);
  };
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
        <Link href="/soporte-externo/snies/extension" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Extensión SNIES
          </Button>
        </Link>
      </div>
      
      {/* Card para SERVICIOS_EXTENSION */}
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERVICIOS_EXTENSION</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Servicios de Extensión para el SNIES.
            Los campos marcados con * son obligatorios.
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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={form.control} name="ano" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="semestre" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="codigoUnidadOrganizacional" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="codigoServicio" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={form.control} name="nombreServicio" render={({ field }) => (<FormItem><FormLabel>Nombre Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="descripcionServicio" render={({ field }) => (<FormItem><FormLabel>Descripción Servicio</FormLabel><FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* @ts-expect-error pre-existing */}
                <FormField control={form.control} name="valorServicio" render={({ field }) => (<FormItem><FormLabel>Valor Servicio</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="idAreaExtension" render={({ field }) => (<FormItem><FormLabel>ID Área Extensión</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="fechaInicio" render={({ field }) => (
                    <FormItem className="flex flex-col"><FormLabel>Fecha Inicio</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="fechaFinal" render={({ field }) => (
                     <FormItem className="flex flex-col"><FormLabel>Fecha Final</FormLabel>
                        <Popover><PopoverTrigger asChild><FormControl>
                        <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                           <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                        </Button></FormControl></PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} initialFocus locale={es} /></PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                )} />
              </div>
               <h4 className="text-md font-semibold border-t pt-4 mt-4">Información de Contacto (Opcional)</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FormField control={form.control} name="nombreContacto" render={({ field }) => (<FormItem><FormLabel>Nombre Contacto</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="apellidoContacto" render={({ field }) => (<FormItem><FormLabel>Apellido Contacto</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="telefonoContacto" render={({ field }) => (<FormItem><FormLabel>Teléfono Contacto</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="emailContacto" render={({ field }) => (<FormItem><FormLabel>Email Contacto</FormLabel><FormControl><Input type="email" {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="tieneCosto"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Tiene Costo?</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="criterioElegibilidad" render={({ field }) => (<FormItem><FormLabel>Criterio de Elegibilidad</FormLabel><FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
               </div>

              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Servicio a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Servicios de Extensión a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServicioExtensionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERVICIOS_EXTENSION_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServicioExtensionFieldKeys.map(key => (
                      <TableCell key={`cell-serv-ext-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaInicio' || key === 'fechaFinal') ? formatDateForSnies(reg[key] as Date | null) : (key === 'tieneCosto') ? (reg[key] ? "S" : "N") : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allServicioExtensionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay servicios añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registros, SNIES_SERVICIOS_EXTENSION_HEADERS, allServicioExtensionFieldKeys, "SERVICIOS_EXTENSION.csv", setIsGenerating)} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Servicios Ext.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para SERV_EXT_AREA_TRABAJO */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_AREA_TRABAJO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Áreas de Trabajo por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...areaTrabajoForm}>
            <form onSubmit={areaTrabajoForm.handleSubmit(onAreaTrabajoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={areaTrabajoForm.control} name="anoArea" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={areaTrabajoForm.control} name="semestreArea" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={areaTrabajoForm.control} name="codigoUnidadOrganizacionalArea" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={areaTrabajoForm.control} name="codigoServicioArea" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={areaTrabajoForm.control} name="idAreaTrabajo" render={({ field }) => (<FormItem><FormLabel>ID Área de Trabajo*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Área de Trabajo al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Áreas de Trabajo por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtAreaTrabajoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_AREA_TRABAJO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosAreaTrabajo.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtAreaTrabajoFieldKeys.map(key => (
                      <TableCell key={`cell-area-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroAreaTrabajo(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosAreaTrabajo.length === 0 && (<TableRow><TableCell colSpan={allServExtAreaTrabajoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay áreas de trabajo añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosAreaTrabajo, SNIES_SERV_EXT_AREA_TRABAJO_HEADERS, allServExtAreaTrabajoFieldKeys, "SERV_EXT_AREA_TRABAJO.csv", setIsGeneratingAreaTrabajo)} disabled={isGeneratingAreaTrabajo || registrosAreaTrabajo.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingAreaTrabajo ? "Generando..." : "Generar CSV (Áreas Trabajo Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para SERV_EXT_CICLO_VITAL */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_CICLO_VITAL</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Ciclo Vital por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...cicloVitalForm}>
            <form onSubmit={cicloVitalForm.handleSubmit(onCicloVitalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={cicloVitalForm.control} name="anoCicloVital" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={cicloVitalForm.control} name="semestreCicloVital" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={cicloVitalForm.control} name="codigoUnidadOrganizacionalCicloVital" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={cicloVitalForm.control} name="codigoServicioCicloVital" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={cicloVitalForm.control} name="idCicloVital" render={({ field }) => (<FormItem><FormLabel>ID Ciclo Vital*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Ciclo Vital al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Ciclos Vitales por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtCicloVitalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_CICLO_VITAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosCicloVital.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtCicloVitalFieldKeys.map(key => (
                      <TableCell key={`cell-ciclov-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroCicloVital(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosCicloVital.length === 0 && (<TableRow><TableCell colSpan={allServExtCicloVitalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay ciclos vitales añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosCicloVital, SNIES_SERV_EXT_CICLO_VITAL_HEADERS, allServExtCicloVitalFieldKeys, "SERV_EXT_CICLO_VITAL.csv", setIsGeneratingCicloVital)} disabled={isGeneratingCicloVital || registrosCicloVital.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingCicloVital ? "Generando..." : "Generar CSV (Ciclo Vital Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
      
      {/* Card para SERV_EXT_ENTIDAD_NACIONAL */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_ENTIDAD_NACIONAL</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Entidad Nacional por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...entidadNacionalForm}>
            <form onSubmit={entidadNacionalForm.handleSubmit(onEntidadNacionalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={entidadNacionalForm.control} name="anoEntidadNacional" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={entidadNacionalForm.control} name="semestreEntidadNacional" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={entidadNacionalForm.control} name="codigoUnidadOrganizacionalEntidadNacional" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={entidadNacionalForm.control} name="codigoServicioEntidadNacional" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={entidadNacionalForm.control} name="idEntidadNacional" render={({ field }) => (<FormItem><FormLabel>ID Entidad Nacional*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Entidad Nacional al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Entidades Nacionales por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtEntidadNacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_ENTIDAD_NACIONAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosEntidadNacional.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtEntidadNacionalFieldKeys.map(key => (
                      <TableCell key={`cell-entnac-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroEntidadNacional(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosEntidadNacional.length === 0 && (<TableRow><TableCell colSpan={allServExtEntidadNacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay entidades nacionales añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosEntidadNacional, SNIES_SERV_EXT_ENTIDAD_NACIONAL_HEADERS, allServExtEntidadNacionalFieldKeys, "SERV_EXT_ENTIDAD_NACIONAL.csv", setIsGeneratingEntidadNacional)} disabled={isGeneratingEntidadNacional || registrosEntidadNacional.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingEntidadNacional ? "Generando..." : "Generar CSV (Entidad Nacional Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para SERV_EXT_FUENTE_INTERNACIONAL */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_FUENTE_INTERNACIONAL</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Fuentes Internacionales por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...fuenteInternacionalForm}>
            <form onSubmit={fuenteInternacionalForm.handleSubmit(onFuenteInternacionalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={fuenteInternacionalForm.control} name="anoFuenteInt" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={fuenteInternacionalForm.control} name="semestreFuenteInt" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={fuenteInternacionalForm.control} name="codigoUnidadOrganizacionalFuenteInt" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={fuenteInternacionalForm.control} name="codigoServicioFuenteInt" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={fuenteInternacionalForm.control} name="nombreInstitucionFuenteInt" render={({ field }) => (<FormItem><FormLabel>Nombre Institución Fuente Int.*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={fuenteInternacionalForm.control} name="idPaisFinanciadorFuenteInt" render={({ field }) => (<FormItem><FormLabel>ID País Financiador*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={fuenteInternacionalForm.control} name="idFuenteInternacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Internacional*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={fuenteInternacionalForm.control} name="valorFinanciacionInternacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Int.</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fuente Internacional al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Fuentes Internacionales por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtFuenteInternacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_FUENTE_INTERNACIONAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosFuenteInternacional.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtFuenteInternacionalFieldKeys.map(key => (
                      <TableCell key={`cell-fint-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroFuenteInternacional(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosFuenteInternacional.length === 0 && (<TableRow><TableCell colSpan={allServExtFuenteInternacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay fuentes internacionales añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosFuenteInternacional, SNIES_SERV_EXT_FUENTE_INTERNACIONAL_HEADERS, allServExtFuenteInternacionalFieldKeys, "SERV_EXT_FUENTE_INTERNACIONAL.csv", setIsGeneratingFuenteInternacional)} disabled={isGeneratingFuenteInternacional || registrosFuenteInternacional.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingFuenteInternacional ? "Generando..." : "Generar CSV (Fuente Int. Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
      
      {/* Card para SERV_EXT_FUENTE_NACIONAL */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_FUENTE_NACIONAL</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Fuentes Nacionales por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...fuenteNacionalForm}>
            <form onSubmit={fuenteNacionalForm.handleSubmit(onFuenteNacionalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={fuenteNacionalForm.control} name="anoFuenteNac" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={fuenteNacionalForm.control} name="semestreFuenteNac" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={fuenteNacionalForm.control} name="codigoUnidadOrganizacionalFuenteNac" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={fuenteNacionalForm.control} name="codigoServicioFuenteNac" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={fuenteNacionalForm.control} name="idFuenteNacional" render={({ field }) => (<FormItem><FormLabel>ID Fuente Nacional*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                {/* @ts-expect-error pre-existing */}
                <FormField control={fuenteNacionalForm.control} name="valorFinanciacionNacional" render={({ field }) => (<FormItem><FormLabel>Valor Financiación Nacional</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fuente Nacional al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Fuentes Nacionales por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtFuenteNacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_FUENTE_NACIONAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosFuenteNacional.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtFuenteNacionalFieldKeys.map(key => (
                      <TableCell key={`cell-fnac-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroFuenteNacional(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosFuenteNacional.length === 0 && (<TableRow><TableCell colSpan={allServExtFuenteNacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay fuentes nacionales añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosFuenteNacional, SNIES_SERV_EXT_FUENTE_NACIONAL_HEADERS, allServExtFuenteNacionalFieldKeys, "SERV_EXT_FUENTE_NACIONAL.csv", setIsGeneratingFuenteNacional)} disabled={isGeneratingFuenteNacional || registrosFuenteNacional.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingFuenteNacional ? "Generando..." : "Generar CSV (Fuente Nac. Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

       {/* Card para SERV_EXT_OTRAS_ENTIDADES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_OTRAS_ENTIDADES</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Otras Entidades por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...otrasEntidadesForm}>
            <form onSubmit={otrasEntidadesForm.handleSubmit(onOtrasEntidadesSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField control={otrasEntidadesForm.control} name="anoOtrasEntidades" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={otrasEntidadesForm.control} name="semestreOtrasEntidades" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={otrasEntidadesForm.control} name="codigoUnidadOrganizacionalOtrasEntidades" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={otrasEntidadesForm.control} name="codigoServicioOtrasEntidades" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={otrasEntidadesForm.control} name="nombreEntidadOtrasEntidades" render={({ field }) => (<FormItem><FormLabel>Nombre Entidad*</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={otrasEntidadesForm.control} name="idPaisEntidadOtrasEntidades" render={({ field }) => (<FormItem><FormLabel>ID País Entidad*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={otrasEntidadesForm.control} name="idSectorEntidadOtrasEntidades" render={({ field }) => (<FormItem><FormLabel>ID Sector Entidad*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Otra Entidad al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Otras Entidades por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtOtrasEntidadesFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_OTRAS_ENTIDADES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosOtrasEntidades.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtOtrasEntidadesFieldKeys.map(key => (
                      <TableCell key={`cell-otrasent-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroOtrasEntidades(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosOtrasEntidades.length === 0 && (<TableRow><TableCell colSpan={allServExtOtrasEntidadesFieldKeys.length + 1} className="text-center text-muted-foreground">No hay otras entidades añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosOtrasEntidades, SNIES_SERV_EXT_OTRAS_ENTIDADES_HEADERS, allServExtOtrasEntidadesFieldKeys, "SERV_EXT_OTRAS_ENTIDADES.csv", setIsGeneratingOtrasEntidades)} disabled={isGeneratingOtrasEntidades || registrosOtrasEntidades.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingOtrasEntidades ? "Generando..." : "Generar CSV (Otras Entidades Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
      
      {/* Card para SERV_EXT_POBL_CONDICION */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_POBL_CONDICION</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Población por Condición por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...poblCondicionForm}>
            <form onSubmit={poblCondicionForm.handleSubmit(onPoblCondicionSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={poblCondicionForm.control} name="anoPoblCondicion" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={poblCondicionForm.control} name="semestrePoblCondicion" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={poblCondicionForm.control} name="codigoUnidadOrganizacionalPoblCondicion" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={poblCondicionForm.control} name="codigoServicioPoblCondicion" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={poblCondicionForm.control} name="idPoblacionPorCondicion" render={({ field }) => (<FormItem><FormLabel>ID Población por Condición*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={poblCondicionForm.control} name="cantidadPoblCondicion" render={({ field }) => (<FormItem><FormLabel>Cantidad*</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Población por Condición al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Población por Condición por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtPoblCondicionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_POBL_CONDICION_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosPoblCondicion.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtPoblCondicionFieldKeys.map(key => (
                      <TableCell key={`cell-poblcond-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroPoblCondicion(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosPoblCondicion.length === 0 && (<TableRow><TableCell colSpan={allServExtPoblCondicionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros de población por condición añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosPoblCondicion, SNIES_SERV_EXT_POBL_CONDICION_HEADERS, allServExtPoblCondicionFieldKeys, "SERV_EXT_POBL_CONDICION.csv", setIsGeneratingPoblCondicion)} disabled={isGeneratingPoblCondicion || registrosPoblCondicion.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingPoblCondicion ? "Generando..." : "Generar CSV (Pobl. Condición Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para SERV_EXT_POBL_GRUPO */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: SERV_EXT_POBL_GRUPO</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Población por Grupo por Servicio de Extensión.
            El "Código Servicio" debe coincidir con un servicio registrado arriba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...poblGrupoForm}>
            <form onSubmit={poblGrupoForm.handleSubmit(onPoblGrupoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField control={poblGrupoForm.control} name="anoPoblGrupo" render={({ field }) => (<FormItem><FormLabel>Año*</FormLabel><FormControl><Input type="number" placeholder="AAAA" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={poblGrupoForm.control} name="semestrePoblGrupo" render={({ field }) => (<FormItem><FormLabel>Semestre*</FormLabel><FormControl><Input type="number" placeholder="1 o 2" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={poblGrupoForm.control} name="codigoUnidadOrganizacionalPoblGrupo" render={({ field }) => (<FormItem><FormLabel>Código Unidad Organizacional</FormLabel><FormControl><Input {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={poblGrupoForm.control} name="codigoServicioPoblGrupo" render={({ field }) => (<FormItem><FormLabel>Código Servicio*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Debe coincidir con un servicio.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={poblGrupoForm.control} name="idPoblacionPorGrupo" render={({ field }) => (<FormItem><FormLabel>ID Población por Grupo*</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Consultar tabla SNIES.</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={poblGrupoForm.control} name="cantidadPoblGrupo" render={({ field }) => (<FormItem><FormLabel>Cantidad*</FormLabel><FormControl><Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Población por Grupo al Servicio
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Población por Grupo por Servicio a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allServExtPoblGrupoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_SERV_EXT_POBL_GRUPO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosPoblGrupo.map((reg) => (
                  <TableRow key={reg.id}>
                    {allServExtPoblGrupoFieldKeys.map(key => (
                      <TableCell key={`cell-poblgrupo-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroPoblGrupo(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosPoblGrupo.length === 0 && (<TableRow><TableCell colSpan={allServExtPoblGrupoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay registros de población por grupo añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosPoblGrupo, SNIES_SERV_EXT_POBL_GRUPO_HEADERS, allServExtPoblGrupoFieldKeys, "SERV_EXT_POBL_GRUPO.csv", setIsGeneratingPoblGrupo)} disabled={isGeneratingPoblGrupo || registrosPoblGrupo.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingPoblGrupo ? "Generando..." : "Generar CSV (Pobl. Grupo Serv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};

export default SniesServiciosExtensionPage;

    