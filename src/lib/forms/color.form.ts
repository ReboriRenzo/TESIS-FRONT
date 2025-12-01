'use client';

import { z } from "zod";
import { FormConfig } from "./types";

// Colores predeterminados comunes
export const coloresPredeterminados = [
  { label: "Negro", value: "NEGRO", hex: "#000000" },
  { label: "Blanco", value: "BLANCO", hex: "#FFFFFF" },
  { label: "Rojo", value: "ROJO", hex: "#FF0000" },
  { label: "Azul", value: "AZUL", hex: "#0000FF" },
  { label: "Verde", value: "VERDE", hex: "#008000" },
  { label: "Amarillo", value: "AMARILLO", hex: "#FFFF00" },
  { label: "Gris", value: "GRIS", hex: "#808080" },
  { label: "Plateado", value: "PLATEADO", hex: "#C0C0C0" },
  { label: "Dorado", value: "DORADO", hex: "#FFD700" },
  { label: "Naranja", value: "NARANJA", hex: "#FFA500" },
  { label: "Marrón", value: "MARRÓN", hex: "#A52A2A" },
  { label: "Beige", value: "BEIGE", hex: "#F5F5DC" },
  { label: "Rosa", value: "ROSA", hex: "#FFC0CB" },
  { label: "Violeta", value: "VIOLETA", hex: "#8B00FF" },
  { label: "Turquesa", value: "TURQUESA", hex: "#40E0D0" },
  { label: "Bordeaux", value: "BORDEAUX", hex: "#800020" },
  { label: "Verde Oscuro", value: "VERDE OSCURO", hex: "#006400" },
  { label: "Azul Marino", value: "AZUL MARINO", hex: "#000080" },
];

// Configuración para el formulario de colores
export const colorConfig: FormConfig = {
  title: "Crear Color",
  submitText: "Crear",
  description: "Selecciona un color predeterminado o elige uno personalizado",
  fields: [
    {
      name: "ColorPredeterminado",
      type: "select",
      label: "Color predeterminado",
      required: false,
      options: coloresPredeterminados.map(c => ({ label: c.label, value: c.value })),
      description: "Opcional: Selecciona un color de la lista (se llenará automáticamente el nombre)"
    },
    {
      name: "ColorPersonalizado",
      type: "color",
      label: "Color personalizado",
      required: false,
      defaultValue: "#000000",
      description: "Opcional: Elige un color personalizado con el selector"
    },
    {
      name: "Nombre",
      type: "text",
      label: "Nombre del color",
      required: true,
      allowNumbers: false,
      validation: z.string()
        .min(3, "El nombre del color debe tener al menos 3 caracteres")
        .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre del color solo puede contener letras y espacios")
    }
  ],
  schema: z.object({
    ColorPredeterminado: z.string().optional(),
    ColorPersonalizado: z.string().optional(),
    Nombre: z.string()
      .min(3, "El nombre del color debe tener al menos 3 caracteres")
      .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre del color solo puede contener letras y espacios")
  }).transform((data) => {
    // Si se seleccionó un color predeterminado, usar ese nombre
    // Si no, usar el nombre ingresado manualmente
    const nombreFinal = data.ColorPredeterminado || data.Nombre;
    return {
      Nombre: nombreFinal.toUpperCase()
    };
  })
};