"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react"; // Import React
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose,
    DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import type { Subject } from "../types"; // Import Subject type

const subjectSchema = z.object({
  codigo: z.string().min(1, "El código es requerido."),
  nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres."),
  creditos: z.coerce.number().int().min(0, "Los créditos deben ser 0 o más."), // Use coerce for number conversion
  semestre: z.coerce.number().int().min(1, "El semestre debe ser 1 o más."), // Use coerce for number conversion
});

interface SubjectFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: SubjectFormData) => void;
  initialData?: Subject | null; // Subject being edited or null for new
}

export type SubjectFormData = z.infer<typeof subjectSchema>;

export function SubjectForm({ isOpen, onOpenChange, onSubmit, initialData }: SubjectFormProps) {
  const form = useForm<SubjectFormData>({
    resolver: zodResolver(subjectSchema),
    defaultValues: initialData
      ? {
          codigo: initialData.codigo,
          nombre: initialData.nombre,
          creditos: initialData.creditos,
          semestre: initialData.semestre,
        }
      : {
          codigo: "",
          nombre: "",
          creditos: 0,
          semestre: 1,
        },
  });

  // Reset form when initialData changes (e.g., when opening for edit)
  React.useEffect(() => {
    if (initialData) {
      form.reset({
        codigo: initialData.codigo,
        nombre: initialData.nombre,
        creditos: initialData.creditos,
        semestre: initialData.semestre,
      });
    } else {
       form.reset({
          codigo: "",
          nombre: "",
          creditos: 0,
          semestre: 1,
        });
    }
  }, [initialData, form]);


  const handleFormSubmit = (values: SubjectFormData) => {
    onSubmit(values);
    onOpenChange(false); // Close dialog on submit
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{initialData ? "Editar Materia" : "Añadir Nueva Materia"}</DialogTitle>
          <DialogDescription>
             {initialData ? "Modifica los detalles de la materia." : "Completa los detalles de la nueva materia."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="codigo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: MAT101" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre Materia</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Cálculo Integral" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                   control={form.control}
                   name="creditos"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Créditos</FormLabel>
                       <FormControl>
                          <Input type="number" min="0" {...field} />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
                <FormField
                  control={form.control}
                  name="semestre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Semestre</FormLabel>
                      <FormControl>
                         <Input type="number" min="1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
             <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="secondary">
                        Cancelar
                    </Button>
                </DialogClose>
                <Button type="submit">{initialData ? "Guardar Cambios" : "Añadir Materia"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
