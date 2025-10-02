import { supabase } from "../supabaseClient";
import type { Proveedores, CreateProveedores } from "../interfaces/proveedores";
import { convertirCamposDeTextoAMayusculas } from "../utils";
// Insertar proveedor
export async function insertarProveedores(proveedor: CreateProveedores): Promise<Proveedores> {
  // Convertir todos los campos de texto a mayúsculas antes de insertar
  const proveedorData = convertirCamposDeTextoAMayusculas(proveedor);
  
  const { data, error } = await supabase
    .from("Proveedores") // <-- revisa que la tabla se llame así
    .insert([proveedorData])
    .select()
    .single();

  if (error) {
    throw new Error("Error insertando proveedor: " + error.message);
  }

  return data as Proveedores;
}

// Obtener todos los proveedores
export async function obtenerTodosLosProveedores(): Promise<Proveedores[]> {
  const { data, error } = await supabase
    .from("Proveedores")
    .select("ID, Nombre, Telefono, Direccion, Email")
    .order("Nombre", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo proveedores: " + error.message);
  }

  return (data ?? []) as Proveedores[];
}
