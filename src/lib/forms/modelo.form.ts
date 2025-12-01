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

  // Generar opciones de años (últimos 50 años hasta el año actual)
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 50;
  const yearOptions = Array.from({ length: 51 }, (_, i) => {
    const year = startYear + i;
    return { label: String(year), value: String(year) };
  }).reverse();

  const schema = z.object({
    Nombre: z.string()
      .min(1, "El nombre es requerido")
      .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]+$/, "El nombre no puede contener caracteres especiales"),
    Año: z.string().min(1, "Seleccione un año").transform((val) => {
      // Crear una fecha con el año seleccionado (1 de enero de ese año) usando UTC
      // para evitar problemas de zona horaria
      const año = Number(val);
      return new Date(Date.UTC(año, 0, 1));
    }), 
    ID_Marca: z.string().min(1, "Seleccione una marca"),
    Transmision: booleanTransform,
    Tipo_Motor: booleanTransform,
    Cilindrada: z.preprocess((val) => {
      // Permitir números con punto decimal
      const num = typeof val === 'string' ? parseFloat(val.replace(',', '.')) : Number(val);
      return isNaN(num) ? 0 : num;
    }, z.number().nonnegative()),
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
      { 
        name: "Nombre", 
        label: "Nombre", 
        type: "text", 
        required: true,
        allowSpecialChars: false // Bloquear caracteres especiales
      },
      { 
        name: "Año", 
        label: "Año", 
        type: "select", 
        options: yearOptions, 
        required: true 
      },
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
      { 
        name: "Cilindrada", 
        label: "Cilindrada (cc)", 
        type: "number", 
        required: true,
        step: "0.1", // Permitir decimales
        allowDecimals: true
      },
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