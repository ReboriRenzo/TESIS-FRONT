import { supabase } from "../supabaseClient";
import type { Vehiculo, CreateVehiculo } from "../interfaces/vehiculos";
import { convertirCamposDeTextoAMayusculas } from "../utils";
import { TecAssessmentResult } from "../interfaces/Assessment";

// Obtener todos los vehículos con los nombres de Marca, Modelo, Color y Proveedor
export async function obtenerTodosLosVehiculos(): Promise<Vehiculo[]> {
  const { data: automotores, error } = await supabase
  .from('Automotores')
  .select(`
    *,
    Aut_Color ( Nombre ),
    Aut_Modelo ( 
      Nombre,
      Aut_Marca ( Nombre )
    ),
    Proveedores ( Nombre )
  `);

  if (error) {
    throw new Error("Error obteniendo vehículos: " + error.message);
  }

  return (automotores ?? []) as Vehiculo[];
}

// Obtener un vehículo por ID
export async function obtenerVehiculo(id: number): Promise<Vehiculo> {
  const { data, error } = await supabase
  .from("Automotores")
  .select(`
    *,
    Aut_Color ( Nombre ),
    Aut_Modelo ( 
      Nombre,
      Aut_Marca ( ID, Nombre )
    ),
    Proveedores ( Nombre ),
    Aut_Estado!ID_Estado ( Nombre )
  `)
  .eq("ID", id)
  .single(); 
  if (error) {
    throw new Error("Error obteniendo vehículo: " + error.message);
  }

  return data as Vehiculo;
}
// Actualizar vehículo
export async function actualizarVehiculo(vehiculo: Vehiculo): Promise<Vehiculo> {
  const { data, error } = await supabase
    .from("Automotores")
    .update(vehiculo)
    .eq("ID", vehiculo.ID)
    .select()
    .single();

  if (error) {
    throw new Error("Error actualizando vehículo: " + error.message);
  }

  return data as Vehiculo;
}

// Actualizar un campo específico del vehículo
export async function actualizarCampoVehiculo(
  id: number, 
  campo: string, 
  valor: string | null
): Promise<Vehiculo> {
  const { data, error } = await supabase
    .from("Automotores")
    .update({ [campo]: valor })
    .eq("ID", id)
    .select(`
      *,
      Aut_Color ( Nombre ),
      Aut_Modelo ( 
        Nombre,
        Aut_Marca ( Nombre )
      ),
      Proveedores ( Nombre ),
      Aut_Estado!ID_Estado ( Nombre )
    `)
    .single();

  if (error) {
    throw new Error("Error actualizando campo del vehículo: " + error.message);
  }

  return data as Vehiculo;
}
// Crear vehículo
export async function crearVehiculo(vehiculo: CreateVehiculo): Promise<Vehiculo> {
  // Convertir todos los campos de texto a mayúsculas antes de insertar
  const vehiculoData = convertirCamposDeTextoAMayusculas(vehiculo);
  
  const { data, error } = await supabase
    .from("Automotores")
    .insert([vehiculoData])
    .select()
    .single();

  if (error) {
    throw new Error("Error creando vehículo: " + error.message);
  }

  return data as Vehiculo;
}

export async function obtenerVehiculoEstado(estado: number): Promise<Vehiculo[]> {
  const { data, error } = await supabase
    .from("Automotores")
    .select(`
      *,
      Aut_Color ( Nombre ),
      Aut_Modelo ( 
        Nombre,
        Aut_Marca ( Nombre )
      ),
      Proveedores ( Nombre ),
      Aut_Estado!ID_Estado ( Nombre )
    `)
    .eq("ID_Estado", estado.toString())
    .order("Fecha_De_Ingreso", { ascending: false });

  if (error) {
    throw new Error("Error obteniendo vehículos: " + error.message);
  }

  return (data ?? []) as Vehiculo[];
}


export const changeStateVehiculo = async (id: number, state: number) => {
  const { data, error } = await supabase
    .from("Automotores")
    .update({ ID_Estado: state })
    .eq("ID", id)
    .select()
    .single();

  if (error) {
    throw new Error("Error cambiando estado del vehículo: " + error.message);
  }

  return data as Vehiculo;
}


export const getCarTecAssessmentResults = async (id: number) => {
  const { data, error } = await supabase
    .from("Respuestas")
    .select("*")
    .eq("ID_VEHICULO", id);

  if (error) {
    throw new Error("Error obteniendo resultados de evaluaciones: " + error.message);
  }

  return data as TecAssessmentResult[] | null;
}

export const getResultTecAssessmentByCarAndAssessment = async (idCar: number, idAssessment: number): Promise<TecAssessmentResult | null> => {
  const { data, error } = await supabase
    .from("Respuestas")
    .select("*")
    .eq("ID_VEHICULO", idCar)
    .eq("ID_Evaluacion", idAssessment)
    .maybeSingle();
  
  if (error) {
      // Si el error es "no rows returned" (PGRST116), es normal cuando no hay datos
      if (error.code === 'PGRST116') {
          return null;
      }
      throw new Error("Error obteniendo resultado de evaluación: " + error.message);
  }
  
  return data as TecAssessmentResult | null;
}
