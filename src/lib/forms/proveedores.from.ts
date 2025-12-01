'use client';

import { z } from "zod";
import { FormConfig } from "./types";

export const proveedorConfig: FormConfig = {
  title: "Registrar Proveedor",
  description: "Complete los datos del proveedor",
  submitText: "Guardar Proveedor",
  schema: z.object({
    Nombre: z.string()
      .min(2, "El nombre es obligatorio")
      .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre solo puede contener letras y espacios"),
    Telefono: z.preprocess(val => Number(val), z.number().positive("Teléfono inválido")),
    Direccion: z.string().min(2, "La dirección es obligatoria"),
    Email: z.string().email("Email inválido"),
  }),
  fields: [
    { 
      name: "Nombre", 
      label: "Nombre", 
      type: "text", 
      required: true,
      allowNumbers: false, // No permitir números
      allowSpecialChars: false // No permitir caracteres especiales
    },
    { name: "Telefono", label: "Teléfono", type: "number", required: true },
    { name: "Direccion", label: "Dirección", type: "text", required: true },
    { name: "Email", label: "Email", type: "email", required: true },
  ]
};
