import { z } from "zod";

export type FieldType = 
  | 'text'
  | 'textarea'
  | 'number'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'radio'
  | 'date'
  | 'time'
  | 'datetime'
  | 'file'
  | 'image'
  | 'image-upload'
  | 'keyValue'
  | 'tag-input'
  | 'password'
  | 'email'
  | 'color'
  | 'group'

export interface FieldOption {
  value: string;
  label: string;
}

export interface Field {
  name: string;
  type: FieldType;
  label: string;
  required?: boolean;
  minLength?: number;
  options?: FieldOption[];
  defaultValue?: string | number | boolean | string[];
  validation?: z.ZodTypeAny;
  description?: string;
  maxImages?: number;
  accept?: string;
  onChange?: (value: any) => void;
  disabled?: boolean;
  fields?: Field[];
  readOnly?: boolean;
  dependsOn?: string; // Campo del que depende este campo
  loadOptions?: (dependentValue: string) => Promise<FieldOption[]>; // Función para cargar opciones dinámicamente
  allowNumbers?: boolean; // Si es false, no permite números en la entrada
  allowSpecialChars?: boolean; // Si es false, no permite caracteres especiales
  allowDecimals?: boolean; // Si es true, permite decimales en campos numéricos
  step?: string; // Step para campos numéricos (ej: "0.1" para decimales)
}

export interface FormConfig {
  title: string;
  submitText: string;
  description?: string;
  fields: Field[];
  schema: z.ZodTypeAny;
  defaultValues?: Record<string, any>;
} 