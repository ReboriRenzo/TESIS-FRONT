import { z } from "zod";
import { FormConfig } from "./types";
import { obtenerTodosLosModelos } from "@/lib/funciones/modelo";
import { obtenerTodosLosColores } from "@/lib/funciones/color";
import { obtenerTodosLosEstados } from "@/lib/funciones/estados";
import { obtenerTodosLosProveedores } from "@/lib/funciones/proveedores";

export const vehiculoConfig = async (): Promise<FormConfig> => {
  const [modelos, colores, estados, proveedores] = await Promise.all([
    obtenerTodosLosModelos(),
    obtenerTodosLosColores(),
    obtenerTodosLosEstados(),
    obtenerTodosLosProveedores()
  ]);

  const modeloOptions = modelos.map(m => ({ label: m.Nombre, value: String(m.ID) }));
  const colorOptions = colores.map(c => ({ label: c.Nombre, value: String(c.ID) }));
  const estadoOptions = estados.map(e => ({ label: e.Nombre, value: String(e.ID) }));
  const proveedorOptions = proveedores.map(p => ({ label: p.Nombre, value: String(p.ID) }));

  const schema = z.object({
    ID_Modelo: z.string().min(1, "Seleccione un modelo"),
    Kilometraje: z.preprocess(val => Number(val), z.number().nonnegative()),
    Precio_De_Compra: z.preprocess(val => Number(val), z.number().nonnegative()),
    Precio_De_Venta: z.preprocess(val => Number(val), z.number().nonnegative()),
    ID_Estado: z.string().min(1, "Seleccione un estado"),
    Fecha_De_Ingreso: z.string().min(1, "La fecha de ingreso es obligatoria").transform((val) => new Date(val)),
    ID_Color: z.string().min(1, "Seleccione un color"),
    ID_Proveedor: z.string().min(1, "Seleccione un proveedor"),
    Patente: z.string().min(1, "La patente es obligatoria").max(10, "La patente no puede tener más de 10 caracteres")
  });

  return {
    title: "Crear Vehículo",
    description: "Complete los datos del vehículo",
    submitText: "Guardar Vehículo",
    schema,
    fields: [
      { name: "ID_Modelo", label: "Modelo", type: "select", options: modeloOptions, required: true },
      { name: "Patente", label: "Patente", type: "text", required: true },
      { name: "Kilometraje", label: "Kilometraje", type: "number", required: true },
      { name: "Precio_De_Compra", label: "Precio de compra", type: "number", required: true },
      { name: "Precio_De_Venta", label: "Precio de venta", type: "number", required: true },
      { name: "ID_Estado", label: "Estado", type: "select", options: estadoOptions, required: true },
      { name: "Fecha_De_Ingreso", label: "Fecha de ingreso", type: "date", required: true },
      { name: "ID_Color", label: "Color", type: "select", options: colorOptions, required: true },
      { name: "ID_Proveedor", label: "Proveedores", type: "select", options: proveedorOptions, required: true },
    ],
  };
};
