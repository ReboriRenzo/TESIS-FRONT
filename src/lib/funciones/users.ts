import { supabase } from "../supabaseClient";
import type { User, UserCreate } from "../interfaces/user";
import { convertirCamposDeTextoAMayusculas } from "../utils";


// Función para validar formato de email
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export async function insertarUsuarios(user: UserCreate): Promise<User> {
  if (user.password.length < 6) {
    throw new Error("La contraseña debe tener al menos 6 caracteres");
  }

  // Normalizar el email: trim y convertir a minúsculas
  const normalizedEmail = user.email.trim().toLowerCase();
  
  console.log("Email original:", user.email);
  console.log("Email normalizado:", normalizedEmail);
  
  // Validar formato de email
  if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
    throw new Error("El email proporcionado no tiene un formato válido. Por favor, verifique el email.");
  }

  console.log("Intentando crear usuario con email:", normalizedEmail);

  // Intentar usar el cliente de administración si está disponible
  const serviceRoleKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  let authData: any;
  let authError: any;
  let usedAdminClient = false;

  if (serviceRoleKey) {
    try {
      // Usar cliente de administración para crear usuarios sin restricciones
      const { createClient } = await import("@supabase/supabase-js");
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey
      );
      
      const { data: adminData, error: adminError } = await supabaseAdmin.auth.admin.createUser({
        email: normalizedEmail,
        password: user.password,
        email_confirm: true, // Confirmar email automáticamente
      });
      
      if (!adminError && adminData.user) {
        authData = { user: adminData.user };
        authError = adminError;
        usedAdminClient = true;
        console.log("Usuario creado con cliente de administración, email confirmado automáticamente");
      } else {
        throw adminError;
      }
    } catch (adminError) {
      console.warn("No se pudo usar cliente de administración, usando cliente público:", adminError);
      // Fallback al cliente público
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: user.password,
      });
      authData = data;
      authError = error;
      usedAdminClient = false;
    }
  } else {
    // Usar cliente público si no hay service role key
    console.warn("No hay SERVICE_ROLE_KEY configurada, usando cliente público. El email deberá confirmarse manualmente.");
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: user.password,
    });
    authData = data;
    authError = error;
    usedAdminClient = false;
  }

  if (authError) {
    console.error("Error de Supabase Auth:", authError);
    console.error("Código de error:", authError.status);
    console.error("Mensaje de error:", authError.message);
    
    // Mejorar los mensajes de error
    if (authError.message.includes("already registered") || 
        authError.message.includes("already exists") ||
        authError.message.includes("User already registered")) {
      throw new Error("Este email ya está registrado. Por favor, use otro email.");
    } else if (authError.message.includes("invalid") || authError.status === 400) {
      // Mostrar el mensaje original de Supabase para debugging
      throw new Error(`Error de validación: ${authError.message}. Por favor, verifique el formato del email.`);
    } else {
      throw new Error("Error creando usuario en Auth: " + authError.message);
    }
  }

  const authUser = authData.user;
  if (!authUser) throw new Error("No se recibió usuario de Auth");

  // Si usamos el cliente de administración, el email ya está confirmado
  // Si usamos el cliente público, intentar confirmar el email usando el cliente de administración
  if (!usedAdminClient && !authUser.email_confirmed_at && serviceRoleKey) {
    try {
      console.log("Confirmando email del usuario creado con cliente público...");
      const { createClient } = await import("@supabase/supabase-js");
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey
      );
      
      const { error: confirmError } = await supabaseAdmin.auth.admin.updateUserById(
        authUser.id,
        { email_confirm: true }
      );
      
      if (confirmError) {
        console.warn("No se pudo confirmar el email automáticamente:", confirmError);
      } else {
        console.log("Email confirmado exitosamente");
        // Actualizar el objeto authUser para reflejar la confirmación
        authUser.email_confirmed_at = new Date().toISOString();
      }
    } catch (confirmError) {
      console.warn("Error al confirmar el email:", confirmError);
    }
  } else if (!usedAdminClient && !authUser.email_confirmed_at && !serviceRoleKey) {
    console.warn("⚠️ IMPORTANTE: El usuario fue creado pero el email NO está confirmado. El usuario no podrá iniciar sesión hasta que se confirme el email.");
    console.warn("Para solucionar esto, configure NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY en su archivo .env.local");
  }

  // Convertir campos de texto a mayúsculas, pero preservar el email normalizado
  const userData = convertirCamposDeTextoAMayusculas(user);
  userData.display_name = userData.name + " " + userData.lastname;
  // Asegurar que el email se mantenga en minúsculas y normalizado
  userData.email = normalizedEmail;

  const { data, error } = await supabase
    .from("users")
    .upsert([
      {
        id: authUser.id, 
        email: normalizedEmail, // Usar el email normalizado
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

