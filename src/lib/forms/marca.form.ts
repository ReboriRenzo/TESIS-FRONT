'use client';

import { z } from "zod";
import { FormConfig } from "./types";

// Configuración para el formulario de marca
export const marcaConfig: FormConfig = {
  title: "Crear Marca",
  submitText: "Crear",
  description: "Ingresa el nombre de la marca",
  fields: [
    {
      name: "nombre",
      type: "text",
      label: "Nombre de la marca",
      required: true,
      validation: z.string().min(1, "El nombre de la marca debe tener al menos 1 caracteres")
    }
  ],
  schema: z.object({
    nombre: z.string().min(1, "El nombre de la marca debe tener al menos 1 caracteres")
  })
};