import { supabase } from "../supabaseClient";
import { Auditoria, AuditoriaCreate } from "../interfaces/auditoria";

// Insertar un registro de auditoría
export async function insertarAuditoria(auditoria: AuditoriaCreate): Promise<Auditoria> {
  const { data, error } = await supabase
    .from("Auditoria")
    .insert([auditoria])
    .select(`
      *,
      users!Auditoria_ID_Usuario_fkey (
        name,
        lastname,
        email
      ),
      Automotores!Auditoria_ID_Vehiculo_fkey (
        ID,
        Patente
      )
    `)
    .single();

  if (error) {
    console.error("Error insertando auditoría:", error);
    throw new Error("Error insertando registro de auditoría: " + error.message);
  }

  return data as Auditoria;
}

// Obtener todos los registros de auditoría
export async function obtenerTodasLasAuditorias(): Promise<Auditoria[]> {
  const { data, error } = await supabase
    .from("Auditoria")
    .select(`
      *,
      users!Auditoria_ID_Usuario_fkey (
        name,
        lastname,
        email
      ),
      Automotores!Auditoria_ID_Vehiculo_fkey (
        ID,
        Patente
      )
    `)
    .order("Fecha", { ascending: false });

  if (error) {
    throw new Error("Error obteniendo registros de auditoría: " + error.message);
  }

  return (data || []) as Auditoria[];
}

// Obtener registros de auditoría filtrados por rol
export async function obtenerAuditoriasPorRoles(roles: string[]): Promise<Auditoria[]> {
  const { data, error } = await supabase
    .from("Auditoria")
    .select(`
      *,
      users!Auditoria_ID_Usuario_fkey (
        name,
        lastname,
        email
      ),
      Automotores!Auditoria_ID_Vehiculo_fkey (
        ID,
        Patente
      )
    `)
    .in("Rol_Usuario", roles)
    .order("Fecha", { ascending: false });

  if (error) {
    throw new Error("Error obteniendo registros de auditoría: " + error.message);
  }

  return (data || []) as Auditoria[];
}

