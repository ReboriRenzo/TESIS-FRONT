'use client';

import { z } from "zod";
import { FormConfig } from "./types";

// Configuración para el formulario de login
export const loginConfig: FormConfig = {
  title: "Iniciar Sesión",
  submitText: "Ingresar",
  description: "Ingresa tus credenciales para acceder al sistema",
  fields: [
    {
      name: "email",
      type: "email",
      label: "Correo electrónico",
      required: true,
      validation: z.string().email("Correo electrónico inválido")
    },
    {
      name: "password",
      type: "password",
      label: "Contraseña",
      required: true,
      validation: z.string().min(6, "La contraseña debe tener al menos 6 caracteres")
    }
  ],
  schema: z.object({
    email: z.string().email("Correo electrónico inválido"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres")
  })
};