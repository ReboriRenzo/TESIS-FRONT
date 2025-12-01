import { supabase } from "../supabaseClient";
import type { Proveedores, CreateProveedores } from "../interfaces/proveedores";
import { convertirCamposDeTextoAMayusculas } from "../utils";
// Insertar proveedor
export async function insertarProveedores(proveedor: CreateProveedores): Promise<Proveedores> {
  // Convertir todos los campos de texto a mayúsculas antes de insertar
  const proveedorData = convertirCamposDeTextoAMayusculas(proveedor);
  
  // Verificar si el proveedor ya existe (por nombre)
  const { data: proveedoresExistentes, error: errorBusqueda } = await supabase
    .from("Proveedores")
    .select("ID, Nombre")
    .ilike("Nombre", proveedorData.Nombre);

  if (errorBusqueda) {
    console.error("Error al buscar proveedores existentes:", errorBusqueda.message);
    throw errorBusqueda;
  }

  if (proveedoresExistentes && proveedoresExistentes.length > 0) {
    throw new Error(`El proveedor "${proveedorData.Nombre}" ya existe en el sistema`);
  }
  
  const { data, error } = await supabase
    .from("Proveedores")
    .insert([proveedorData])
    .select()
    .single();

  if (error) {
    throw new Error("Error insertando proveedor: " + error.message);
  }

  return data as Proveedores;
}

// Obtener un proveedor por ID
export async function obtenerProveedor(id: number): Promise<Proveedores> {
  const { data, error } = await supabase
    .from("Proveedores")
    .select("ID, Nombre, Telefono, Direccion, Email")
    .eq("ID", id)
    .single();

  if (error) {
    console.error("Error al obtener proveedor:", error.message);
    throw error;
  }

  return data as Proveedores;
}

// Actualizar un proveedor existente
export async function actualizarProveedor(
  id: number, 
  proveedorActualizado: Partial<CreateProveedores>
): Promise<Proveedores> {
  // Convertir todos los campos de texto a mayúsculas antes de actualizar
  const proveedorData = convertirCamposDeTextoAMayusculas(proveedorActualizado);
  
  // Si se está actualizando el nombre, verificar que no exista otro proveedor con ese nombre
  if (proveedorData.Nombre) {
    const { data: proveedoresExistentes, error: errorBusqueda } = await supabase
      .from("Proveedores")
      .select("ID, Nombre")
      .ilike("Nombre", proveedorData.Nombre)
      .neq("ID", id);

    if (errorBusqueda) {
      console.error("Error al buscar proveedores existentes:", errorBusqueda.message);
      throw errorBusqueda;
    }

    if (proveedoresExistentes && proveedoresExistentes.length > 0) {
      throw new Error(`El proveedor "${proveedorData.Nombre}" ya existe en el sistema`);
    }
  }
  
  const { data, error } = await supabase
    .from("Proveedores")
    .update(proveedorData)
    .eq("ID", id)
    .select()
    .single();

  if (error) {
    console.error("Error al actualizar proveedor:", error.message);
    throw error;
  }

  return data as Proveedores;
}

// Eliminar un proveedor
export async function eliminarProveedor(id: number): Promise<void> {
  const { error } = await supabase
    .from("Proveedores")
    .delete()
    .eq("ID", id);

  if (error) {
    console.error("Error al eliminar proveedor:", error.message);
    throw error;
  }
}

// Obtener todos los proveedores
export async function obtenerTodosLosProveedores(): Promise<Proveedores[]> {
  const { data, error } = await supabase
    .from("Proveedores")
    .select("ID, Nombre, Telefono, Direccion, Email")
    .order("Nombre", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo proveedores: " + error.message);
  }

  return (data ?? []) as Proveedores[];
}
