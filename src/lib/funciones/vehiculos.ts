import { supabase } from "../supabaseClient";
import type { Vehiculo } from "../interfaces/vehiculos";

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
      Tipo_De_Combustible,
      Aut_Marca (Nombre),
      Aut_Modelo (Nombre),
      Aut_Color (Nombre),
      Proveedores (Nombre)
    `)
    .order("ID", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo vehículos: " + error.message);
  }

  
  return (data ?? []).map((a: any): Vehiculo => ({
    ID: a.ID,
    ID_Marca: a.Aut_Marca?.Nombre ?? "",
    ID_Modelo: a.Aut_Modelo?.Nombre ?? "",
    ID_Color: a.Aut_Color?.Nombre ?? "",
    Kilometraje: a.Kilometraje,
    Precio_De_Compra: a.Precio_De_Compra,
    Precio_De_Venta: a.Precio_De_Venta,
    ID_Estado: a.ID_Estado,
    Fecha_De_Ingreso: a.Fecha_De_Ingreso,
    ID_Proveedor: a.Proveedores?.Nombre ?? "",
    Tipo_De_Combustible: a.Tipo_De_Combustible,
  }));
}
