import { supabase } from "../supabaseClient";
import type { User, UserCreate } from "../interfaces/user";
import { convertirCamposDeTextoAMayusculas } from "../utils";


export async function insertarUsuarios(user: UserCreate): Promise<User> {
  if (user.password.length < 6) {
    throw new Error("La contraseña debe tener al menos 6 caracteres");
  }

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: user.email,
    password: user.password,
  });

  if (authError) {
    throw new Error("Error creando usuario en Auth: " + authError.message);
  }

  const authUser = authData.user;
  if (!authUser) throw new Error("No se recibió usuario de Auth");

  if (!authUser.email_confirmed_at) {
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const serviceRoleKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
      
      if (serviceRoleKey) {
        const supabaseAdmin = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          serviceRoleKey
        );
        
        await supabaseAdmin.auth.admin.updateUserById(
          authUser.id,
          { email_confirm: true }
        );
      }
    } catch (confirmError) {
      // Silenciar error de confirmación
    }
  }

  const userData = convertirCamposDeTextoAMayusculas(user);
  userData.display_name = userData.name + " " + userData.lastname;

  const { data, error } = await supabase
    .from("users")
    .upsert([
      {
        id: authUser.id, 
        email: user.email,
        display_name: userData.display_name,
        name: userData.name,
        lastname: userData.lastname,
        role: userData.role,
        is_active: true,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error("Error insertando en tabla users: " + error.message);
  }

  return data as User;
}

export async function probarLoginUsuario(email: string, password: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      return false;
    }

    if (data.user && data.session) {
      await supabase.auth.signOut();
      return true;
    }

    return false;
  } catch (error) {
    return false;
  }
}


// Obtener todos los clientes
export async function obtenerTodosLosUsuarios(): Promise<User[]> {
  const { data, error } = await supabase
    .from("users")
    .select("*")    
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Error obteniendo usuarios: " + error.message);
  }

  return (data ?? []) as User[];
}



export async function obtenerUsuarioPorId(id: string): Promise<User> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error("Error obteniendo usuario: " + error.message);
  }

  return data as User;
}

// Actualizar datos del perfil del usuario
export async function actualizarPerfilUsuario(id: string, datos: { name: string; lastname: string }): Promise<User> {
  const userData = convertirCamposDeTextoAMayusculas(datos);
  const displayName = userData.name + " " + userData.lastname;

  const { data, error } = await supabase
    .from("users")
    .update({
      name: userData.name,
      lastname: userData.lastname,
      display_name: displayName,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error("Error actualizando perfil: " + error.message);
  }

  return data as User;
}

// Cambiar contraseña del usuario
export async function cambiarContraseña(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({
    password: password
  });

  if (error) {
    throw new Error("Error cambiando contraseña: " + error.message);
  }
}

// Activar/Desactivar usuario
export async function toggleUsuarioActivo(id: string, isActive: boolean): Promise<User> {
  try {
    // Actualizar en la tabla users
    const { data, error } = await supabase
      .from("users")
      .update({ is_active: isActive })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw new Error("Error actualizando estado del usuario: " + error.message);
    }

    return data as User;
  } catch (error) {
    throw new Error("Error actualizando estado del usuario: " + (error as Error).message);
  }
}

// Obtener información completa del usuario incluyendo estado de Auth
export async function obtenerUsuarioCompleto(id: string): Promise<User> {
  try {
    // Obtener datos de la tabla users
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .single();

    if (userError) {
      throw new Error("Error obteniendo usuario: " + userError.message);
    }

    // Obtener datos de Auth (si es posible)
    try {
      const { data: authData, error: authError } = await supabase.auth.admin.getUserById(id);
      if (!authError && authData.user) {
        return {
          ...userData,
          auth_user: authData.user,
          is_active: !(authData.user as any).banned_until // Si no está baneado, está activo
        } as User;
      }
    } catch (authError) {
      // No se pudo obtener datos de Auth, continuar solo con datos de tabla users
    }

    return userData as User;
  } catch (error) {
    throw new Error("Error obteniendo usuario completo: " + (error as Error).message);
  }
}

