import { z } from "zod";
import { FormConfig } from "./types";


const roles = [
  { label: "Administrador", value: "ADMIN" },
  { label: "Vendedor/Comprador", value: "VENTAS" },
  { label: "Mecánico", value: "MECANICO" },
  { label: "Gestor", value: "GESTOR" }
];

export const userConfig: FormConfig = {
  title: "Crear Usuario",
  description: "Complete los datos del usuario",
  submitText: "Guardar Usuario",
  schema: z.object({
  name: z.string()
    .min(1, "El nombre es obligatorio")
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El nombre solo puede contener letras y espacios"),
  lastname: z.string()
    .min(1, "El apellido es obligatorio")
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/, "El apellido solo puede contener letras y espacios"),
  email: z.string().email("Debe ser un email válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  role: z.string().min(1, "El rol es obligatorio"),
}),

  fields: [
    { 
      name: "name", 
      label: "Nombre", 
      type: "text", 
      required: true,
      allowNumbers: false, // No permitir números
      allowSpecialChars: false // No permitir caracteres especiales
    },
    { 
      name: "lastname", 
      label: "Apellido", 
      type: "text", 
      required: true,
      allowNumbers: false, // No permitir números
      allowSpecialChars: false // No permitir caracteres especiales
    },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "password", label: "Contraseña", type: "password", required: true },
    { name: "role", label: "Rol", type: "select", options: roles, required: true },
  ],
};
