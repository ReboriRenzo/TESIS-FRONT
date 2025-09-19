'use client';

import { z } from "zod";
import { FormConfig } from "./types";

// Configuración para el formulario de vehiculo
export const vehiculoConfig: FormConfig = {
  title: "Crear Vehiculo",
  submitText: "Crear",
  description: "Ingresa los datos del vehiculo",
  fields: [
    {
      name: "nombre",
      type: "text",
      label: "Nombre del vehiculo",
      required: true,
      validation: z.string().min(1, "El nombre del vehiculo debe tener al menos 1 caracter")
    }
  ],
  schema: z.object({
    nombre: z.string().min(1, "El nombre del vehiculo debe tener al menos 1 caracter")
  })
};