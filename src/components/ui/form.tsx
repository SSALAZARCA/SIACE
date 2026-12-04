
"use client";
import type * as LabelPrimitive from "@radix-ui/react-label";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";
import {
  Controller,
  ControllerProps,
  FieldPath,
  FieldValues,
  FormProvider,
  useFormContext,
  ControllerRenderProps,
  ControllerFieldState,
  UseFormStateReturn
} from "react-hook-form";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// --- FormProvider ---
const Form = FormProvider;

// --- Form Field Context ---
type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue
);

// --- Form Item Context ---
type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue
);

// --- FormField Component ---
// Define props for FormField, extending ControllerProps
export interface FormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> extends Omit<ControllerProps<TFieldValues, TName>, 'render'> {
  render: (props: {
    field: ControllerRenderProps<TFieldValues, TName>;
    fieldState: ControllerFieldState;
    formState: UseFormStateReturn<TFieldValues>;
  }) => React.ReactElement;
}


const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  name,
  control,
  render: userRender, // Renamed to avoid conflict
  ...props
}: FormFieldProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name }}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState, formState }) => {
          // Call the user's render prop
          return userRender({ // Use the renamed userRender prop
            field,
            fieldState,
            formState,
          });
        }}
        {...props} // Pass down other props (like 'rules' if any) to Controller
      />
    </FormFieldContext.Provider>
  );
};
FormField.displayName = "FormField";


// --- useFormField Hook ---
const useFormField = () => {
	const fieldContext = React.useContext(FormFieldContext)
	const itemContext = React.useContext(FormItemContext)
	const form = useFormContext() 

	if (!form && !fieldContext) { // Adjusted condition to allow use outside FormField if direct context is not needed or for custom setup
		// This check is primarily for components like FormLabel, FormMessage etc.
		// If 'form' is not available, it means not inside <Form>
		// If 'fieldContext' is not available, it means not inside <FormField>
		// Depending on the component, one or both might be an error.
		// For FormLabel, FormMessage, etc., 'fieldContext' is essential.
		if (!fieldContext) {
		  throw new Error("useFormField (or components like FormLabel, FormMessage) should be used within <FormField>");
		}
		// If only `form` is missing, it might be a more specific error or intentional setup,
		// but components like FormLabel won't get `formItemId` correctly without `itemContext`.
	  }
	
	if (!form) {
	  throw new Error("useFormField should be used within a <Form>")
	}
  
	const { getFieldState, formState, } = form

  if (!fieldContext) {
		throw new Error("useFormField should be used within <FormField>")
	}
  
	const fieldState = getFieldState(fieldContext.name, formState)

	const { id } = itemContext

	return {
		id,
		name: fieldContext.name,
		formItemId: `${id}-form-item`,
		formDescriptionId: `${id}-form-item-description`,
		formMessageId: `${id}-form-item-message`,
		...fieldState,
	}
}


// --- FormItem Component ---
const FormItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const id = React.useId(); 

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn("space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  );
});
FormItem.displayName = "FormItem";

// --- FormLabel Component ---
const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => {
  const { error, formItemId } = useFormField(); 

  return (
    <Label
      ref={ref}
      className={cn(error && "text-destructive", className)}
      htmlFor={formItemId} 
      {...props}
    />
  );
});
FormLabel.displayName = "FormLabel";

// --- FormControl Component ---
const FormControl = React.forwardRef<
  React.ElementRef<typeof Slot>,
  React.ComponentPropsWithoutRef<typeof Slot>
>(({ children, ...props }, ref) => { // children prop added here
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();

  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    >
      {/* Ensure children are passed through */}
      <div>{children}</div>
    </Slot>
  );
});
FormControl.displayName = "FormControl";


// --- FormDescription Component ---
const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField(); 

  return (
    <p
      ref={ref}
      id={formDescriptionId} 
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
});
FormDescription.displayName = "FormDescription";

// --- FormMessage Component ---
const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField(); 
  const body = error ? String(error?.message) : children; 

  if (!body) {
    return null; 
  }

  return (
    <p
      ref={ref}
      id={formMessageId} 
      className={cn("text-sm font-medium text-destructive", className)}
      {...props}
    >
      {body}
    </p>
  );
});
FormMessage.displayName = "FormMessage";

// Export all components
export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};
