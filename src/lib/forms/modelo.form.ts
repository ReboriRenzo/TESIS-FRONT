'use client';

import { z } from "zod";
import { FormConfig } from "./types";


export const modeloConfig: FormConfig = {
    title: "Crear Modelo",
    submitText: "Crear",
    description: "Ingresa los datos del modelo",
    fields: [
        {
            name: "nombre",
            type: "text",
            label: "Nombre del modelo",
            required: true,
            validation: z.string().min(3, "El nombre del modelo debe tener al menos 3 caracteres")
        }
    ],
    schema: z.object({
        nombre: z.string().min(3, "El nombre del modelo debe tener al menos 3 caracteres")
    })
}