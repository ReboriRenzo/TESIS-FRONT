import { z } from "zod";
import { FormConfig } from "./types";

export const clienteConfig: FormConfig = {
  title: "Crear Cliente",
  description: "Complete los datos del cliente",
  submitText: "Guardar Cliente",
  schema: z.object({
  Nombre: z.string()
    .min(1, "El nombre es obligatorio")
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre solo puede contener letras y espacios"),
  Apellido: z.string()
    .min(1, "El apellido es obligatorio")
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El apellido solo puede contener letras y espacios"),
  DNI: z.string()
    .min(1, "El DNI es obligatorio")
    .regex(/^[0-9]+$/, "El DNI solo puede contener números"),
  Telefono: z.preprocess(val => Number(val), z.number().nonnegative("El teléfono no puede ser negativo")),
  Direccion: z.string().min(1, "La dirección es obligatoria"),
  Email: z.string().email("Debe ser un email válido"),
}),

  fields: [
    { 
      name: "Nombre", 
      label: "Nombre", 
      type: "text", 
      required: true,
      allowNumbers: false,
      allowSpecialChars: false
    },
    { 
      name: "Apellido", 
      label: "Apellido", 
      type: "text", 
      required: true,
      allowNumbers: false,
      allowSpecialChars: false
    },
    { 
      name: "DNI", 
      label: "DNI", 
      type: "text", 
      required: true,
      allowNumbers: true,
      allowSpecialChars: false
    },
    { name: "Telefono", label: "Teléfono", type: "number", required: true },
    { name: "Direccion", label: "Dirección", type: "text", required: true },
    { name: "Email", label: "Email", type: "email", required: true },
  ],
};
