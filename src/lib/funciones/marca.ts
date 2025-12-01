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
  const nombreNormalizado = convertirAMayusculas(nuevaMarca.Nombre);
  
  // Verificar si la marca ya existe
  const { data: marcasExistentes, error: errorBusqueda } = await supabase
    .from("Aut_Marca")
    .select("ID, Nombre")
    .ilike("Nombre", nombreNormalizado);

  if (errorBusqueda) {
    console.error("Error al buscar marcas existentes:", errorBusqueda.message);
    throw errorBusqueda;
  }

  if (marcasExistentes && marcasExistentes.length > 0) {
    throw new Error(`La marca "${nombreNormalizado}" ya existe en el sistema`);
  }
  
  const marcaData = {
    Nombre: nombreNormalizado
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

// Obtener una marca por ID
export async function obtenerMarca(id: number): Promise<Marca> {
  const { data, error } = await supabase
    .from("Aut_Marca")
    .select("ID, Nombre")
    .eq("ID", id)
    .single();

  if (error) {
    console.error("Error al obtener marca:", error.message);
    throw error;
  }

  return data as Marca;
}

// Actualizar una marca existente
export async function actualizarMarca(id: number, marcaActualizada: { Nombre: string }): Promise<Marca> {
  // Convertir nombre a mayúsculas antes de actualizar
  const nombreNormalizado = convertirAMayusculas(marcaActualizada.Nombre);
  
  // Verificar si la marca ya existe (excluyendo la marca actual)
  const { data: marcasExistentes, error: errorBusqueda } = await supabase
    .from("Aut_Marca")
    .select("ID, Nombre")
    .ilike("Nombre", nombreNormalizado)
    .neq("ID", id);

  if (errorBusqueda) {
    console.error("Error al buscar marcas existentes:", errorBusqueda.message);
    throw errorBusqueda;
  }

  if (marcasExistentes && marcasExistentes.length > 0) {
    throw new Error(`La marca "${nombreNormalizado}" ya existe en el sistema`);
  }
  
  const marcaData = {
    Nombre: nombreNormalizado
  };
  
  const { data, error } = await supabase
    .from("Aut_Marca")
    .update(marcaData)
    .eq("ID", id)
    .select()
    .single();

  if (error) {
    console.error("Error al actualizar marca:", error.message);
    throw error;
  }

  return data as Marca;
}

// Eliminar una marca
export async function eliminarMarca(id: number): Promise<void> {
  const { error } = await supabase
    .from("Aut_Marca")
    .delete()
    .eq("ID", id);

  if (error) {
    console.error("Error al eliminar marca:", error.message);
    throw error;
  }
}
