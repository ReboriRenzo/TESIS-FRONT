'use client';

import { z } from "zod";
import { FormConfig } from "./types"; 

// Esquema de validación
export const marcaSchema = z.object({
  Nombre: z.string()
    .min(1, "El nombre es requerido")
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre de la marca solo puede contener letras y espacios"),
});

// Configuración del formulario
export const marcaConfig = async (): Promise<FormConfig> => {

  
  return {
    title: "Crear Marca",
    description: "Ingrese el nombre de la nueva marca",
    submitText: "Guardar Marca",
    schema: marcaSchema,
    fields: [
      { 
        name: "Nombre", 
        label: "Nombre", 
        type: "text", 
        required: true,
        allowNumbers: false, // No permitir números
        allowSpecialChars: false // No permitir caracteres especiales
      }
    ],
  };
};
