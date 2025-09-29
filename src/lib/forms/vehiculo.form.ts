'use client';

import { z } from "zod";
import { FormConfig } from "./types";
import { obtenerTodosLosModelos } from "@/lib/funciones/modelo";
import { obtenerTodasLasMarcas } from "@/lib/funciones/marca";

export const vehiculoConfig = async (): Promise<FormConfig> => {
  const modelos = await obtenerTodosLosModelos();
  const modeloOptions = modelos.map(m => ({
    label: m.Nombre,
    value: String(m.ID)
  }));

  const schema = z.object({
    ID_Modelo: z.string().min(1, "Seleccione un modelo"),
    Kilometraje: z.preprocess(val => Number(val), z.number().nonnegative()),
    Precio_De_Compra: z.preprocess(val => Number(val), z.number().nonnegative()),
    Precio_De_Venta: z.preprocess(val => Number(val), z.number().nonnegative()),
    ID_Estado: z.number(),
    Fecha_De_Ingreso: z.date(),
    Tipo_De_Combustible: z.boolean(),
    ID_Color: z.number(),
    ID_Proveedor: z.number()
  });

  return {
    title: "Crear Vehículo",
    description: "Complete los datos del vehículo",
    submitText: "Guardar Vehículo",
    schema,
    fields: [
      { name: "ID_Modelo", label: "Modelo", type: "select", options: modeloOptions, required: true },
      { name: "Kilometraje", label: "Kilometraje", type: "number", required: true },
      { name: "Precio_De_Compra", label: "Precio de compra", type: "number", required: true },
      { name: "Precio_De_Venta", label: "Precio de venta", type: "number", required: true },
      { name: "ID_Estado", label: "Estado", type: "number", required: true },
      { name: "Fecha_De_Ingreso", label: "Fecha de ingreso", type: "date", required: true },
      { name: "Tipo_De_Combustible", label: "Tipo de combustible", type: "radio",
        options: [
          { label: "Nafta", value: "true" },
          { label: "Diesel", value: "false" }
        ]
      },
      { name: "ID_Color", label: "Color", type: "number", required: true },
      { name: "ID_Proveedor", label: "Proveedor", type: "number", required: true },
    ]
  };
};
