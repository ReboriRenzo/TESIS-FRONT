import { supabase } from "../supabaseClient";
import type { Modelo, CreateModelo } from "../interfaces/modelo";
import { convertirAMayusculas, convertirAñoAFecha } from "../utils";

// Obtener todos los modelos
export async function obtenerTodosLosModelos(): Promise<Modelo[]> {
  const { data, error } = await supabase
    .from("Aut_Modelo")
    .select("*, Aut_Marca(Nombre)")
    .order("ID", { ascending: true });

  if (error) {
    throw new Error("Error al obtener modelos: " + error.message);
  }

  return (data ?? []) as Modelo[];
}

// Obtener modelos filtrados por marca
export async function obtenerModelosPorMarca(idMarca: number): Promise<Modelo[]> {
  const { data, error } = await supabase
    .from("Aut_Modelo")
    .select("*, Aut_Marca(Nombre)")
    .eq("ID_Marca", idMarca)
    .order("Nombre", { ascending: true });

  if (error) {
    throw new Error("Error al obtener modelos por marca: " + error.message);
  }

  return (data ?? []) as Modelo[];
}

// Crear modelo
export async function crearModelo(modelo: CreateModelo): Promise<Modelo> {
  // Usar getUTCFullYear() para evitar problemas de zona horaria
  const año = modelo.Año instanceof Date ? modelo.Año.getUTCFullYear() : new Date(modelo.Año).getUTCFullYear();
  
  const payload = {
    Nombre: convertirAMayusculas(modelo.Nombre), // único campo string
    Año: convertirAñoAFecha(año), // Convertir año a formato de fecha usando UTC
    Transmision: modelo.Transmision,
    Tipo_Motor: modelo.Tipo_Motor,
    Cilindrada: modelo.Cilindrada,
    Frenos_Delanteros: modelo.Frenos_Delanteros,
    Frenos_Traseros: modelo.Frenos_Traseros,
    Suspencion_Delantera: modelo.Suspencion_Delantera,
    Suspencion_Trasera: modelo.Suspencion_Trasera,
    Capacidad_Tanque_Litros: modelo.Capacidad_Tanque_Litros,
    Cantidad_Puertas: modelo.Cantidad_Puertas,
    Traccion: modelo.Traccion,
    ID_Marca: modelo.ID_Marca, // 🔹 ahora sí incluimos la FK
  };

  const { data, error } = await supabase
    .from("Aut_Modelo")
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error("Error creando modelo:", error);
    throw error;
  }

  return data as Modelo;
}

// Obtener un modelo por ID
export async function obtenerModelo(id: number): Promise<Modelo> {
  const { data, error } = await supabase
    .from("Aut_Modelo")
    .select("*, Aut_Marca(ID, Nombre)")
    .eq("ID", id)
    .single();

  if (error) {
    throw new Error("Error al obtener modelo: " + error.message);
  }

  return data as Modelo;
}

// Actualizar un modelo
export async function actualizarModelo(modelo: Modelo & { ID: number }): Promise<Modelo> {
  // Usar getUTCFullYear() para evitar problemas de zona horaria
  const año = modelo.Año instanceof Date 
    ? modelo.Año.getUTCFullYear() 
    : new Date(modelo.Año).getUTCFullYear();
  
  const payload = {
    Nombre: convertirAMayusculas(modelo.Nombre),
    Año: convertirAñoAFecha(año),
    Transmision: modelo.Transmision,
    Tipo_Motor: modelo.Tipo_Motor,
    Cilindrada: modelo.Cilindrada,
    Frenos_Delanteros: modelo.Frenos_Delanteros,
    Frenos_Traseros: modelo.Frenos_Traseros,
    Suspencion_Delantera: modelo.Suspencion_Delantera,
    Suspencion_Trasera: modelo.Suspencion_Trasera,
    Capacidad_Tanque_Litros: modelo.Capacidad_Tanque_Litros,
    Cantidad_Puertas: modelo.Cantidad_Puertas,
    Traccion: modelo.Traccion,
    ID_Marca: modelo.ID_Marca,
  };

  const { data, error } = await supabase
    .from("Aut_Modelo")
    .update(payload)
    .eq("ID", modelo.ID)
    .select()
    .single();

  if (error) {
    console.error("Error actualizando modelo:", error);
    throw error;
  }

  return data as Modelo;
}
