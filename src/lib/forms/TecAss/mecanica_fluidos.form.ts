import { z } from "zod";
import { FormConfig } from "../types";

export const mecanicaFluidosConfig: FormConfig = {
  title: "Evaluación Mecánica y de Fluidos",
  description: "Verificación de motor, transmisión y estado de fluidos. Seleccionar la casilla si la respuesta es afirmativa.",
  submitText: "Guardar Evaluación Mecánica",
  schema: z.object({
    motor_arranca_ok: z.boolean(),
    motor_arranca_ok_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    fallas_scanner_detectadas: z.boolean(),
    fallas_scanner_detectadas_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    fluidos_color_consistencia_ok: z.boolean(),
    fluidos_color_consistencia_ok_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    fugas_fluidos_visibles: z.boolean(),
    fugas_fluidos_visibles_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    caja_cambios_funciona_suave: z.boolean(),
    caja_cambios_funciona_suave_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
  }),
  fields: [
    { name: "motor_arranca_ok", label: "¿El motor arranca al primer intento y sin ruidos extraños o golpeteos?", type: "checkbox", required: true },
    { name: "motor_arranca_ok_desc", label: "Observación", type: "textarea", required: true },
    { name: "fallas_scanner_detectadas", label: "¿La prueba con escáner detectó códigos de falla activos (DTCs)?", type: "checkbox", required: true },
    { name: "fallas_scanner_detectadas_desc", label: "Observación", type: "textarea", required: true },
    { name: "fluidos_color_consistencia_ok", label: "¿El aceite y refrigerante tienen color/consistencia normales?", type: "checkbox", required: true }, 
    { name: "fluidos_color_consistencia_ok_desc", label: "Observación", type: "textarea", required: true },
    { name: "fugas_fluidos_visibles", label: "¿El vehículo presenta fugas de fluidos visibles?", type: "checkbox", required: true },
    { name: "fugas_fluidos_visibles_desc", label: "Observación", type: "textarea", required: true },
    { name: "caja_cambios_funciona_suave", label: "¿La caja de cambios permite cambios de marcha suaves?", type: "checkbox", required: true },
    { name: "caja_cambios_funciona_suave_desc", label: "Observación", type: "textarea", required: true },
  ],
};