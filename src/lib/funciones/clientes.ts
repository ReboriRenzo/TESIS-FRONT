import { supabase } from "../supabaseClient";
import type { Clientes, ClientesCreate } from "../interfaces/cliente";

// Insertar cliente
export async function insertarClientes(cliente: ClientesCreate): Promise<Clientes> {
  const { data, error } = await supabase
    .from("Clientes")
    .insert([cliente])
    .select()
    .single();

  if (error) {
    throw new Error("Error insertando cliente: " + error.message);
  }

  return data as Clientes;
}

// Obtener todos los clientes
export async function obtenerTodosLosClientes(): Promise<Clientes[]> {
  const { data, error } = await supabase
    .from("Clientes")
    .select("ID, Nombre,Apellido,DNI, Telefono, Direccion, Email")
    .order("Nombre", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo clientes: " + error.message);
  }

  return (data ?? []) as Clientes[];
}
