import { supabase } from "../supabaseClient"; 
import { Color, CreateColor } from "../interfaces/color";
import { convertirAMayusculas } from "../utils"; 

//  Obtener todos los colores
export async function obtenerTodosLosColores(): Promise<Color[]> {
  const { data, error } = await supabase
    .from("Aut_Color")
    .select("ID, Nombre");

  if (error) {
    console.error("Error al obtener colores:", error.message);
    throw error;
  }

  return data as Color[];
}

// Insertar un nuevo color
export async function insertarColor(nuevoColor: CreateColor): Promise<Color> {
  console.log(nuevoColor);
  
  // Convertir nombre a mayúsculas antes de insertar
  const colorData = {
    Nombre: convertirAMayusculas(nuevoColor.Nombre)
  };
  
  const { data, error } = await supabase
    .from("Aut_Color")
    .insert([colorData])
    .select()
    .single(); // <- devuelve solo un objeto en lugar de array

  if (error) {
    console.error("Error al insertar color:", error.message);
    throw error;
  }

  return data as Color;
}
