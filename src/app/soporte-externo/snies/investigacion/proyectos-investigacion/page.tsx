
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
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import Papa from "papaparse";

// Esquema para PROYECTOS_INVESTIGACION
const proyectoInvestigacionSniesSchema = z.object({
  ano: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestre: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoProyecto: z.string().min(1, "CODIGO_PROYECTO es requerido."),
  nombreProyecto: z.string().min(1, "NOMBRE_PROYECTO es requerido."),
  duracionProyecto: z.coerce.number().int().min(0, "Duración debe ser >= 0").optional().nullable(),
  objetivoProyecto: z.string().optional().nullable(),
  resumenProyecto: z.string().optional().nullable(),
  resultadoEsperadoProyecto: z.string().optional().nullable(),
  fechaInicio: z.date({ required_error: "FECHA_INICIO es requerida." }),
  idTipoProyInvestigacion: z.string().min(1, "ID_TIPO_PROY_INVESTIGACION es requerido."),
  idObjSocioEconomico: z.string().min(1, "ID_OBJ_SOCIO_ECONOMICO es requerido."),
});
type ProyectoInvestigacionSnies = z.infer<typeof proyectoInvestigacionSniesSchema> & { id: string };

const SNIES_PROYECTOS_INVESTIGACION_HEADERS: Record<keyof Omit<ProyectoInvestigacionSnies, 'id'>, string> = {
    ano: "AÑO",
    semestre: "SEMESTRE",
    codigoProyecto: "CODIGO_PROYECTO",
    nombreProyecto: "NOMBRE_PROYECTO",
    duracionProyecto: "DURACION_PROYECTO",
    objetivoProyecto: "OBJETIVO_PROYECTO",
    resumenProyecto: "RESUMEN_PROYECTO",
    resultadoEsperadoProyecto: "RESULTADO_ESPERADO_PROYECTO",
    fechaInicio: "FECHA_INICIO",
    idTipoProyInvestigacion: "ID_TIPO_PROY_INVESTIGACION",
    idObjSocioEconomico: "ID_OBJ_SOCIO_ECONOMICO",
};
const allProyectoInvestigacionFieldKeys = Object.keys(SNIES_PROYECTOS_INVESTIGACION_HEADERS) as (keyof Omit<ProyectoInvestigacionSnies, 'id'>)[];

// Esquema para PROY_INVEST_CENTRO
const proyInvestCentroSniesSchema = z.object({
  anoProyCentro: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreProyCentro: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoProyectoProyCentro: z.string().min(1, "Código de proyecto es requerido."),
  codigoCentroProyCentro: z.string().min(1, "Código de centro es requerido."),
});
type ProyInvestCentroSnies = z.infer<typeof proyInvestCentroSniesSchema> & { id: string };

const SNIES_PROY_INVEST_CENTRO_HEADERS: Record<keyof Omit<ProyInvestCentroSnies, 'id'>, string> = {
    anoProyCentro: "ANO_INF", 
    semestreProyCentro: "SEMESTRE_INF",
    codigoProyectoProyCentro: "CODIGO_PROYECTO",
    codigoCentroProyCentro: "CODIGO_CENTRO",
};
const allProyInvestCentroFieldKeys = Object.keys(SNIES_PROY_INVEST_CENTRO_HEADERS) as (keyof Omit<ProyInvestCentroSnies, 'id'>)[];

// Esquema para PROY_INVEST_GRUPO
const proyInvestGrupoSniesSchema = z.object({
  anoProyGrupo: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreProyGrupo: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoProyectoProyGrupo: z.string().min(1, "Código de proyecto es requerido."),
  codigoGrupoProyGrupo: z.string().min(1, "Código de grupo es requerido."),
});
type ProyInvestGrupoSnies = z.infer<typeof proyInvestGrupoSniesSchema> & { id: string };

const SNIES_PROY_INVEST_GRUPO_HEADERS: Record<keyof Omit<ProyInvestGrupoSnies, 'id'>, string> = {
    anoProyGrupo: "AÑO", 
    semestreProyGrupo: "SEMESTRE",
    codigoProyectoProyGrupo: "CODIGO_PROYECTO",
    codigoGrupoProyGrupo: "CODIGO_GRUPO",
};
const allProyInvestGrupoFieldKeys = Object.keys(SNIES_PROY_INVEST_GRUPO_HEADERS) as (keyof Omit<ProyInvestGrupoSnies, 'id'>)[];

// Esquema para PROY_INVEST_RED
const proyInvestRedSniesSchema = z.object({
  anoProyRed: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreProyRed: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoProyectoProyRed: z.string().min(1, "Código de proyecto es requerido."),
  codigoRedProyRed: z.string().min(1, "Código de red es requerido."),
});
type ProyInvestRedSnies = z.infer<typeof proyInvestRedSniesSchema> & { id: string };

const SNIES_PROY_INVEST_RED_HEADERS: Record<keyof Omit<ProyInvestRedSnies, 'id'>, string> = {
    anoProyRed: "AÑO",
    semestreProyRed: "SEMESTRE",
    codigoProyectoProyRed: "CODIGO_PROYECTO",
    codigoRedProyRed: "CODIGO_RED",
};
const allProyInvestRedFieldKeys = Object.keys(SNIES_PROY_INVEST_RED_HEADERS) as (keyof Omit<ProyInvestRedSnies, 'id'>)[];

// Esquema para PROY_INVEST_PRODUCTO
const proyInvestProductoSniesSchema = z.object({
  anoProyProducto: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreProyProducto: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoProyectoProyProducto: z.string().min(1, "Código de proyecto es requerido."),
  codigoProductoProyProducto: z.string().min(1, "Código de producto es requerido."),
});
type ProyInvestProductoSnies = z.infer<typeof proyInvestProductoSniesSchema> & { id: string };

const SNIES_PROY_INVEST_PRODUCTO_HEADERS: Record<keyof Omit<ProyInvestProductoSnies, 'id'>, string> = {
    anoProyProducto: "AÑO",
    semestreProyProducto: "SEMESTRE",
    codigoProyectoProyProducto: "CODIGO_PROYECTO",
    codigoProductoProyProducto: "CODIGO_PRODUCTO",
};
const allProyInvestProductoFieldKeys = Object.keys(SNIES_PROY_INVEST_PRODUCTO_HEADERS) as (keyof Omit<ProyInvestProductoSnies, 'id'>)[];

// Esquema para PROY_INVEST_FTE_NACIONAL
const proyInvestFteNacionalSniesSchema = z.object({
  anoProyFteNac: z.coerce.number().int().min(2000).max(2099).optional(),
  semestreProyFteNac: z.coerce.number().int().min(1).max(2).optional(),
  codigoProyectoProyFteNac: z.string().min(1, "Código de proyecto es requerido."),
  idFuenteNacionalProyFteNac: z.string().min(1, "ID Fuente Nacional es requerido."),
  valorFinanciacionProyFteNac: z.coerce.number().min(0, "Valor debe ser >= 0").optional().nullable(),
});
type ProyInvestFteNacionalSnies = z.infer<typeof proyInvestFteNacionalSniesSchema> & { id: string };

const SNIES_PROY_INVEST_FTE_NACIONAL_HEADERS: Record<keyof Omit<ProyInvestFteNacionalSnies, 'id'>, string> = {
    anoProyFteNac: "AÑO",
    semestreProyFteNac: "SEMESTRE",
    codigoProyectoProyFteNac: "CODIGO_PROYECTO",
    idFuenteNacionalProyFteNac: "ID_FUENTE_NACIONAL_INVESTIG",
    valorFinanciacionProyFteNac: "VALOR_FINANCIACION",
};
const allProyInvestFteNacionalFieldKeys = Object.keys(SNIES_PROY_INVEST_FTE_NACIONAL_HEADERS) as (keyof Omit<ProyInvestFteNacionalSnies, 'id'>)[];

// Esquema para PROY_INVEST_FTE_INTERNACIONAL
const proyInvestFuenteInternacionalSniesSchema = z.object({
  anoFuenteInt: z.coerce.number().int().min(2000).max(2099).optional(),
  semestreFuenteInt: z.coerce.number().int().min(1).max(2).optional(),
  codigoProyectoFuenteInt: z.string().min(1, "Código de proyecto es requerido."),
  nombreInstitucionFuenteInt: z.string().min(1, "Nombre de institución fuente internacional requerido."),
  idPaisFinanciadorFuenteInt: z.string().min(1, "ID País Financiador requerido."),
  idFuenteInternacional: z.string().min(1, "ID Fuente Internacional requerido."),
  valorFinanciacionInternacional: z.coerce.number().min(0, "Valor debe ser >=0").optional().nullable(),
});
type ProyInvestFteInternacionalSnies = z.infer<typeof proyInvestFuenteInternacionalSniesSchema> & { id: string };

const SNIES_PROY_INVEST_FTE_INTERNACIONAL_HEADERS: Record<keyof Omit<ProyInvestFteInternacionalSnies, 'id'>, string> = {
    anoFuenteInt: "ANO_INF", 
    semestreFuenteInt: "SEMESTRE_INF", 
    codigoProyectoFuenteInt: "CODIGO_PROYECTO",
    nombreInstitucionFuenteInt: "NOMBRE_INSTITUCION",
    idPaisFinanciadorFuenteInt: "ID_PAIS_FINANCIADOR",
    idFuenteInternacional: "ID_FUENTE_INTERNACIONAL",
    valorFinanciacionInternacional: "VALOR_FINANCIACION",
};
const allProyInvestFteInternacionalFieldKeys = Object.keys(SNIES_PROY_INVEST_FTE_INTERNACIONAL_HEADERS) as (keyof Omit<ProyInvestFteInternacionalSnies, 'id'>)[];

// Esquema para PROY_INVEST_GASTO
const proyInvestGastoSniesSchema = z.object({
  anoProyGasto: z.coerce.number().int().min(2000, "Año inválido").max(2099,"Año inválido").optional(),
  semestreProyGasto: z.coerce.number().int().min(1,"Semestre debe ser 1 o 2").max(2,"Semestre debe ser 1 o 2").optional(),
  codigoProyectoProyGasto: z.string().min(1, "Código de proyecto es requerido."),
  idTipoGastoProyGasto: z.string().min(1, "ID Tipo de Gasto es requerido."),
  valorGastoProyGasto: z.coerce.number().min(0, "Valor del gasto debe ser >= 0").optional().nullable(),
});
type ProyInvestGastoSnies = z.infer<typeof proyInvestGastoSniesSchema> & { id: string };

const SNIES_PROY_INVEST_GASTO_HEADERS: Record<keyof Omit<ProyInvestGastoSnies, 'id'>, string> = {
    anoProyGasto: "AÑO",
    semestreProyGasto: "SEMESTRE",
    codigoProyectoProyGasto: "CODIGO_PROYECTO",
    idTipoGastoProyGasto: "ID_TIPO_GASTO",
    valorGastoProyGasto: "VALOR_GASTO",
};
const allProyInvestGastoFieldKeys = Object.keys(SNIES_PROY_INVEST_GASTO_HEADERS) as (keyof Omit<ProyInvestGastoSnies, 'id'>)[];

// Esquema para PROY_INVESTIGAD_INTERNOS_IES
const proyInvestigadorInternoSniesSchema = z.object({
  anoProyInvInt: z.coerce.number().int().min(2000).max(2099).optional(),
  semestreProyInvInt: z.coerce.number().int().min(1).max(2).optional(),
  codigoProyectoProyInvInt: z.string().min(1, "Código de proyecto es requerido."),
  idTipoDocumentoProyInvInt: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumentoProyInvInt: z.string().min(1, "Número de Documento es requerido."),
  idTipoParticipacionProyInvInt: z.string().min(1, "ID Tipo Participación es requerido."),
  idCineCampoDetalladoProyInvInt: z.string().min(1, "ID CINE Campo Detallado del Investigador es requerido."),
  idMaximoNivelEstudioProyInvInt: z.string().min(1, "ID Máximo Nivel Estudio es requerido."),
  fechaIngresoProyInvInt: z.date({ required_error: "Fecha de Ingreso es requerida." }),
  fechaRetiroProyInvInt: z.date().optional().nullable(),
});
type ProyInvestigadorInternoSnies = z.infer<typeof proyInvestigadorInternoSniesSchema> & { id: string };

const SNIES_PROY_INVESTIGAD_INTERNOS_IES_HEADERS: Record<keyof Omit<ProyInvestigadorInternoSnies, 'id'>, string> = {
    anoProyInvInt: "ANO_INF",
    semestreProyInvInt: "SEMESTRE_INF",
    codigoProyectoProyInvInt: "CODIGO_PROYECTO",
    idTipoDocumentoProyInvInt: "ID_TIPO_DOCUMENTO",
    numDocumentoProyInvInt: "NUM_DOCUMENTO",
    idTipoParticipacionProyInvInt: "ID_TIPO_PARTICIPACION",
    idCineCampoDetalladoProyInvInt: "ID_CINE_CAMPO_DETALLADO",
    idMaximoNivelEstudioProyInvInt: "ID_MAXIMO_NIVEL_ESTUDIO",
    fechaIngresoProyInvInt: "FECHA_INGRESO",
    fechaRetiroProyInvInt: "FECHA_RETIRO",
};
const allProyInvestigadorInternoFieldKeys = Object.keys(SNIES_PROY_INVESTIGAD_INTERNOS_IES_HEADERS) as (keyof Omit<ProyInvestigadorInternoSnies, 'id'>)[];

// Esquema para PROY_INVESTIGAD_EXTERNOS_IES
const proyInvestigadorExternoSniesSchema = z.object({
  anoProyInvExt: z.coerce.number().int().min(2000).max(2099).optional(),
  semestreProyInvExt: z.coerce.number().int().min(1).max(2).optional(),
  codigoProyectoProyInvExt: z.string().min(1, "Código de proyecto es requerido."),
  idTipoDocumentoProyInvExt: z.string().min(1, "ID Tipo Documento es requerido."),
  numDocumentoProyInvExt: z.string().min(1, "Número de Documento es requerido."),
  idTipoParticipacionProyInvExt: z.string().min(1, "ID Tipo Participación es requerido."),
  idCineCampoDetalladoProyInvExt: z.string().min(1, "ID CINE Campo Detallado del Investigador es requerido."),
  fechaIngresoProyInvExt: z.date({ required_error: "Fecha de Ingreso es requerida." }),
  fechaRetiroProyInvExt: z.date().optional().nullable(),
});
type ProyInvestigadorExternoSnies = z.infer<typeof proyInvestigadorExternoSniesSchema> & { id: string };

const SNIES_PROY_INVESTIGAD_EXTERNOS_IES_HEADERS: Record<keyof Omit<ProyInvestigadorExternoSnies, 'id'>, string> = {
    anoProyInvExt: "AÑO", // SNIES usa AÑO para esta tabla según la imagen
    semestreProyInvExt: "SEMESTRE", // SNIES usa SEMESTRE
    codigoProyectoProyInvExt: "CODIGO_PROYECTO",
    idTipoDocumentoProyInvExt: "ID_TIPO_DOCUMENTO",
    numDocumentoProyInvExt: "NUM_DOCUMENTO",
    idTipoParticipacionProyInvExt: "ID_TIPO_PARTICIPACION",
    idCineCampoDetalladoProyInvExt: "ID_CINE_CAMPO_DETALLADO",
    fechaIngresoProyInvExt: "FECHA_INGRESO",
    fechaRetiroProyInvExt: "FECHA_RETIRO",
};
const allProyInvestigadorExternoFieldKeys = Object.keys(SNIES_PROY_INVESTIGAD_EXTERNOS_IES_HEADERS) as (keyof Omit<ProyInvestigadorExternoSnies, 'id'>)[];


const SniesProyectosInvestigacionPage = () => {
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [registros, setRegistros] = useState<ProyectoInvestigacionSnies[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [registrosProyCentro, setRegistrosProyCentro] = useState<ProyInvestCentroSnies[]>([]);
  const [isGeneratingProyCentro, setIsGeneratingProyCentro] = useState(false);
  
  const [registrosProyGrupo, setRegistrosProyGrupo] = useState<ProyInvestGrupoSnies[]>([]);
  const [isGeneratingProyGrupo, setIsGeneratingProyGrupo] = useState(false);

  const [registrosProyRed, setRegistrosProyRed] = useState<ProyInvestRedSnies[]>([]);
  const [isGeneratingProyRed, setIsGeneratingProyRed] = useState(false);

  const [registrosProyProducto, setRegistrosProyProducto] = useState<ProyInvestProductoSnies[]>([]);
  const [isGeneratingProyProducto, setIsGeneratingProyProducto] = useState(false);

  const [registrosProyFteNacional, setRegistrosProyFteNacional] = useState<ProyInvestFteNacionalSnies[]>([]);
  const [isGeneratingProyFteNacional, setIsGeneratingProyFteNacional] = useState(false);

  const [registrosFuenteInternacional, setRegistrosFuenteInternacional] = useState<ProyInvestFteInternacionalSnies[]>([]);
  const [isGeneratingFuenteInternacional, setIsGeneratingFuenteInternacional] = useState(false);

  const [registrosProyGasto, setRegistrosProyGasto] = useState<ProyInvestGastoSnies[]>([]);
  const [isGeneratingProyGasto, setIsGeneratingProyGasto] = useState(false);
  
  const [registrosProyInvestigadorInterno, setRegistrosProyInvestigadorInterno] = useState<ProyInvestigadorInternoSnies[]>([]);
  const [isGeneratingProyInvestigadorInterno, setIsGeneratingProyInvestigadorInterno] = useState(false);

  const [registrosProyInvestigadorExterno, setRegistrosProyInvestigadorExterno] = useState<ProyInvestigadorExternoSnies[]>([]);
  const [isGeneratingProyInvestigadorExterno, setIsGeneratingProyInvestigadorExterno] = useState(false);

  const form = useForm<z.infer<typeof proyectoInvestigacionSniesSchema>>({
    resolver: zodResolver(proyectoInvestigacionSniesSchema),
    defaultValues: {
      ano: new Date().getFullYear(),
      semestre: 1,
      codigoProyecto: "",
      nombreProyecto: "",
      duracionProyecto: null,
      objetivoProyecto: null,
      resumenProyecto: null,
      resultadoEsperadoProyecto: null,
      fechaInicio: undefined,
      idTipoProyInvestigacion: "",
      idObjSocioEconomico: "",
    },
  });

  const proyCentroForm = useForm<z.infer<typeof proyInvestCentroSniesSchema>>({
    resolver: zodResolver(proyInvestCentroSniesSchema),
    defaultValues: {
      anoProyCentro: new Date().getFullYear(),
      semestreProyCentro: 1,
      codigoProyectoProyCentro: "",
      codigoCentroProyCentro: "",
    },
  });

  const proyGrupoForm = useForm<z.infer<typeof proyInvestGrupoSniesSchema>>({
    resolver: zodResolver(proyInvestGrupoSniesSchema),
    defaultValues: {
      anoProyGrupo: new Date().getFullYear(),
      semestreProyGrupo: 1,
      codigoProyectoProyGrupo: "",
      codigoGrupoProyGrupo: "",
    },
  });

  const proyRedForm = useForm<z.infer<typeof proyInvestRedSniesSchema>>({
    resolver: zodResolver(proyInvestRedSniesSchema),
    defaultValues: {
      anoProyRed: new Date().getFullYear(),
      semestreProyRed: 1,
      codigoProyectoProyRed: "",
      codigoRedProyRed: "",
    },
  });

  const proyProductoForm = useForm<z.infer<typeof proyInvestProductoSniesSchema>>({
    resolver: zodResolver(proyInvestProductoSniesSchema),
    defaultValues: {
      anoProyProducto: new Date().getFullYear(),
      semestreProyProducto: 1,
      codigoProyectoProyProducto: "",
      codigoProductoProyProducto: "",
    },
  });

  const proyFteNacionalForm = useForm<z.infer<typeof proyInvestFteNacionalSniesSchema>>({
    resolver: zodResolver(proyInvestFteNacionalSniesSchema),
    defaultValues: {
      anoProyFteNac: new Date().getFullYear(),
      semestreProyFteNac: 1,
      codigoProyectoProyFteNac: "",
      idFuenteNacionalProyFteNac: "",
      valorFinanciacionProyFteNac: null,
    },
  });

  const fuenteInternacionalForm = useForm<z.infer<typeof proyInvestFuenteInternacionalSniesSchema>>({
    resolver: zodResolver(proyInvestFuenteInternacionalSniesSchema),
    defaultValues: {
      anoFuenteInt: new Date().getFullYear(),
      semestreFuenteInt: 1,
      codigoProyectoFuenteInt: "",
      nombreInstitucionFuenteInt: "",
      idPaisFinanciadorFuenteInt: "",
      idFuenteInternacional: "",
      valorFinanciacionInternacional: null,
    },
  });

  const proyGastoForm = useForm<z.infer<typeof proyInvestGastoSniesSchema>>({
    resolver: zodResolver(proyInvestGastoSniesSchema),
    defaultValues: {
      anoProyGasto: new Date().getFullYear(),
      semestreProyGasto: 1,
      codigoProyectoProyGasto: "",
      idTipoGastoProyGasto: "",
      valorGastoProyGasto: null,
    },
  });

  const proyInvestigadorInternoForm = useForm<z.infer<typeof proyInvestigadorInternoSniesSchema>>({
    resolver: zodResolver(proyInvestigadorInternoSniesSchema),
    defaultValues: {
      anoProyInvInt: new Date().getFullYear(),
      semestreProyInvInt: 1,
      codigoProyectoProyInvInt: "",
      idTipoDocumentoProyInvInt: "",
      numDocumentoProyInvInt: "",
      idTipoParticipacionProyInvInt: "",
      idCineCampoDetalladoProyInvInt: "",
      idMaximoNivelEstudioProyInvInt: "",
      fechaIngresoProyInvInt: undefined,
      fechaRetiroProyInvInt: null,
    },
  });

  const proyInvestigadorExternoForm = useForm<z.infer<typeof proyInvestigadorExternoSniesSchema>>({
    resolver: zodResolver(proyInvestigadorExternoSniesSchema),
    defaultValues: {
      anoProyInvExt: new Date().getFullYear(),
      semestreProyInvExt: 1,
      codigoProyectoProyInvExt: "",
      idTipoDocumentoProyInvExt: "",
      numDocumentoProyInvExt: "",
      idTipoParticipacionProyInvExt: "",
      idCineCampoDetalladoProyInvExt: "",
      fechaIngresoProyInvExt: undefined,
      fechaRetiroProyInvExt: null,
    },
  });


  function onSubmit(values: z.infer<typeof proyectoInvestigacionSniesSchema>) {
    const newRegistro: ProyectoInvestigacionSnies = { id: `proyinv-${Date.now()}`, ...values };
    setRegistros((prev) => [...prev, newRegistro]);
    const currentYear = form.getValues("ano");
    const currentSemestre = form.getValues("semestre");
    form.reset({
        ano: currentYear,
        semestre: currentSemestre,
        codigoProyecto: "",
        nombreProyecto: "",
        duracionProyecto: null,
        objetivoProyecto: null,
        resumenProyecto: null,
        resultadoEsperadoProyecto: null,
        fechaInicio: undefined,
        idTipoProyInvestigacion: "",
        idObjSocioEconomico: "",
    });
    
    const commonValues = {
        ano: currentYear,
        semestre: currentSemestre,
        codigoProyecto: newRegistro.codigoProyecto,
    };
    proyCentroForm.reset({...proyCentroForm.getValues(), codigoProyectoProyCentro: newRegistro.codigoProyecto, codigoCentroProyCentro: ""});
    proyGrupoForm.reset({...proyGrupoForm.getValues(), codigoProyectoProyGrupo: newRegistro.codigoProyecto, codigoGrupoProyGrupo: ""});
    proyRedForm.reset({...proyRedForm.getValues(), codigoProyectoProyRed: newRegistro.codigoProyecto, codigoRedProyRed: ""});
    proyProductoForm.reset({...proyProductoForm.getValues(), codigoProyectoProyProducto: newRegistro.codigoProyecto, codigoProductoProyProducto: ""});
    proyFteNacionalForm.reset({...proyFteNacionalForm.getValues(), codigoProyectoProyFteNac: newRegistro.codigoProyecto, idFuenteNacionalProyFteNac: "", valorFinanciacionProyFteNac: null});
    fuenteInternacionalForm.reset({...fuenteInternacionalForm.getValues(), codigoProyectoFuenteInt: newRegistro.codigoProyecto, nombreInstitucionFuenteInt: "", idPaisFinanciadorFuenteInt: "", idFuenteInternacional: "", valorFinanciacionInternacional: null });
    proyGastoForm.reset({...proyGastoForm.getValues(), codigoProyectoProyGasto: newRegistro.codigoProyecto, idTipoGastoProyGasto: "", valorGastoProyGasto: null });
    proyInvestigadorInternoForm.reset({...proyInvestigadorInternoForm.getValues(), codigoProyectoProyInvInt: newRegistro.codigoProyecto, idTipoDocumentoProyInvInt:"", numDocumentoProyInvInt:"", idTipoParticipacionProyInvInt:"", idCineCampoDetalladoProyInvInt:"", idMaximoNivelEstudioProyInvInt:"", fechaIngresoProyInvInt:undefined, fechaRetiroProyInvInt:null });
    proyInvestigadorExternoForm.reset({...proyInvestigadorExternoForm.getValues(), codigoProyectoProyInvExt: newRegistro.codigoProyecto, idTipoDocumentoProyInvExt:"", numDocumentoProyInvExt:"", idTipoParticipacionProyInvExt:"", idCineCampoDetalladoProyInvExt:"", fechaIngresoProyInvExt:undefined, fechaRetiroProyInvExt:null });
  }
  const removeRegistro = (id: string) => setRegistros((prev) => prev.filter((reg) => reg.id !== id));
  
  function onProyCentroSubmit(values: z.infer<typeof proyInvestCentroSniesSchema>) {
    const newRegistro: ProyInvestCentroSnies = { id: `proycen-${Date.now()}`, ...values };
    setRegistrosProyCentro((prev) => [...prev, newRegistro]);
    proyCentroForm.reset({
        ...proyCentroForm.getValues(),
        codigoProyectoProyCentro: values.codigoProyectoProyCentro, 
        codigoCentroProyCentro: "",
    });
  }
  const removeRegistroProyCentro = (id: string) => setRegistrosProyCentro((prev) => prev.filter((reg) => reg.id !== id));

  function onProyGrupoSubmit(values: z.infer<typeof proyInvestGrupoSniesSchema>) {
    const newRegistro: ProyInvestGrupoSnies = { id: `proygrupo-${Date.now()}`, ...values };
    setRegistrosProyGrupo((prev) => [...prev, newRegistro]);
    proyGrupoForm.reset({
        ...proyGrupoForm.getValues(),
        codigoProyectoProyGrupo: values.codigoProyectoProyGrupo, 
        codigoGrupoProyGrupo: "",
    });
  }
  const removeRegistroProyGrupo = (id: string) => setRegistrosProyGrupo((prev) => prev.filter((reg) => reg.id !== id));

  function onProyRedSubmit(values: z.infer<typeof proyInvestRedSniesSchema>) {
    const newRegistro: ProyInvestRedSnies = { id: `proyred-${Date.now()}`, ...values };
    setRegistrosProyRed((prev) => [...prev, newRegistro]);
    proyRedForm.reset({
        ...proyRedForm.getValues(),
        codigoProyectoProyRed: values.codigoProyectoProyRed, 
        codigoRedProyRed: "",
    });
  }
  const removeRegistroProyRed = (id: string) => setRegistrosProyRed((prev) => prev.filter((reg) => reg.id !== id));
  
  function onProyProductoSubmit(values: z.infer<typeof proyInvestProductoSniesSchema>) {
    const newRegistro: ProyInvestProductoSnies = { id: `proyprod-${Date.now()}`, ...values };
    setRegistrosProyProducto((prev) => [...prev, newRegistro]);
    proyProductoForm.reset({
        ...proyProductoForm.getValues(),
        codigoProyectoProyProducto: values.codigoProyectoProyProducto, 
        codigoProductoProyProducto: "",
    });
  }
  const removeRegistroProyProducto = (id: string) => setRegistrosProyProducto((prev) => prev.filter((reg) => reg.id !== id));

  function onProyFteNacionalSubmit(values: z.infer<typeof proyInvestFteNacionalSniesSchema>) {
    const newRegistro: ProyInvestFteNacionalSnies = { id: `proyfnac-${Date.now()}`, ...values };
    setRegistrosProyFteNacional((prev) => [...prev, newRegistro]);
    proyFteNacionalForm.reset({
        ...proyFteNacionalForm.getValues(),
        codigoProyectoProyFteNac: values.codigoProyectoProyFteNac,
        idFuenteNacionalProyFteNac: "",
        valorFinanciacionProyFteNac: null,
    });
  }
  const removeRegistroProyFteNacional = (id: string) => setRegistrosProyFteNacional((prev) => prev.filter((reg) => reg.id !== id));

  function onFuenteInternacionalSubmit(values: z.infer<typeof proyInvestFuenteInternacionalSniesSchema>) {
    const newRegistro: ProyInvestFteInternacionalSnies = { id: `fint-${Date.now()}`, ...values };
    setRegistrosFuenteInternacional((prev) => [...prev, newRegistro]);
    fuenteInternacionalForm.reset({
        ...fuenteInternacionalForm.getValues(),
        codigoProyectoFuenteInt: values.codigoProyectoFuenteInt,
        nombreInstitucionFuenteInt: "",
        idPaisFinanciadorFuenteInt: "",
        idFuenteInternacional: "",
        valorFinanciacionInternacional: null,
    });
  }
  const removeRegistroFuenteInternacional = (id: string) => setRegistrosFuenteInternacional((prev) => prev.filter((reg) => reg.id !== id));

  function onProyGastoSubmit(values: z.infer<typeof proyInvestGastoSniesSchema>) {
    const newRegistro: ProyInvestGastoSnies = { id: `proygasto-${Date.now()}`, ...values };
    setRegistrosProyGasto((prev) => [...prev, newRegistro]);
    proyGastoForm.reset({
        ...proyGastoForm.getValues(),
        codigoProyectoProyGasto: values.codigoProyectoProyGasto, 
        idTipoGastoProyGasto: "",
        valorGastoProyGasto: null,
    });
  }
  const removeRegistroProyGasto = (id: string) => setRegistrosProyGasto((prev) => prev.filter((reg) => reg.id !== id));

  function onProyInvestigadorInternoSubmit(values: z.infer<typeof proyInvestigadorInternoSniesSchema>) {
    const newRegistro: ProyInvestigadorInternoSnies = { id: `proyinvint-${Date.now()}`, ...values };
    setRegistrosProyInvestigadorInterno((prev) => [...prev, newRegistro]);
    proyInvestigadorInternoForm.reset({
        ...proyInvestigadorInternoForm.getValues(),
        codigoProyectoProyInvInt: values.codigoProyectoProyInvInt,
        idTipoDocumentoProyInvInt: "",
        numDocumentoProyInvInt: "",
        idTipoParticipacionProyInvInt: "",
        idCineCampoDetalladoProyInvInt: "",
        idMaximoNivelEstudioProyInvInt: "",
        fechaIngresoProyInvInt: undefined,
        fechaRetiroProyInvInt: null,
    });
  }
  const removeRegistroProyInvestigadorInterno = (id: string) => setRegistrosProyInvestigadorInterno((prev) => prev.filter((reg) => reg.id !== id));
  
  function onProyInvestigadorExternoSubmit(values: z.infer<typeof proyInvestigadorExternoSniesSchema>) {
    const newRegistro: ProyInvestigadorExternoSnies = { id: `proyinvext-${Date.now()}`, ...values };
    setRegistrosProyInvestigadorExterno((prev) => [...prev, newRegistro]);
    proyInvestigadorExternoForm.reset({
        ...proyInvestigadorExternoForm.getValues(),
        codigoProyectoProyInvExt: values.codigoProyectoProyInvExt,
        idTipoDocumentoProyInvExt: "",
        numDocumentoProyInvExt: "",
        idTipoParticipacionProyInvExt: "",
        idCineCampoDetalladoProyInvExt: "",
        fechaIngresoProyInvExt: undefined,
        fechaRetiroProyInvExt: null,
    });
  }
  const removeRegistroProyInvestigadorExterno = (id: string) => setRegistrosProyInvestigadorExterno((prev) => prev.filter((reg) => reg.id !== id));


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
        const value = reg[key as keyof typeof reg]; 
        if (['fechaInicio', 'fechaVigencia', 'fechaIngresoInv', 'fechaRetiroInv', 'fechaIngresoExt', 'fechaRetiroExt'].includes(key)) {
          exportedRow[fieldMap[key]] = formatDateForSnies(value as Date | null);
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
  
  const renderFormField = (formInstance: any, name: string, label: string, type: "number" | "text" = "text", isRequired?: boolean, description?: string, isTextArea?: boolean) => (
    <FormField
      control={formInstance.control}
      name={name}
      render={({ field }) => (
        <FormItem className={isTextArea ? "md:col-span-2 lg:col-span-4" : ""}>
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <FormControl>
            {isTextArea ? (
                <Textarea 
                    placeholder={label.replace("*","").trim()}
                    {...field} 
                    value={field.value === null || field.value === undefined ? "" : String(field.value)}
                     onChange={e => field.onChange(e.target.value === '' ? null : e.target.value)}
                />
            ) : (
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
                        field.onChange(val);
                      }
                    }}
                />
            )}
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
  
  const renderDateField = (formInstance: any, name: "fechaInicio" | "fechaIngresoProyInvInt" | "fechaRetiroProyInvInt" | "fechaIngresoExt" | "fechaRetiroExt", label: string, isRequired?: boolean) => (
    <FormField
      control={formInstance.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}{isRequired && "*"}</FormLabel>
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant={"outline"}
                  className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {field.value ? format(field.value, "dd/MM/yyyy") : <span>Seleccionar fecha</span>}
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={field.value}
                onSelect={field.onChange}
                initialFocus
                locale={es}
              />
            </PopoverContent>
          </Popover>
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
        <Link href="/soporte-externo/snies/investigacion" passHref>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Plantillas de Investigación (SNIES)
          </Button>
        </Link>
      </div>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROYECTOS_INVESTIGACION</CardTitle>
          <CardDescription>
            Diligenciamiento de la plantilla de Proyectos de Investigación para el SNIES.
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
                {renderFormField(form, "ano", "Año", "number")}
                {renderFormField(form, "semestre", "Semestre", "number")}
                {renderFormField(form, "codigoProyecto", "Código Proyecto*", "text", true)}
                {renderFormField(form, "nombreProyecto", "Nombre Proyecto*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(form, "duracionProyecto", "Duración Proyecto (meses)", "number")}
                {renderDateField(form, "fechaInicio", "Fecha Inicio*", true)}
                {renderFormField(form, "idTipoProyInvestigacion", "ID Tipo Proyecto Inv.*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(form, "idObjSocioEconomico", "ID Objetivo Socio Económico*", "text", true, "Consultar tabla SNIES.")}
              </div>
              {renderFormField(form, "objetivoProyecto", "Objetivo Proyecto", "text", false, "Describa el objetivo principal.", true)}
              {renderFormField(form, "resumenProyecto", "Resumen Proyecto", "text", false, "Breve resumen del proyecto.", true)}
              {renderFormField(form, "resultadoEsperadoProyecto", "Resultado Esperado Proyecto", "text", false, "Resultados que se esperan obtener.", true)}
              
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Proyecto a la Lista
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Proyectos de Investigación a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyectoInvestigacionFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROYECTOS_INVESTIGACION_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registros.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyectoInvestigacionFieldKeys.map(key => (
                      <TableCell key={`cell-proyinv-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaInicio') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registros.length === 0 && (<TableRow><TableCell colSpan={allProyectoInvestigacionFieldKeys.length + 1} className="text-center text-muted-foreground">No hay proyectos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registros, SNIES_PROYECTOS_INVESTIGACION_HEADERS, allProyectoInvestigacionFieldKeys, "PROYECTOS_INVESTIGACION.csv", setIsGenerating)} disabled={isGenerating || registros.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGenerating ? "Generando..." : "Generar CSV (Proyectos Inv.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVEST_CENTRO</CardTitle>
          <CardDescription>
            Vinculación de Proyectos de Investigación con Centros de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyCentroForm}>
            <form onSubmit={proyCentroForm.handleSubmit(onProyCentroSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(proyCentroForm, "anoProyCentro", "Año", "number")}
                {renderFormField(proyCentroForm, "semestreProyCentro", "Semestre", "number")}
                {renderFormField(proyCentroForm, "codigoProyectoProyCentro", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
                {renderFormField(proyCentroForm, "codigoCentroProyCentro", "Código Centro*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Vinculación Proyecto-Centro
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Vinculaciones Proyecto-Centro a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestCentroFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVEST_CENTRO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyCentro.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestCentroFieldKeys.map(key => (
                      <TableCell key={`cell-proycen-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyCentro(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyCentro.length === 0 && (<TableRow><TableCell colSpan={allProyInvestCentroFieldKeys.length + 1} className="text-center text-muted-foreground">No hay vinculaciones añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyCentro, SNIES_PROY_INVEST_CENTRO_HEADERS, allProyInvestCentroFieldKeys, "PROY_INVEST_CENTRO.csv", setIsGeneratingProyCentro)} disabled={isGeneratingProyCentro || registrosProyCentro.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyCentro ? "Generando..." : "Generar CSV (Proy-Centro)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVEST_GRUPO</CardTitle>
          <CardDescription>
            Vinculación de Proyectos de Investigación con Grupos de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyGrupoForm}>
            <form onSubmit={proyGrupoForm.handleSubmit(onProyGrupoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(proyGrupoForm, "anoProyGrupo", "Año", "number")}
                {renderFormField(proyGrupoForm, "semestreProyGrupo", "Semestre", "number")}
                {renderFormField(proyGrupoForm, "codigoProyectoProyGrupo", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
                {renderFormField(proyGrupoForm, "codigoGrupoProyGrupo", "Código Grupo*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Vinculación Proyecto-Grupo
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Vinculaciones Proyecto-Grupo a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestGrupoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVEST_GRUPO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyGrupo.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestGrupoFieldKeys.map(key => (
                      <TableCell key={`cell-proygrupo-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyGrupo(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyGrupo.length === 0 && (<TableRow><TableCell colSpan={allProyInvestGrupoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay vinculaciones Proyecto-Grupo añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyGrupo, SNIES_PROY_INVEST_GRUPO_HEADERS, allProyInvestGrupoFieldKeys, "PROY_INVEST_GRUPO.csv", setIsGeneratingProyGrupo)} disabled={isGeneratingProyGrupo || registrosProyGrupo.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyGrupo ? "Generando..." : "Generar CSV (Proy-Grupo)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVEST_RED</CardTitle>
          <CardDescription>
            Vinculación de Proyectos de Investigación con Redes de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyRedForm}>
            <form onSubmit={proyRedForm.handleSubmit(onProyRedSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(proyRedForm, "anoProyRed", "Año", "number")}
                {renderFormField(proyRedForm, "semestreProyRed", "Semestre", "number")}
                {renderFormField(proyRedForm, "codigoProyectoProyRed", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
                {renderFormField(proyRedForm, "codigoRedProyRed", "Código Red*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Vinculación Proyecto-Red
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Vinculaciones Proyecto-Red a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestRedFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVEST_RED_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyRed.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestRedFieldKeys.map(key => (
                      <TableCell key={`cell-proyred-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyRed(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyRed.length === 0 && (<TableRow><TableCell colSpan={allProyInvestRedFieldKeys.length + 1} className="text-center text-muted-foreground">No hay vinculaciones Proyecto-Red añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyRed, SNIES_PROY_INVEST_RED_HEADERS, allProyInvestRedFieldKeys, "PROY_INVEST_RED.csv", setIsGeneratingProyRed)} disabled={isGeneratingProyRed || registrosProyRed.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyRed ? "Generando..." : "Generar CSV (Proy-Red)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVEST_PRODUCTO</CardTitle>
          <CardDescription>
            Vinculación de Proyectos de Investigación con Productos de Investigación.
            El "Código Proyecto" y "Código Producto" deben coincidir con registros existentes. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyProductoForm}>
            <form onSubmit={proyProductoForm.handleSubmit(onProyProductoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(proyProductoForm, "anoProyProducto", "Año", "number")}
                {renderFormField(proyProductoForm, "semestreProyProducto", "Semestre", "number")}
                {renderFormField(proyProductoForm, "codigoProyectoProyProducto", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
                {renderFormField(proyProductoForm, "codigoProductoProyProducto", "Código Producto*", "text", true, "Debe coincidir con un producto.")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Vinculación Proyecto-Producto
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Vinculaciones Proyecto-Producto a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestProductoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVEST_PRODUCTO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyProducto.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestProductoFieldKeys.map(key => (
                      <TableCell key={`cell-proyprod-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyProducto(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyProducto.length === 0 && (<TableRow><TableCell colSpan={allProyInvestProductoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay vinculaciones Proyecto-Producto añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyProducto, SNIES_PROY_INVEST_PRODUCTO_HEADERS, allProyInvestProductoFieldKeys, "PROY_INVEST_PRODUCTO.csv", setIsGeneratingProyProducto)} disabled={isGeneratingProyProducto || registrosProyProducto.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyProducto ? "Generando..." : "Generar CSV (Proy-Producto)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVEST_FTE_NACIONAL</CardTitle>
          <CardDescription>
            Financiación Nacional de Proyectos de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyFteNacionalForm}>
            <form onSubmit={proyFteNacionalForm.handleSubmit(onProyFteNacionalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(proyFteNacionalForm, "anoProyFteNac", "Año", "number")}
                {renderFormField(proyFteNacionalForm, "semestreProyFteNac", "Semestre", "number")}
                {renderFormField(proyFteNacionalForm, "codigoProyectoProyFteNac", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderFormField(proyFteNacionalForm, "idFuenteNacionalProyFteNac", "ID Fuente Nacional*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(proyFteNacionalForm, "valorFinanciacionProyFteNac", "Valor Financiación", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fuente Nacional al Proyecto
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Fuentes Nacionales por Proyecto a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestFteNacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVEST_FTE_NACIONAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyFteNacional.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestFteNacionalFieldKeys.map(key => (
                      <TableCell key={`cell-proyfnac-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyFteNacional(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyFteNacional.length === 0 && (<TableRow><TableCell colSpan={allProyInvestFteNacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay fuentes nacionales añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyFteNacional, SNIES_PROY_INVEST_FTE_NACIONAL_HEADERS, allProyInvestFteNacionalFieldKeys, "PROY_INVEST_FTE_NACIONAL.csv", setIsGeneratingProyFteNacional)} disabled={isGeneratingProyFteNacional || registrosProyFteNacional.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyFteNacional ? "Generando..." : "Generar CSV (Proy Fte. Nac.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVEST_FTE_INTERNACIONAL</CardTitle>
          <CardDescription>
            Financiación Internacional de Proyectos de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...fuenteInternacionalForm}>
            <form onSubmit={fuenteInternacionalForm.handleSubmit(onFuenteInternacionalSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(fuenteInternacionalForm, "anoFuenteInt", "Año*", "number",true)}
                {renderFormField(fuenteInternacionalForm, "semestreFuenteInt", "Semestre*", "number", true)}
                {renderFormField(fuenteInternacionalForm, "codigoProyectoFuenteInt", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
                {renderFormField(fuenteInternacionalForm, "nombreInstitucionFuenteInt", "Nombre Institución Fuente Int.*", "text", true)}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderFormField(fuenteInternacionalForm, "idPaisFinanciadorFuenteInt", "ID País Financiador*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(fuenteInternacionalForm, "idFuenteInternacional", "ID Fuente Internacional*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(fuenteInternacionalForm, "valorFinanciacionInternacional", "Valor Financiación Internacional", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Fuente Internacional al Proyecto
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Fuentes Internacionales por Proyecto a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestFteInternacionalFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVEST_FTE_INTERNACIONAL_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosFuenteInternacional.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestFteInternacionalFieldKeys.map(key => (
                      <TableCell key={`cell-fteint-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroFuenteInternacional(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosFuenteInternacional.length === 0 && (<TableRow><TableCell colSpan={allProyInvestFteInternacionalFieldKeys.length + 1} className="text-center text-muted-foreground">No hay fuentes internacionales añadidas.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosFuenteInternacional, SNIES_PROY_INVEST_FTE_INTERNACIONAL_HEADERS, allProyInvestFteInternacionalFieldKeys, "PROY_INVEST_FTE_INTERNACIONAL.csv", setIsGeneratingFuenteInternacional)} disabled={isGeneratingFuenteInternacional || registrosFuenteInternacional.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingFuenteInternacional ? "Generando..." : "Generar CSV (Proy Fte. Int.)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVEST_GASTO</CardTitle>
          <CardDescription>
            Gastos de Proyectos de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado arriba. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyGastoForm}>
            <form onSubmit={proyGastoForm.handleSubmit(onProyGastoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(proyGastoForm, "anoProyGasto", "Año", "number")}
                {renderFormField(proyGastoForm, "semestreProyGasto", "Semestre", "number")}
                {renderFormField(proyGastoForm, "codigoProyectoProyGasto", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderFormField(proyGastoForm, "idTipoGastoProyGasto", "ID Tipo Gasto*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(proyGastoForm, "valorGastoProyGasto", "Valor Gasto", "number")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Gasto al Proyecto
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Gastos por Proyecto a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestGastoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVEST_GASTO_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyGasto.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestGastoFieldKeys.map(key => (
                      <TableCell key={`cell-proygasto-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {reg[key] === null || reg[key] === undefined ? '' : String(reg[key])}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyGasto(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyGasto.length === 0 && (<TableRow><TableCell colSpan={allProyInvestGastoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay gastos de proyecto añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyGasto, SNIES_PROY_INVEST_GASTO_HEADERS, allProyInvestGastoFieldKeys, "PROY_INVEST_GASTO.csv", setIsGeneratingProyGasto)} disabled={isGeneratingProyGasto || registrosProyGasto.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyGasto ? "Generando..." : "Generar CSV (Proy-Gasto)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVESTIGAD_INTERNOS_IES</CardTitle>
          <CardDescription>
            Investigadores Internos Vinculados a Proyectos de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyInvestigadorInternoForm}>
            <form onSubmit={proyInvestigadorInternoForm.handleSubmit(onProyInvestigadorInternoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(proyInvestigadorInternoForm, "anoProyInvInt", "Año", "number")}
                {renderFormField(proyInvestigadorInternoForm, "semestreProyInvInt", "Semestre", "number")}
                {renderFormField(proyInvestigadorInternoForm, "codigoProyectoProyInvInt", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(proyInvestigadorInternoForm, "idTipoDocumentoProyInvInt", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(proyInvestigadorInternoForm, "numDocumentoProyInvInt", "Número Documento*", "text", true)}
                {renderFormField(proyInvestigadorInternoForm, "idTipoParticipacionProyInvInt", "ID Tipo Participación*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(proyInvestigadorInternoForm, "idCineCampoDetalladoProyInvInt", "ID CINE Campo Detallado Inv.*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(proyInvestigadorInternoForm, "idMaximoNivelEstudioProyInvInt", "ID Máximo Nivel Estudio*", "text", true, "Consultar tabla SNIES.")}
                {renderDateField(proyInvestigadorInternoForm, "fechaIngresoProyInvInt" as any, "Fecha Ingreso*", true)} 
                {renderDateField(proyInvestigadorInternoForm, "fechaRetiroProyInvInt" as any, "Fecha Retiro (Opcional)")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Investigador Interno al Proyecto
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Investigadores Internos por Proyecto a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestigadorInternoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVESTIGAD_INTERNOS_IES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyInvestigadorInterno.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestigadorInternoFieldKeys.map(key => (
                      <TableCell key={`cell-proyinvint-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaIngresoProyInvInt' || key === 'fechaRetiroProyInvInt') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyInvestigadorInterno(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyInvestigadorInterno.length === 0 && (<TableRow><TableCell colSpan={allProyInvestigadorInternoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay investigadores internos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyInvestigadorInterno, SNIES_PROY_INVESTIGAD_INTERNOS_IES_HEADERS, allProyInvestigadorInternoFieldKeys, "PROY_INVESTIGAD_INTERNOS_IES.csv", setIsGeneratingProyInvestigadorInterno)} disabled={isGeneratingProyInvestigadorInterno || registrosProyInvestigadorInterno.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyInvestigadorInterno ? "Generando..." : "Generar CSV (Proy-Inv. Internos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

      {/* Card para PROY_INVESTIGAD_EXTERNOS_IES */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Plantilla SNIES: PROY_INVESTIGAD_EXTERNOS_IES</CardTitle>
          <CardDescription>
            Investigadores Externos Vinculados a Proyectos de Investigación.
            El "Código Proyecto" debe coincidir con un proyecto registrado. Los campos marcados con * son obligatorios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...proyInvestigadorExternoForm}>
            <form onSubmit={proyInvestigadorExternoForm.handleSubmit(onProyInvestigadorExternoSubmit)} className="space-y-6 p-4 border rounded-md mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderFormField(proyInvestigadorExternoForm, "anoProyInvExt", "Año", "number")}
                {renderFormField(proyInvestigadorExternoForm, "semestreProyInvExt", "Semestre", "number")}
                {renderFormField(proyInvestigadorExternoForm, "codigoProyectoProyInvExt", "Código Proyecto*", "text", true, "Debe coincidir con un proyecto.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {renderFormField(proyInvestigadorExternoForm, "idTipoDocumentoProyInvExt", "ID Tipo Documento*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(proyInvestigadorExternoForm, "numDocumentoProyInvExt", "Número Documento*", "text", true)}
                {renderFormField(proyInvestigadorExternoForm, "idTipoParticipacionProyInvExt", "ID Tipo Participación*", "text", true, "Consultar tabla SNIES.")}
                {renderFormField(proyInvestigadorExternoForm, "idCineCampoDetalladoProyInvExt", "ID CINE Campo Detallado Inv.*", "text", true, "Consultar tabla SNIES.")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderDateField(proyInvestigadorExternoForm, "fechaIngresoProyInvExt" as any, "Fecha Ingreso*", true)}
                {renderDateField(proyInvestigadorExternoForm, "fechaRetiroProyInvExt" as any, "Fecha Retiro (Opcional)")}
              </div>
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Investigador Externo al Proyecto
              </Button>
            </form>
          </Form>
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-2">Investigadores Externos por Proyecto a Reportar</h3>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                {allProyInvestigadorExternoFieldKeys.map(key => <TableHead key={key} className="text-xs whitespace-nowrap min-w-[120px]">{SNIES_PROY_INVESTIGAD_EXTERNOS_IES_HEADERS[key]}</TableHead>)}
                <TableHead>Acción</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {registrosProyInvestigadorExterno.map((reg) => (
                  <TableRow key={reg.id}>
                    {allProyInvestigadorExternoFieldKeys.map(key => (
                      <TableCell key={`cell-proyinvext-${reg.id}-${key}`} className="text-xs whitespace-nowrap">
                        {(key === 'fechaIngresoProyInvExt' || key === 'fechaRetiroProyInvExt') ? formatDateForSnies(reg[key] as Date | null) : (reg[key] === null || reg[key] === undefined ? '' : String(reg[key]))}
                      </TableCell>
                    ))}
                    <TableCell><Button variant="ghost" size="icon" onClick={() => removeRegistroProyInvestigadorExterno(reg.id)} aria-label="Eliminar"><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                  </TableRow>
                ))}
                {registrosProyInvestigadorExterno.length === 0 && (<TableRow><TableCell colSpan={allProyInvestigadorExternoFieldKeys.length + 1} className="text-center text-muted-foreground">No hay investigadores externos añadidos.</TableCell></TableRow>)}
              </TableBody>
            </Table>
            </div>
          </div>
          <CardFooter className="mt-8 flex justify-end">
            <Button onClick={() => handleGenerateCsv(registrosProyInvestigadorExterno, SNIES_PROY_INVESTIGAD_EXTERNOS_IES_HEADERS, allProyInvestigadorExternoFieldKeys, "PROY_INVESTIGAD_EXTERNOS_IES.csv", setIsGeneratingProyInvestigadorExterno)} disabled={isGeneratingProyInvestigadorExterno || registrosProyInvestigadorExterno.length === 0}>
              <Download className="mr-2 h-4 w-4" />{isGeneratingProyInvestigadorExterno ? "Generando..." : "Generar CSV (Proy-Inv. Externos)"}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>

    </div>
  );
};
export default SniesProyectosInvestigacionPage;

