import { supabase } from "../supabaseClient";
import type { Clientes, ClientesCreate } from "../interfaces/cliente";
import { convertirCamposDeTextoAMayusculas } from "../utils";

// Insertar cliente
export async function insertarClientes(cliente: ClientesCreate): Promise<Clientes> {
  // Verificar si ya existe un cliente con el mismo DNI
  const { data: existingClient } = await supabase
    .from("Clientes")
    .select("DNI")
    .eq("DNI", cliente.DNI)
    .single();

  if (existingClient) {
    throw new Error(`Ya existe un cliente con el DNI "${cliente.DNI}". Por favor, ingrese un DNI diferente.`);
  }

  // Convertir todos los campos de texto a mayúsculas antes de insertar
  const clienteData = convertirCamposDeTextoAMayusculas(cliente);
  
  const { data, error } = await supabase
    .from("Clientes")
    .insert([clienteData])
    .select()
    .single();

  if (error) {
    throw new Error("Error insertando cliente: " + error.message);
  }

  return data as Clientes;
}

// Obtener todos los clientes
export async function obtenerTodosLosClientes(): Promise<Clientes[]> {
  const { data, error } = await supabase
    .from("Clientes")
    .select("ID, Nombre,Apellido,DNI, Telefono, Direccion, Email")
    .order("Nombre", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo clientes: " + error.message);
  }

  return (data ?? []) as Clientes[];
}

// Obtener un cliente por ID
export async function obtenerCliente(id: number): Promise<Clientes> {
  const { data, error } = await supabase
    .from("Clientes")
    .select("ID, Nombre, Apellido, DNI, Telefono, Direccion, Email")
    .eq("ID", id)
    .single();

  if (error) {
    throw new Error("Error obteniendo cliente: " + error.message);
  }

  if (!data) {
    throw new Error("Cliente no encontrado");
  }

  return data as Clientes;
}

// Actualizar cliente
export async function actualizarCliente(id: number, updatedCliente: ClientesCreate): Promise<Clientes> {
  // Verificar si ya existe otro cliente con el mismo DNI (excluyendo el actual)
  const { data: existingClient } = await supabase
    .from("Clientes")
    .select("ID, DNI")
    .eq("DNI", updatedCliente.DNI)
    .neq("ID", id)
    .single();

  if (existingClient) {
    throw new Error(`Ya existe otro cliente con el DNI "${updatedCliente.DNI}". Por favor, ingrese un DNI diferente.`);
  }

  // Convertir todos los campos de texto a mayúsculas antes de actualizar
  const clienteData = convertirCamposDeTextoAMayusculas(updatedCliente);

  const { data, error } = await supabase
    .from("Clientes")
    .update(clienteData)
    .eq("ID", id)
    .select()
    .single();

  if (error) {
    throw new Error("Error actualizando cliente: " + error.message);
  }

  return data as Clientes;
}

// Eliminar cliente
export async function eliminarCliente(id: number): Promise<void> {
  const { error } = await supabase
    .from("Clientes")
    .delete()
    .eq("ID", id);

  if (error) {
    // Manejar error de foreign key constraint
    if (error.message?.includes("foreign key constraint") || 
        error.message?.includes("violates foreign key")) {
      throw new Error("No se puede eliminar el cliente porque está siendo utilizado en una o más citas o ventas.");
    }
    throw new Error("Error eliminando cliente: " + error.message);
  }
}
