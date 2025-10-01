import { supabase } from "../supabaseClient";
import type { Proveedores, CreateProveedores } from "../interfaces/proveedores";
// Insertar proveedor
export async function insertarProveedores(proveedor: CreateProveedores): Promise<Proveedores> {
  const { data, error } = await supabase
    .from("Proveedores") // <-- revisa que la tabla se llame así
    .insert([proveedor])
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
