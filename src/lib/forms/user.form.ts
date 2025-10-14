import { z } from "zod";
import { FormConfig } from "./types";


const roles = [
  { label: "Administrador", value: "ADMIN" },
  { label: "Vendedor", value: "VENTAS" },
  { label: "Mecánico", value: "MECANICO" },
  { label: "Gestor", value: "GESTOR" },
  { label: "Recursos Humanos", value: "RRHH" }
];

export const userConfig: FormConfig = {
  title: "Crear Usuario",
  description: "Complete los datos del usuario",
  submitText: "Guardar Usuario",
  schema: z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  lastname: z.string().min(1, "El apellido es obligatorio"),
  email: z.string().email("Debe ser un email válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  role: z.string().min(1, "El rol es obligatorio"),
}),

  fields: [
    { name: "name", label: "Nombre", type: "text", required: true },
    { name: "lastname", label: "Apellido", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "password", label: "Contraseña", type: "password", required: true },
    { name: "role", label: "Rol", type: "select", options: roles, required: true },
  ],
};
