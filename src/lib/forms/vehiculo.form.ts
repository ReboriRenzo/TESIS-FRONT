import { z } from "zod";
import { FormConfig } from "./types";
import { obtenerTodosLosModelos, obtenerModelosPorMarca } from "@/lib/funciones/modelo";
import { obtenerTodosLosColores } from "@/lib/funciones/color";
import { obtenerTodosLosEstados } from "@/lib/funciones/estados";
import { obtenerTodosLosProveedores } from "@/lib/funciones/proveedores";
import { obtenerTodasLasMarcas } from "@/lib/funciones/marca";

export const vehiculoConfig = async (): Promise<FormConfig> => {
  const [marcas, colores, estados, proveedores] = await Promise.all([
    obtenerTodasLasMarcas(),
    obtenerTodosLosColores(),
    obtenerTodosLosEstados(),
    obtenerTodosLosProveedores()
  ]);

  const marcaOptions = marcas.map(m => ({ label: m.Nombre, value: String(m.ID) }));
  const colorOptions = colores.map(c => ({ label: c.Nombre, value: String(c.ID) }));
  const estadoOptions = estados.map(e => ({ label: e.Nombre, value: String(e.ID) }));
  const proveedorOptions = proveedores.map(p => ({ label: p.Nombre, value: String(p.ID) }));

  // Encontrar el estado "Iniciado" (ID 6)
  const estadoIniciado = estados.find(e => e.ID === 6);
  const estadoIniciadoId = estadoIniciado ? String(estadoIniciado.ID) : "6";

  // Generar opciones de años (últimos 50 años hasta el año actual)
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 50;
  const yearOptions = Array.from({ length: 51 }, (_, i) => {
    const year = startYear + i;
    return { label: String(year), value: String(year) };
  }).reverse();

  const schema = z.object({
    ID_Marca: z.string().min(1, "Seleccione una marca"),
    ID_Modelo: z.string().min(1, "Seleccione un modelo"),
    Kilometraje: z.preprocess(val => Number(val), z.number().nonnegative()),
    Precio_De_Compra: z.preprocess(val => Number(val), z.number().nonnegative()),
    Precio_De_Venta: z.preprocess(val => Number(val), z.number().nonnegative()),
    ID_Estado: z.string().default(estadoIniciadoId),
    Año_Ingreso: z.string().min(1, "Seleccione el año de ingreso").transform((val) => {
      // Crear una fecha con el año seleccionado (1 de enero de ese año)
      return new Date(Number(val), 0, 1);
    }),
    ID_Color: z.string().min(1, "Seleccione un color"),
    ID_Proveedor: z.string().min(1, "Seleccione un proveedor"),
    Patente: z.string().min(1, "La patente es obligatoria").max(10, "La patente no puede tener más de 10 caracteres")
  }).transform((data) => {
    // Eliminar ID_Marca del objeto final y renombrar Año_Ingreso a Fecha_De_Ingreso
    const { ID_Marca, Año_Ingreso, ...rest } = data;
    return {
      ...rest,
      Fecha_De_Ingreso: Año_Ingreso,
      ID_Estado: Number(rest.ID_Estado)
    };
  });

  return {
    title: "Crear Vehículo",
    description: "Complete los datos del vehículo",
    submitText: "Guardar Vehículo",
    schema,
    fields: [
      { 
        name: "ID_Marca", 
        label: "Marca", 
        type: "select", 
        options: marcaOptions, 
        required: true 
      },
      { 
        name: "ID_Modelo", 
        label: "Modelo", 
        type: "select", 
        options: [], 
        required: true, 
        dependsOn: "ID_Marca",
        loadOptions: async (marcaId: string) => {
          if (!marcaId) return [];
          const modelos = await obtenerModelosPorMarca(Number(marcaId));
          return modelos.map(m => ({ label: m.Nombre, value: String(m.ID) }));
        }
      },
      { name: "Patente", label: "Patente", type: "text", required: true },
      { name: "Kilometraje", label: "Kilometraje", type: "number", required: true },
      { name: "Precio_De_Compra", label: "Precio de compra", type: "number", required: true },
      { name: "Precio_De_Venta", label: "Precio de venta", type: "number", required: true },
      { name: "ID_Estado", label: "Estado", type: "select", options: estadoOptions, required: true, defaultValue: estadoIniciadoId, disabled: true },
      { name: "Año_Ingreso", label: "Año del Vehículo", type: "select", options: yearOptions, required: true },
      { name: "ID_Color", label: "Color", type: "select", options: colorOptions, required: true },
      { name: "ID_Proveedor", label: "Proveedor o Consignador", type: "select", options: proveedorOptions, required: true },
    ],
  };
};
