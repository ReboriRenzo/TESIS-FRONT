import { supabase } from "../supabaseClient";
import type { Marca, CreateMarca } from "../interfaces/marca";
import { convertirAMayusculas } from "../utils";

// Obtener todas las marcas
export async function obtenerTodasLasMarcas(): Promise<Marca[]> {
  const { data, error } = await supabase
    .from("Aut_Marca")
    .select("ID, Nombre")
    .order("ID", { ascending: true });

  if (error) {
    console.error("Error al obtener marcas:", error);
    throw error;
  }

  return (data ?? []) as Marca[];
}

// Insertar nueva marca
export async function insertarMarca(nuevaMarca: CreateMarca): Promise<Marca> {
  // Convertir nombre a mayúsculas antes de insertar
  const marcaData = {
    Nombre: convertirAMayusculas(nuevaMarca.Nombre)
  };
  
  const { data, error } = await supabase
    .from("Aut_Marca")
    .insert([marcaData])
    .select()
    .single();

  if (error) {
    console.error("Error al insertar marca:", error);
    throw error;
  }

  return data as Marca;
}
