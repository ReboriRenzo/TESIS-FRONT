import { z } from "zod";
import { FormConfig } from "../types";

export const seguridadSuspensionConfig: FormConfig = {
  title: "Evaluación de Seguridad Activa y Suspensión",
  description: "Verificación de frenos, dirección, suspensión y neumáticos.",
  submitText: "Guardar Evaluación Seguridad",
  schema: z.object({
    frenos_funcionan_uniformemente: z.boolean(),
    frenos_funcionan_uniformemente_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    direccion_juego_excesivo: z.boolean(), 
    direccion_juego_excesivo_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    neumaticos_dibujo_ok: z.boolean(),
    neumaticos_dibujo_ok_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    amortiguadores_fugas_rebote: z.boolean(), 
    amortiguadores_fugas_rebote_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    luces_seguridad_ok: z.boolean(),
    luces_seguridad_ok_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
  }),
  fields: [
    { name: "frenos_funcionan_uniformemente", label: "¿El sistema de frenos detiene el vehículo de manera uniforme y sin ruidos/vibraciones?", type: "checkbox", required: true },
    { name: "frenos_funcionan_uniformemente_desc", label: "Observación", type: "textarea", required: true },
    { name: "direccion_juego_excesivo", label: "¿La dirección no presenta juego libre excesivo, ruidos o dificultad para girar?", type: "checkbox", required: true },
    { name: "direccion_juego_excesivo_desc", label: "Observación", type: "textarea", required: true },
    { name: "neumaticos_dibujo_ok", label: "¿La profundidad de dibujo de los 4 neumáticos es superior al testigo de desgaste?", type: "checkbox", required: true },
    { name: "neumaticos_dibujo_ok_desc", label: "Observación", type: "textarea", required: true },
    { name: "amortiguadores_fugas_rebote", label: "¿Hay amortiguadores con fugas o rebote excesivo?", type: "checkbox", required: true },
    { name: "amortiguadores_fugas_rebote_desc", label: "Observación", type: "textarea", required: true },
    { name: "luces_seguridad_ok", label: "¿Funcionan correctamente todas las luces de seguridad?", type: "checkbox", required: true },
    { name: "luces_seguridad_ok_desc", label: "Observación", type: "textarea", required: true },
  ],
};