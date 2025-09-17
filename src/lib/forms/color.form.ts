'use client';

import { z } from "zod";
import { FormConfig } from "./types";

// Configuración para el formulario de login
export const colorConfig: FormConfig = {
  title: "Crear Color",
  submitText: "Crear",
  description: "Ingresa los datos del color",
  fields: [
    {
      name: "nombre",
      type: "text",
      label: "Nombre del color",
      required: true,
      validation: z.string().min(3, "El nombre del color debe tener al menos 3 caracteres")
    }
  ],
  schema: z.object({
    nombre: z.string().min(3, "El nombre del color debe tener al menos 3 caracteres")
  })
};