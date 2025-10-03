import { supabase } from "../supabaseClient";
import type { Vehiculo, CreateVehiculo } from "../interfaces/vehiculos";
import { convertirCamposDeTextoAMayusculas } from "../utils";

// Obtener todos los vehículos con los nombres de Marca, Modelo, Color y Proveedor
export async function obtenerTodosLosVehiculos(): Promise<Vehiculo[]> {
  const { data, error } = await supabase
    .from("Automotores")
    .select(`
      ID,
      Kilometraje,
      Precio_De_Compra,
      Precio_De_Venta,
      ID_Estado,
      Fecha_De_Ingreso,
      ID_Modelo,
      ID_Color,
      Patente,
      ID_Proveedor
    `)
    .order("ID", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo vehículos: " + error.message);
  }

  return (data ?? []) as Vehiculo[];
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
