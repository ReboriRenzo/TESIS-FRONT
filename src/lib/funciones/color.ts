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
  const nombreNormalizado = convertirAMayusculas(nuevoColor.Nombre);
  
  // Verificar si el color ya existe
  const { data: coloresExistentes, error: errorBusqueda } = await supabase
    .from("Aut_Color")
    .select("ID, Nombre")
    .ilike("Nombre", nombreNormalizado);

  if (errorBusqueda) {
    console.error("Error al buscar colores existentes:", errorBusqueda.message);
    throw errorBusqueda;
  }

  if (coloresExistentes && coloresExistentes.length > 0) {
    throw new Error(`El color "${nombreNormalizado}" ya existe en el sistema`);
  }
  
  const colorData = {
    Nombre: nombreNormalizado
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
