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
      name: "Nombre",
      type: "text",
      label: "Nombre del color",
      required: true,
      allowNumbers: false, // No permitir números
      validation: z.string()
        .min(3, "El nombre del color debe tener al menos 3 caracteres")
        .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre del color solo puede contener letras y espacios")
    }
  ],
  schema: z.object({
    Nombre: z.string()
      .min(3, "El nombre del color debe tener al menos 3 caracteres")
      .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre del color solo puede contener letras y espacios")
  })
};