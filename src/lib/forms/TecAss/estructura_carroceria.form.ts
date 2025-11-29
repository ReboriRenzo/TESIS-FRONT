import { z } from "zod";
import { FormConfig } from "../types";


export const estructuralCarroceriaConfig: FormConfig = {
  title: "Evaluación Estructural y de Carrocería",
  description: "Verificación de daños estructurales, pintura y seguridad pasiva.",
  submitText: "Guardar Evaluación Estructural",
  schema: z.object({
    danio_estructural_evidente: z.boolean(),
    danio_estructural_evidente_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    
    paneles_alineados_uniformes: z.boolean(),
    paneles_alineados_uniformes_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    
    espesor_pintura_uniforme: z.boolean(),
    espesor_pintura_uniforme_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    
    seguridad_pasiva_ok: z.boolean(),
    seguridad_pasiva_ok_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
    
    cristales_espejos_sin_danos: z.boolean(),
    cristales_espejos_sin_danos_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),

    aire_acondicionado_ok: z.boolean(),
    aire_acondicionado_ok_desc: z.string().min(1, "La observación es obligatoria").max(300, "Máximo 300 caracteres para la observación"),
  }),
  fields: [
    { name: "danio_estructural_evidente", label: "¿Hay soldaduras, pliegues o 'arrugas' estructurales evidentes?", type: "checkbox", required: true },
    { name: "danio_estructural_evidente_desc", label: "Observación", type: "textarea", required: true },
    { name: "paneles_alineados_uniformes", label: "¿Las uniones de carrocería (luz entre paneles) están uniformes y alineadas?", type: "checkbox", required: true },
    { name: "paneles_alineados_uniformes_desc", label: "Observación", type: "textarea", required: true },
    { name: "espesor_pintura_uniforme", label: "¿El espesor de la pintura es uniforme en todos los paneles?", type: "checkbox", required: true },
    { name: "espesor_pintura_uniforme_desc", label: "Observación", type: "textarea", required: true },
    { name: "seguridad_pasiva_ok", label: "¿Todos los cinturones y airbags (testigo) funcionan correctamente?", type: "checkbox", required: true },
    { name: "seguridad_pasiva_ok_desc", label: "Observación", type: "textarea", required: true },
    { name: "cristales_espejos_sin_danos", label: "¿El vehículo está libre de daños en cristales (parabrisas, luneta) y espejos?", type: "checkbox", required: true },
    { name: "cristales_espejos_sin_danos_desc", label: "Observación", type: "textarea", required: true },
    { name: "aire_acondicionado_ok", label: "¿El aire acondicionado funciona correctamente?", type: "checkbox", required: true },
    { name: "aire_acondicionado_ok_desc", label: "Observación", type: "textarea", required: true },
  ],
};