import { supabase } from "../supabaseClient";
import type { Modelo, CreateModelo } from "../interfaces/modelo";

// Obtener todos los modelos
export async function obtenerTodosLosModelos(): Promise<Modelo[]> {
  const { data, error } = await supabase
    .from("Aut_Modelo")
    .select("*")
    .order("ID", { ascending: true });

  if (error) {
    throw new Error("Error al obtener modelos: " + error.message);
  }

  return (data ?? []) as Modelo[];
}

// Crear modelo
export async function crearModelo(modelo: CreateModelo): Promise<Modelo> {
  const payload = {
    Nombre: modelo.Nombre,
    Año: modelo.Año,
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
