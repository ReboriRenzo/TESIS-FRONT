import { supabase } from "../supabaseClient";
import { Auditoria, AuditoriaCreate } from "../interfaces/auditoria";
import { uuidToNumber } from "../utils/auditoria";

// Insertar un registro de auditoría
export async function insertarAuditoria(auditoria: AuditoriaCreate): Promise<Auditoria> {
  console.log("🔵 [AUDITORIA] Intentando insertar:", auditoria);
  
  const { data, error } = await supabase
    .from("Auditorias")
    .insert([auditoria])
    .select("*")
    .single();

  if (error) {
    // Si la tabla no existe, no lanzar error para no romper el flujo principal
    if (error.message?.includes("Could not find the table")) {
      console.error("❌ [AUDITORIA] Tabla no existe. Ejecuta la migración SQL.");
      return {} as Auditoria;
    }
    console.error("❌ [AUDITORIA] Error insertando:", error);
    console.error("❌ [AUDITORIA] Datos que intentó insertar:", auditoria);
    throw new Error("Error insertando registro de auditoría: " + error.message);
  }

  console.log("✅ [AUDITORIA] Registro insertado exitosamente:", data);
  return data as Auditoria;
}

// Función helper para enriquecer registros de auditoría con información de usuarios
async function enriquecerConUsuarios(auditorias: Auditoria[]): Promise<Auditoria[]> {
  if (auditorias.length === 0) return auditorias;

  try {
    // Obtener todos los usuarios
    const { obtenerTodosLosUsuarios } = await import("./users");
    const todosLosUsuarios = await obtenerTodosLosUsuarios();

    // Crear un mapa de ID numérico -> Usuario
    const mapaUsuarios = new Map<number, any>();
    
    todosLosUsuarios.forEach(usuario => {
      // Convertir UUID a número para comparar con ID_Usuario
      const idNumerico = uuidToNumber(usuario.id);
      mapaUsuarios.set(idNumerico, usuario);
    });

    // Enriquecer cada registro de auditoría
    return auditorias.map(audit => {
      if (audit.ID_Usuario && mapaUsuarios.has(audit.ID_Usuario)) {
        const usuario = mapaUsuarios.get(audit.ID_Usuario);
        return {
          ...audit,
          users: {
            name: usuario.name,
            lastname: usuario.lastname,
            email: usuario.email,
            role: usuario.role,
          },
        };
      }
      return audit;
    });
  } catch (error) {
    console.error("Error enriqueciendo con usuarios:", error);
    return auditorias;
  }
}


// Obtener todos los registros de auditoría
// Nota: Con RLS, solo ADMIN puede ver todos los registros
export async function obtenerTodasLasAuditorias(): Promise<Auditoria[]> {
  const { data, error } = await supabase
    .from("Auditorias")
    .select(`
      *
    `)
    .order("Fecha_Hora", { ascending: false });

  if (error) {
    // Si la tabla no existe, retornar array vacío en lugar de lanzar error
    if (error.message?.includes("Could not find the table")) {
      console.warn("Tabla de auditoría no existe. Ejecuta la migración SQL.");
      return [];
    }
    throw new Error("Error obteniendo registros de auditoría: " + error.message);
  }

  const auditorias = (data || []) as Auditoria[];
  
  // Enriquecer con información de usuarios
  return await enriquecerConUsuarios(auditorias);
}

// Obtener registros de auditoría filtrados por usuario
export async function obtenerAuditoriasPorUsuario(idUsuario: string): Promise<Auditoria[]> {
  const { data, error } = await supabase
    .from("Auditorias")
    .select(`
      *,
      users (
        name,
        lastname,
        email
      )
    `)
    .eq("ID_Usuario", idUsuario)
    .order("Fecha_Hora", { ascending: false });

  if (error) {
    throw new Error("Error obteniendo registros de auditoría: " + error.message);
  }

  return (data || []) as Auditoria[];
}

// Obtener registros de auditoría filtrados por rango de fechas
export async function obtenerAuditoriasPorFecha(
  fechaInicio: string,
  fechaFin: string
): Promise<Auditoria[]> {
  const { data, error } = await supabase
    .from("Auditorias")
    .select(`
      *,
      users (
        name,
        lastname,
        email,
        role
      )
    `)
    .gte("Fecha_Hora", fechaInicio)
    .lte("Fecha_Hora", fechaFin)
    .order("Fecha_Hora", { ascending: false });

  if (error) {
    throw new Error("Error obteniendo registros de auditoría: " + error.message);
  }

  return (data || []) as Auditoria[];
}

// Obtener registros de auditoría filtrados por rol
export async function obtenerAuditoriasPorRol(rol: string): Promise<Auditoria[]> {
  const { data, error } = await supabase
    .from("Auditorias")
    .select(`
      *,
      users!inner (
        name,
        lastname,
        email,
        role
      )
    `)
    .eq("users.role", rol)
    .order("Fecha_Hora", { ascending: false });

  if (error) {
    throw new Error("Error obteniendo registros de auditoría: " + error.message);
  }

  return (data || []) as Auditoria[];
}

// Obtener registros de auditoría con múltiples filtros
// Los filtros son opcionales - si no se proporcionan, se muestran todos los registros
export async function obtenerAuditoriasConFiltros(filtros: {
  nombreUsuario?: string;
  rol?: string;
  fechaInicio?: string;
  fechaFin?: string;
}): Promise<Auditoria[]> {
  let query = supabase
    .from("Auditorias")
    .select(`*`);

  // Filtrar por fecha inicio (opcional)
  if (filtros.fechaInicio) {
    query = query.gte("Fecha_Hora", filtros.fechaInicio);
  }

  // Filtrar por fecha fin (opcional)
  if (filtros.fechaFin) {
    query = query.lte("Fecha_Hora", filtros.fechaFin);
  }

  const { data, error } = await query.order("Fecha_Hora", { ascending: false });

  if (error) {
    // Si la tabla no existe, retornar array vacío en lugar de lanzar error
    if (error.message?.includes("Could not find the table")) {
      console.warn("Tabla de auditoría no existe. Ejecuta la migración SQL.");
      return [];
    }
    throw new Error("Error obteniendo registros de auditoría: " + error.message);
  }

  let resultado = (data || []) as Auditoria[];

  // Enriquecer con información de usuarios
  resultado = await enriquecerConUsuarios(resultado);

  // Aplicar filtros de nombre de usuario y rol después de enriquecer
  if (filtros.nombreUsuario && resultado.length > 0) {
    const nombreBusqueda = filtros.nombreUsuario.toLowerCase().trim();
    resultado = resultado.filter((audit: Auditoria) => {
      const usuario = audit.users;
      if (!usuario) return false;
      
      const nombreCompleto = `${usuario.name || ""} ${usuario.lastname || ""}`.toLowerCase().trim();
      const nombre = (usuario.name || "").toLowerCase();
      const apellido = (usuario.lastname || "").toLowerCase();
      const email = (usuario.email || "").toLowerCase();
      
      return nombreCompleto.includes(nombreBusqueda) ||
             nombre.includes(nombreBusqueda) ||
             apellido.includes(nombreBusqueda) ||
             email.includes(nombreBusqueda);
    });
  }

  // Filtrar por rol
  if (filtros.rol && resultado.length > 0) {
    resultado = resultado.filter((audit: Auditoria) => {
      const usuario = audit.users;
      return usuario?.role === filtros.rol;
    });
  }

  return resultado;
}

