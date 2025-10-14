'use client';

import { z } from "zod";
import { FormConfig } from "./types"; 

// Esquema de validación
export const marcaSchema = z.object({
  Nombre: z.string().min(1, "El nombre es requerido"),
});

// Configuración del formulario
export const marcaConfig = async (): Promise<FormConfig> => {

  
  return {
    title: "Crear Marca",
    description: "Ingrese el nombre de la nueva marca",
    submitText: "Guardar Marca",
    schema: marcaSchema,
    fields: [
      { name: "Nombre", label: "Nombre", type: "text", required: true }
    ],
  };
};
