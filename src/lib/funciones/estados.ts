import { supabase } from "../supabaseClient";
import type { aut_Estado } from "../interfaces/aut_estado";

// Obtener todos los estados
export async function obtenerTodosLosEstados(): Promise<aut_Estado[]> {
  const { data, error } = await supabase
    .from("Aut_Estado")
    .select("ID, Nombre")
    .order("Nombre", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo estados: " + error.message);
  }

  return (data ?? []) as aut_Estado[];
}
