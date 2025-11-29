'use client';
import { z } from "zod";
import { FormConfig, FieldOption } from "./types";
import { obtenerTodasLasMarcas } from "@/lib/funciones/marca";


export const modeloConfig = async (): Promise<FormConfig> => {
  const marcas = await obtenerTodasLasMarcas();
  const marcaOptions: FieldOption[] = marcas.map(m => ({
    label: m.Nombre,
    value: String(m.ID),
  }));

  const booleanTransform = z.preprocess(
    (val) => val === "true" || val === true,
    z.boolean()
  );

  const schema = z.object({
    Nombre: z.string().min(1, "El nombre es requerido"),
    // 🟢 CORRECCIÓN: Quitamos el objeto de configuración que causaba el error de tipos.
    // z.coerce.date() por defecto marcará error si el valor no es una fecha válida.
    Año: z.coerce.date(), 
    ID_Marca: z.string().min(1, "Seleccione una marca"),
    Transmision: booleanTransform,
    Tipo_Motor: booleanTransform,
    Cilindrada: z.preprocess((val) => Number(val), z.number().nonnegative()),
    Frenos_Delanteros: booleanTransform,
    Frenos_Traseros: booleanTransform,
    Suspencion_Delantera: booleanTransform,
    Suspencion_Trasera: booleanTransform,
    Capacidad_Tanque_Litros: z.preprocess((val) => Number(val), z.number().nonnegative()),
    Cantidad_Puertas: z.preprocess((val) => Number(val), z.number().int().nonnegative()),
    Traccion: booleanTransform,
  });

  return {
    title: "Crear Modelo",
    description: "Complete los datos del modelo",
    submitText: "Guardar Modelo",
    schema,
    fields: [
      { name: "Nombre", label: "Nombre", type: "text", required: true },
      { name: "Año", label: "Año (YYYY)", type: "date", required: true },
      { name: "ID_Marca", label: "Marca", type: "select", options: marcaOptions, required: true },

      {
        name: "Transmision",
        label: "Transmisión automática?",
        type: "radio",
        options: [
          { label: "Sí", value: "true" },
          { label: "No", value: "false" }
        ],
        required: true
      },
      {
        name: "Tipo_Motor",
        label: "Tipo de motor (Diesel/Nafta)",
        type: "radio",
        options: [
          { label: "Diesel", value: "true" },
          { label: "Nafta", value: "false" }
        ],
        required: true
      },
      { name: "Cilindrada", label: "Cilindrada (cc)", type: "number", required: true },
      {
        name: "Frenos_Delanteros",
        label: "Frenos delanteros ABS?",
        type: "radio",
        options: [
          { label: "Sí", value: "true" },
          { label: "No", value: "false" }
        ],
        required: true
      },
      {
        name: "Frenos_Traseros",
        label: "Frenos traseros ABS?",
        type: "radio",
        options: [
          { label: "Sí", value: "true" },
          { label: "No", value: "false" }
        ],
        required: true
      },
      {
        name: "Suspencion_Delantera",
        label: "Suspensión delantera independiente?",
        type: "radio",
        options: [
          { label: "Sí", value: "true" },
          { label: "No", value: "false" }
        ],
        required: true
      },
      {
        name: "Suspension_Trasera", // Nota: Corregí el typo en el nombre del campo si en la BD es con 's'
        label: "Suspensión trasera independiente?",
        type: "radio",
        options: [
          { label: "Sí", value: "true" },
          { label: "No", value: "false" }
        ],
        required: true
      },
      { name: "Capacidad_Tanque_Litros", label: "Capacidad tanque (litros)", type: "number", required: true },
      { name: "Cantidad_Puertas", label: "Cantidad de puertas", type: "number", required: true },
      {
        name: "Traccion",
        label: "Tipo de Traccion?",
        type: "radio",
        options: [
          { label: "Delnatera", value: "true" },
          { label: "Trasera", value: "false" }
        ],
        required: true
      },
    ],
  };
};