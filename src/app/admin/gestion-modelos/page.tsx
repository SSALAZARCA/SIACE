
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileEdit, Trash2, PlusCircle, Layers, ListTree, FileText as FileTextIcon, Sigma } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";



const funcionesSustantivas = [
  "Docencia",
  "Investigación",
  "Extensión o Proyección Social",
  "Bienestar Universitario",
  "Internacionalización",
  "Gestión Institucional",
] as const;

// Esquemas para Indicador, Característica y Factor
const indicadorSchema = z.object({
  id: z.string().optional(),
  nombreIndicador: z.string().min(1, "El nombre del indicador es requerido."),
  descripcionIndicador: z.string().optional(),
  tipoIndicador: z.enum(["Cuantitativo", "Cualitativo", "Mixto"]).optional(),
  meta: z.string().optional(), // Podría ser numérico o textual
});
type Indicador = z.infer<typeof indicadorSchema>;

const caracteristicaSchema = z.object({
  id: z.string().optional(),
  nombreCaracteristica: z.string().min(1, "El nombre de la característica es requerido."),
  descripcionCaracteristica: z.string().optional(),
  indicadores: z.array(indicadorSchema).optional().default([]),
});
type Caracteristica = z.infer<typeof caracteristicaSchema>;

const factorSchema = z.object({
  id: z.string().optional(),
  nombreFactor: z.string().min(1, "El nombre del factor es requerido."),
  descripcionFactor: z.string().optional(),
  funcionSustantiva: z.enum(funcionesSustantivas, { required_error: "Seleccione una función sustantiva." }),
  caracteristicas: z.array(caracteristicaSchema).optional().default([]),
});
type Factor = z.infer<typeof factorSchema>;

// Esquema para ModeloCalidad
const modeloSchema = z.object({
  nombreModelo: z.string().min(3, { message: "El nombre del modelo debe tener al menos 3 caracteres." }),
  descripcionModelo: z.string().optional(),
  funcionSustantivaPrincipal: z.enum(funcionesSustantivas).optional(), 
  factores: z.array(factorSchema).optional().default([]),
});
type ModeloFormData = z.infer<typeof modeloSchema>;
interface ModeloCalidad extends ModeloFormData {
  id: string;
}

const GestionModelosPage = () => {
  const [modelos, setModelos] = useState<ModeloCalidad[]>([]);
  const [editingModeloId, setEditingModeloId] = useState<string | null>(null);
  const [activeAccordionItems, setActiveAccordionItems] = useState<string[]>([]);

  // Estado para modales de Factor, Característica, Indicador
  const [isFactorModalOpen, setIsFactorModalOpen] = useState(false);
  const [editingFactor, setEditingFactor] = useState<Factor | null>(null);
  const [currentFactorIndex, setCurrentFactorIndex] = useState<number | null>(null);

  const [isCaracteristicaModalOpen, setIsCaracteristicaModalOpen] = useState(false);
  const [editingCaracteristica, setEditingCaracteristica] = useState<Caracteristica | null>(null);
  const [currentCaracteristicaParentIndices, setCurrentCaracteristicaParentIndices] = useState<{ factorIndex: number; caracteristicaIndex?: number } | null>(null);

  const [isIndicadorModalOpen, setIsIndicadorModalOpen] = useState(false);
  const [editingIndicador, setEditingIndicador] = useState<Indicador | null>(null);
  const [currentIndicadorParentIndices, setCurrentIndicadorParentIndices] = useState<{ factorIndex: number; caracteristicaIndex: number; indicadorIndex?: number } | null>(null);


  const form = useForm<ModeloFormData>({
    resolver: zodResolver(modeloSchema),
    defaultValues: { nombreModelo: "", descripcionModelo: "", funcionSustantivaPrincipal: undefined, factores: [] },
  });

  const factorForm = useForm<Factor>({ resolver: zodResolver(factorSchema), defaultValues: { nombreFactor: "", descripcionFactor: "", funcionSustantiva: undefined, caracteristicas: [] }});
  const caracteristicaForm = useForm<Caracteristica>({ resolver: zodResolver(caracteristicaSchema), defaultValues: { nombreCaracteristica: "", descripcionCaracteristica: "", indicadores: [] }});
  const indicadorForm = useForm<Indicador>({ resolver: zodResolver(indicadorSchema), defaultValues: { nombreIndicador: "", descripcionIndicador: "", tipoIndicador: undefined, meta: "" }});


  useEffect(() => {
    const modelosMock: ModeloCalidad[] = [
      {
        id: "mod1",
        nombreModelo: "Modelo Acreditación CNA Pregrado",
        funcionSustantivaPrincipal: "Docencia",
        descripcionModelo: "Modelo base para programas de pregrado según lineamientos CNA.",
        factores: [
          { id: "f1", nombreFactor: "Docencia", funcionSustantiva: "Docencia", descripcionFactor: "Relacionado con el proceso enseñanza-aprendizaje.", caracteristicas: [
              { id: "c1-1", nombreCaracteristica: "Currículo", descripcionCaracteristica: "Pertinencia y actualidad del plan de estudios.", indicadores: [
                  { id: "i1-1-1", nombreIndicador: "Pertinencia del plan de estudios a las necesidades del Ejército.", tipoIndicador: "Cualitativo", meta: "Alta pertinencia" }
              ]},
              { id: "c1-2", nombreCaracteristica: "Prácticas Pedagógicas", descripcionCaracteristica: "Estrategias y métodos de enseñanza.", indicadores: []}
          ]},
          { id: "f2", nombreFactor: "Investigación y Creación Artística", funcionSustantiva: "Investigación", descripcionFactor: "Generación y difusión de conocimiento.", caracteristicas: [
              {id: "c2-1", nombreCaracteristica: "Producción científica", descripcionCaracteristica: "Publicaciones y proyectos.", indicadores: [
                  { id: "i2-1-1", nombreIndicador: "Número de publicaciones indexadas por docente tiempo completo.", tipoIndicador: "Cuantitativo", meta: "2"}
              ]}
          ]},
        ],
      },
      { id: "mod2", nombreModelo: "Autoevaluación Institucional ESMIC", factores: [], descripcionModelo: "Modelo interno para la autoevaluación general de la ESMIC." },
    ];
    setModelos(modelosMock);
  }, []);

  const selectedModelo = editingModeloId ? modelos.find(m => m.id === editingModeloId) : null;

  // --- Submit Modelo ---
  function onSubmitModelo(values: ModeloFormData) {
    if (editingModeloId) {
      setModelos(prev => prev.map(m => (m.id === editingModeloId ? { ...m, ...values, factores: m.factores } : m)));
    } else {
      const newModeloId = `mod${Date.now()}`;
      const newModelo: ModeloCalidad = { ...values, id: newModeloId, factores: [] };
      setModelos(prev => [...prev, newModelo]);
      setEditingModeloId(newModeloId); 
    }
     // No resetear si estamos editando, o resetear con valores si es nuevo y se quiere mantener
     if (!editingModeloId) form.reset({ nombreModelo: "", descripcionModelo: "", funcionSustantivaPrincipal: undefined, factores: [] });
     else form.reset(values); // Keep current values if editing
  }
  const handleEditModelo = (modelo: ModeloCalidad) => { setEditingModeloId(modelo.id); form.reset(modelo); setActiveAccordionItems([]); };
  const handleDeleteModelo = (id: string) => { setModelos(prev => prev.filter(m => m.id !== id)); if (id === editingModeloId) { setEditingModeloId(null); form.reset({ nombreModelo: "", descripcionModelo: "", factores: [] }); } };
  const handleCancelEditModelo = () => { setEditingModeloId(null); form.reset({ nombreModelo: "", descripcionModelo: "", factores: [] }); setActiveAccordionItems([]); };

  // --- Factor Modal & Submit ---
  const openFactorModal = (factor?: Factor, index?: number) => {
    if (factor && index !== undefined) {
      setEditingFactor(factor);
      setCurrentFactorIndex(index); 
      factorForm.reset(factor);
    } else {
      setEditingFactor(null);
      setCurrentFactorIndex(null);
      factorForm.reset({ nombreFactor: "", descripcionFactor: "", funcionSustantiva: undefined, caracteristicas: [] });
    }
    setIsFactorModalOpen(true);
  };

  const onSubmitFactor = (values: Factor) => {
    if (!editingModeloId) return;
    setModelos(prevModelos => prevModelos.map(modelo => {
      if (modelo.id === editingModeloId) {
        let updatedFactores;
        if (editingFactor !== null && currentFactorIndex !== null) { 
          updatedFactores = modelo.factores.map((f, idx) =>
            idx === currentFactorIndex ? { ...editingFactor, ...values } : f
          );
        } else { 
          updatedFactores = [...modelo.factores, { ...values, id: `f-${Date.now()}` }];
        }
        return { ...modelo, factores: updatedFactores };
      }
      return modelo;
    }));
    setIsFactorModalOpen(false);
    setEditingFactor(null);
    setCurrentFactorIndex(null);
  };

  const handleDeleteFactor = (factorIndex: number) => {
    if (!editingModeloId) return;
    setModelos(prevModelos => prevModelos.map(modelo => {
        if (modelo.id === editingModeloId) {
            const updatedFactores = modelo.factores.filter((_, idx) => idx !== factorIndex);
            return { ...modelo, factores: updatedFactores };
        }
        return modelo;
    }));
  };

  // --- Caracteristica Modal & Submit ---
  const openCaracteristicaModal = (factorIndex: number, caracteristica?: Caracteristica, caracteristicaIndex?: number) => {
    setCurrentCaracteristicaParentIndices({ factorIndex, caracteristicaIndex });
    if (caracteristica && caracteristicaIndex !== undefined) {
        setEditingCaracteristica(caracteristica);
        caracteristicaForm.reset(caracteristica);
    } else {
        setEditingCaracteristica(null);
        caracteristicaForm.reset({ nombreCaracteristica: "", descripcionCaracteristica: "", indicadores: [] });
    }
    setIsCaracteristicaModalOpen(true);
  };

  const onSubmitCaracteristica = (values: Caracteristica) => {
    if (!editingModeloId || !currentCaracteristicaParentIndices) return;
    const { factorIndex, caracteristicaIndex } = currentCaracteristicaParentIndices;

    setModelos(prevModelos => prevModelos.map(modelo => {
        if (modelo.id === editingModeloId) {
            const updatedFactores = modelo.factores.map((factor, fIdx) => {
                if (fIdx === factorIndex) {
                    let updatedCaracteristicas;
                    if (editingCaracteristica !== null && caracteristicaIndex !== undefined) { 
                        updatedCaracteristicas = factor.caracteristicas.map((c, idx) =>
                            idx === caracteristicaIndex ? { ...editingCaracteristica, ...values } : c
                        );
                    } else { 
                        updatedCaracteristicas = [...factor.caracteristicas, { ...values, id: `carac-${Date.now()}` }];
                    }
                    return { ...factor, caracteristicas: updatedCaracteristicas };
                }
                return factor;
            });
            return { ...modelo, factores: updatedFactores };
        }
        return modelo;
    }));
    setIsCaracteristicaModalOpen(false);
    setEditingCaracteristica(null);
  };

  const handleDeleteCaracteristica = (factorIndex: number, caracteristicaIndex: number) => {
    if (!editingModeloId) return;
    setModelos(prevModelos => prevModelos.map(modelo => {
        if (modelo.id === editingModeloId) {
            const updatedFactores = modelo.factores.map((factor, fIdx) => {
                if (fIdx === factorIndex) {
                    const updatedCaracteristicas = factor.caracteristicas.filter((_, idx) => idx !== caracteristicaIndex);
                    return { ...factor, caracteristicas: updatedCaracteristicas };
                }
                return factor;
            });
            return { ...modelo, factores: updatedFactores };
        }
        return modelo;
    }));
  };

  // --- Indicador Modal & Submit ---
  const openIndicadorModal = (factorIndex: number, caracteristicaIndex: number, indicador?: Indicador, indicadorIndex?: number) => {
    setCurrentIndicadorParentIndices({ factorIndex, caracteristicaIndex, indicadorIndex });
    if (indicador && indicadorIndex !== undefined) {
        setEditingIndicador(indicador);
        indicadorForm.reset(indicador);
    } else {
        setEditingIndicador(null);
        indicadorForm.reset({ nombreIndicador: "", descripcionIndicador: "", tipoIndicador: undefined, meta:"" });
    }
    setIsIndicadorModalOpen(true);
  };

  const onSubmitIndicador = (values: Indicador) => {
    if (!editingModeloId || !currentIndicadorParentIndices) return;
    const { factorIndex, caracteristicaIndex, indicadorIndex } = currentIndicadorParentIndices;

    setModelos(prevModelos => prevModelos.map(modelo => {
        if (modelo.id === editingModeloId) {
            const updatedFactores = modelo.factores.map((factor, fIdx) => {
                if (fIdx === factorIndex) {
                    const updatedCaracteristicas = factor.caracteristicas.map((carac, cIdx) => {
                        if (cIdx === caracteristicaIndex) {
                            let updatedIndicadores;
                            if (editingIndicador !== null && indicadorIndex !== undefined) { 
                                updatedIndicadores = carac.indicadores.map((ind, iIdx) =>
                                    iIdx === indicadorIndex ? { ...editingIndicador, ...values } : ind
                                );
                            } else { 
                                updatedIndicadores = [...carac.indicadores, { ...values, id: `ind-${Date.now()}` }];
                            }
                            return { ...carac, indicadores: updatedIndicadores };
                        }
                        return carac;
                    });
                    return { ...factor, caracteristicas: updatedCaracteristicas };
                }
                return factor;
            });
            return { ...modelo, factores: updatedFactores };
        }
        return modelo;
    }));
    setIsIndicadorModalOpen(false);
    setEditingIndicador(null);
  };

  const handleDeleteIndicador = (factorIndex: number, caracteristicaIndex: number, indicadorIndex: number) => {
     if (!editingModeloId) return;
      setModelos(prevModelos => prevModelos.map(modelo => {
          if (modelo.id === editingModeloId) {
              const updatedFactores = modelo.factores.map((factor, fIdx) => {
                  if (fIdx === factorIndex) {
                      const updatedCaracteristicas = factor.caracteristicas.map((carac, cIdx) => {
                          if (cIdx === caracteristicaIndex) {
                              const updatedIndicadores = carac.indicadores.filter((_, iIdx) => iIdx !== indicadorIndex);
                              return { ...carac, indicadores: updatedIndicadores };
                          }
                          return carac;
                      });
                      return { ...factor, caracteristicas: updatedCaracteristicas };
                  }
                  return factor;
              });
              return { ...modelo, factores: updatedFactores };
          }
          return modelo;
      }));
  };

  return (
    <div className="container pt-20">
      <h1 className="scroll-m-20 pb-2 text-3xl font-semibold tracking-tight transition-colors first:mt-0">Gestión de Modelos de Calidad y Acreditación</h1>
      <p className="leading-7 [&:not(:first-child)]:mt-6">Define y administra los modelos que se utilizarán para la evaluación.</p>

      {/* Formulario Modelo */}
      <div className="mt-8 mb-12 p-6 border rounded-lg bg-card shadow-sm">
        <h2 className="text-xl font-semibold mb-4">{editingModeloId ? "Editar Modelo de Calidad" : "Crear Nuevo Modelo de Calidad"}</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmitModelo)} className="space-y-6">
            <FormField control={form.control} name="nombreModelo" render={({ field }) => (<FormItem><FormLabel>Nombre del Modelo</FormLabel><FormControl><Input placeholder="Ej: Modelo Acreditación CNA 2024" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="descripcionModelo" render={({ field }) => (<FormItem><FormLabel>Descripción (Opcional)</FormLabel><FormControl><Textarea placeholder="Breve descripción del propósito o alcance del modelo" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="funcionSustantivaPrincipal" render={({ field }) => (
                <FormItem>
                  <FormLabel>Función Sustantiva Principal del Modelo (Opcional)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una función si aplica" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="--PLACEHOLDER--" disabled>Selecciona una función...</SelectItem>
                      {funcionesSustantivas.map(fs => (<SelectItem key={fs} value={fs}>{fs}</SelectItem>))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Indica si este modelo se enfoca principalmente en una función sustantiva.</FormDescription><FormMessage />
                </FormItem>
            )}/>
            <div className="flex justify-end gap-3">{editingModeloId && (<Button type="button" variant="outline" onClick={handleCancelEditModelo}>Cancelar Edición</Button>)}<Button type="submit">{editingModeloId ? "Guardar Cambios Modelo" : "Crear Modelo"}</Button></div>
          </form>
        </Form>
      </div>

      {/* Detalle del Modelo (Factores, Características, Indicadores) */}
       {selectedModelo && (
        <Card className="mt-8 mb-6">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2"><ListTree className="h-6 w-6 text-primary" /> Componentes del Modelo: {selectedModelo.nombreModelo}</CardTitle>
              <Button onClick={() => openFactorModal()} size="sm"><PlusCircle className="mr-2 h-4 w-4" />Añadir Factor</Button>
            </div>
             {selectedModelo.descripcionModelo && <CardDescription className="mt-1">{selectedModelo.descripcionModelo}</CardDescription>}
          </CardHeader>
          <CardContent>
            {selectedModelo.factores.length > 0 ? (
              <Accordion type="multiple" value={activeAccordionItems} onValueChange={setActiveAccordionItems} className="w-full">
                {selectedModelo.factores.map((factor, factorIdx) => (
                  <AccordionItem value={factor.id || `factor-${factorIdx}`} key={factor.id || `factor-${factorIdx}`} className="border rounded-md mb-3 shadow-sm bg-card">
                    <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 rounded-t-md text-left">
                        <div className="flex justify-between items-center w-full">
                            <span className="font-medium text-base flex items-center"><Layers className="mr-2 h-5 w-5 text-primary/80"/> {factor.nombreFactor} <Badge variant="outline" className="ml-3">{factor.funcionSustantiva}</Badge></span>
                            <div className="flex items-center gap-1">
                               <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); openFactorModal(factor, factorIdx); }}><FileEdit className="h-4 w-4"/></Button>
                               <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDeleteFactor(factorIdx); }}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 py-3 border-t">
                      {factor.descripcionFactor && <p className="text-sm text-muted-foreground mb-3">{factor.descripcionFactor}</p>}
                      <div className="ml-4">
                        <div className="flex justify-between items-center mb-2">
                           <h4 className="text-md font-semibold">Características</h4>
                           <Button variant="outline" size="sm" onClick={() => openCaracteristicaModal(factorIdx)}><PlusCircle className="mr-1 h-3 w-3"/>Añadir Característica</Button>
                        </div>
                        {factor.caracteristicas.length > 0 ? (
                            <Accordion type="multiple" className="space-y-2">
                                {factor.caracteristicas.map((carac, caracIdx) => (
                                <AccordionItem value={carac.id || `carac-${factorIdx}-${caracIdx}`} key={carac.id || `carac-${factorIdx}-${caracIdx}`} className="border rounded-md bg-background">
                                    <AccordionTrigger className="px-3 py-2 text-sm hover:bg-muted/30 rounded-t-md text-left">
                                        <div className="flex justify-between items-center w-full">
                                            <span className="font-medium flex items-center"><FileTextIcon className="mr-2 h-4 w-4 text-secondary-foreground/70"/>{carac.nombreCaracteristica}</span>
                                             <div className="flex items-center gap-1">
                                               <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); openCaracteristicaModal(factorIdx, carac, caracIdx); }}><FileEdit className="h-3 w-3"/></Button>
                                               <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDeleteCaracteristica(factorIdx, caracIdx); }}><Trash2 className="h-3 w-3 text-destructive"/></Button>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-3 py-2 border-t">
                                    {carac.descripcionCaracteristica && <p className="text-xs text-muted-foreground mb-2">{carac.descripcionCaracteristica}</p>}
                                    <div className="ml-4">
                                        <div className="flex justify-between items-center mb-1">
                                            <h5 className="text-sm font-semibold">Indicadores</h5>
                                            <Button variant="link" size="sm" onClick={() => openIndicadorModal(factorIdx, caracIdx)}><PlusCircle className="mr-1 h-3 w-3"/>Añadir Indicador</Button>
                                        </div>
                                        {carac.indicadores.length > 0 ? (
                                            <ul className="list-disc pl-5 space-y-1">
                                            {carac.indicadores.map((ind, indIdx) => (
                                                <li key={ind.id || `ind-${factorIdx}-${caracIdx}-${indIdx}`} className="text-xs flex justify-between items-center hover:bg-muted/20 p-1 rounded">
                                                   <div>
                                                        <Sigma className="inline mr-1 h-3 w-3 text-muted-foreground"/>
                                                        {ind.nombreIndicador}
                                                        {ind.tipoIndicador && <Badge variant="secondary" className="ml-2 text-[10px] px-1.5 py-0.5">{ind.tipoIndicador}</Badge>}
                                                        {ind.meta && <span className="text-muted-foreground text-[10px] ml-1">(Meta: {ind.meta})</span>}
                                                        {ind.descripcionIndicador && <p className="text-muted-foreground text-[10px] italic pl-3">{ind.descripcionIndicador}</p>}
                                                   </div>
                                                    <div className="flex items-center gap-0.5">
                                                       <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openIndicadorModal(factorIdx, caracIdx, ind, indIdx)} aria-label={`Editar indicador ${ind.nombreIndicador}`} title="Editar indicador"><FileEdit className="h-3 w-3"/></Button>
                                                       <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteIndicador(factorIdx, caracIdx, indIdx)} aria-label={`Eliminar indicador ${ind.nombreIndicador}`} title="Eliminar indicador"><Trash2 className="h-3 w-3 text-destructive"/></Button>
                                                    </div>
                                                </li>
                                            ))}
                                            </ul>
                                        ) : <p className="text-xs text-muted-foreground">No hay indicadores.</p>}
                                    </div>
                                    </AccordionContent>
                                </AccordionItem>
                                ))}
                            </Accordion>
                        ): <p className="text-sm text-muted-foreground">No hay características.</p>}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <p className="text-center text-muted-foreground">No hay factores definidos para este modelo.</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tabla de Modelos */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Modelos de Calidad Registrados</h2>
        <Table>
          <TableHeader><TableRow><TableHead>Nombre Modelo</TableHead><TableHead>Descripción</TableHead><TableHead>Función Principal</TableHead><TableHead className="text-center">Nº Factores</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
          <TableBody>
            {modelos.map((modelo) => (
              <TableRow key={modelo.id}>
                <TableCell>{modelo.nombreModelo}</TableCell><TableCell>{modelo.descripcionModelo || "-"}</TableCell><TableCell>{modelo.funcionSustantivaPrincipal || "General"}</TableCell>
                <TableCell className="text-center">{modelo.factores.length}</TableCell>
                <TableCell className="text-right space-x-1">
                  <Button variant="ghost" size="icon" onClick={() => handleEditModelo(modelo)} aria-label="Editar Modelo"><FileEdit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteModelo(modelo.id)} aria-label="Eliminar Modelo"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {modelos.length === 0 && <p className="text-center text-muted-foreground mt-4">No hay modelos registrados.</p>}
      </div>

       {/* Modal Factor */}
        <Dialog open={isFactorModalOpen} onOpenChange={setIsFactorModalOpen}>
            <DialogContent className="sm:max-w-lg">
            <DialogHeader><DialogTitle>{editingFactor ? "Editar Factor" : "Añadir Nuevo Factor"}</DialogTitle></DialogHeader>
            <Form {...factorForm}>
                <form onSubmit={factorForm.handleSubmit(onSubmitFactor)} className="space-y-4 py-2 pr-2 max-h-[70vh] overflow-y-auto">
                <FormField control={factorForm.control} name="nombreFactor" render={({ field }) => (<FormItem><FormLabel>Nombre del Factor</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={factorForm.control} name="funcionSustantiva" render={({ field }) => (
                    <FormItem><FormLabel>Función Sustantiva del Factor</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona una función..." /></SelectTrigger></FormControl>
                        <SelectContent><SelectItem value="--PLACEHOLDER--" disabled>Selecciona...</SelectItem>{funcionesSustantivas.map(fs => (<SelectItem key={fs} value={fs}>{fs}</SelectItem>))}</SelectContent>
                    </Select><FormMessage />
                    </FormItem>
                )}/>
                <FormField control={factorForm.control} name="descripcionFactor" render={({ field }) => (<FormItem><FormLabel>Descripción (Opcional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <DialogFooter><DialogClose asChild><Button type="button" variant="outline">Cancelar</Button></DialogClose><Button type="submit">{editingFactor ? "Guardar Cambios" : "Añadir Factor"}</Button></DialogFooter>
                </form>
            </Form>
            </DialogContent>
        </Dialog>

      {/* Modal Caracteristica */}
        <Dialog open={isCaracteristicaModalOpen} onOpenChange={setIsCaracteristicaModalOpen}>
            <DialogContent className="sm:max-w-lg">
            <DialogHeader><DialogTitle>{editingCaracteristica ? "Editar Característica" : "Añadir Nueva Característica"}</DialogTitle></DialogHeader>
            <Form {...caracteristicaForm}>
                <form onSubmit={caracteristicaForm.handleSubmit(onSubmitCaracteristica)} className="space-y-4 py-2 pr-2 max-h-[70vh] overflow-y-auto">
                <FormField control={caracteristicaForm.control} name="nombreCaracteristica" render={({ field }) => (<FormItem><FormLabel>Nombre Característica</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={caracteristicaForm.control} name="descripcionCaracteristica" render={({ field }) => (<FormItem><FormLabel>Descripción (Opcional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                <DialogFooter><DialogClose asChild><Button type="button" variant="outline">Cancelar</Button></DialogClose><Button type="submit">{editingCaracteristica ? "Guardar Cambios" : "Añadir Característica"}</Button></DialogFooter>
                </form>
            </Form>
            </DialogContent>
        </Dialog>

      {/* Modal Indicador */}
        <Dialog open={isIndicadorModalOpen} onOpenChange={setIsIndicadorModalOpen}>
            <DialogContent className="sm:max-w-lg">
            <DialogHeader><DialogTitle>{editingIndicador ? "Editar Indicador" : "Añadir Nuevo Indicador"}</DialogTitle></DialogHeader>
            <Form {...indicadorForm}>
                <form onSubmit={indicadorForm.handleSubmit(onSubmitIndicador)} className="space-y-4 py-2 pr-2 max-h-[70vh] overflow-y-auto">
                <FormField control={indicadorForm.control} name="nombreIndicador" render={({ field }) => (<FormItem><FormLabel>Nombre Indicador</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={indicadorForm.control} name="tipoIndicador" render={({ field }) => (
                    <FormItem><FormLabel>Tipo de Indicador</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "--PLACEHOLDER--"}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo..." /></SelectTrigger></FormControl>
                        <SelectContent>
                           <SelectItem value="--PLACEHOLDER--" disabled>Selecciona...</SelectItem>
                           <SelectItem value="Cuantitativo">Cuantitativo</SelectItem>
                           <SelectItem value="Cualitativo">Cualitativo</SelectItem>
                           <SelectItem value="Mixto">Mixto</SelectItem>
                        </SelectContent>
                    </Select><FormMessage />
                    </FormItem>
                )}/>
                <FormField control={indicadorForm.control} name="meta" render={({ field }) => (<FormItem><FormLabel>Meta (Opcional)</FormLabel><FormControl><Input {...field} /></FormControl><FormDescription>Ej: "80%", "4.0/5.0", "Cumplimiento del 100%"</FormDescription><FormMessage /></FormItem>)} />
                <FormField control={indicadorForm.control} name="descripcionIndicador" render={({ field }) => (<FormItem><FormLabel>Descripción Detallada (Opcional)</FormLabel><FormControl><Textarea {...field} placeholder="Cómo se mide, fuente de datos, etc."/></FormControl><FormMessage /></FormItem>)} />
                <DialogFooter><DialogClose asChild><Button type="button" variant="outline">Cancelar</Button></DialogClose><Button type="submit">{editingIndicador ? "Guardar Cambios" : "Añadir Indicador"}</Button></DialogFooter>
                </form>
            </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
};

export default GestionModelosPage;
    