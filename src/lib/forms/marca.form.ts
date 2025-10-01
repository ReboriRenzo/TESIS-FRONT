'use client';

import { z } from "zod";
import { FormConfig } from "./types"; 
import { obtenerTodasLasMarcas } from "@/lib/funciones/marca";

// Esquema de validación
export const marcaSchema = z.object({
  Nombre: z.string().min(1, "El nombre es requerido"),
});

// Configuración del formulario
export const marcaConfig = async (): Promise<FormConfig> => {
  const marcasExistentes = await obtenerTodasLasMarcas();

  const marcaOptions = marcasExistentes.map(m => ({
    label: m.Nombre,
    value: String(m.ID),
  }));

  return {
    title: "Crear Marca",
    description: "Ingrese el nombre de la nueva marca",
    submitText: "Guardar Marca",
    schema: marcaSchema,
    fields: [
      { name: "Nombre", label: "Nombre", type: "text", required: true },
      {
        name: "ListadoMarcas",
        label: "Marcas existentes",
        type: "select",
        options: marcaOptions,
        required: false,
      },
    ],
  };
};
