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

// Actualizar un color existente
export async function actualizarColor(id: number, colorActualizado: { Nombre: string }): Promise<Color> {
  // Convertir nombre a mayúsculas antes de actualizar
  const nombreNormalizado = convertirAMayusculas(colorActualizado.Nombre);
  
  // Verificar si el color ya existe (excluyendo el color actual)
  const { data: coloresExistentes, error: errorBusqueda } = await supabase
    .from("Aut_Color")
    .select("ID, Nombre")
    .ilike("Nombre", nombreNormalizado)
    .neq("ID", id);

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
    .update(colorData)
    .eq("ID", id)
    .select()
    .single();

  if (error) {
    console.error("Error al actualizar color:", error.message);
    throw error;
  }

  return data as Color;
}

// Eliminar un color
export async function eliminarColor(id: number): Promise<void> {
  const { error } = await supabase
    .from("Aut_Color")
    .delete()
    .eq("ID", id);

  if (error) {
    console.error("Error al eliminar color:", error.message);
    throw error;
  }
}

// Obtener un color por ID
export async function obtenerColor(id: number): Promise<Color> {
  const { data, error } = await supabase
    .from("Aut_Color")
    .select("ID, Nombre")
    .eq("ID", id)
    .single();

  if (error) {
    console.error("Error al obtener color:", error.message);
    throw error;
  }

  return data as Color;
}