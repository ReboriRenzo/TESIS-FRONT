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

  // Verificar si el usuario ya existe en la tabla users (por email)
  const { data: usuariosExistentes, error: errorBusqueda } = await supabase
    .from("users")
    .select("id, email")
    .ilike("email", normalizedEmail);

  if (errorBusqueda) {
    console.error("Error al buscar usuarios existentes:", errorBusqueda.message);
    // Continuar con la creación si hay un error en la búsqueda
  } else if (usuariosExistentes && usuariosExistentes.length > 0) {
    throw new Error(`Ya existe un usuario con el email "${normalizedEmail}". Por favor, use un email diferente.`);
  }

  console.log("Intentando crear usuario con email:", normalizedEmail);

  // Intentar usar el cliente de administración si está disponible
  const serviceRoleKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  let authData: any;
  let authError: any;
  let usedAdminClient = false;
  let authUser: any = null;

  if (serviceRoleKey) {
    try {
      // Usar cliente de administración para crear usuarios sin restricciones
      const { createClient } = await import("@supabase/supabase-js");
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey
      );
      
      // PRIMERO: Buscar y ELIMINAR cualquier usuario existente con ese email en auth.users
      console.log("🔍 Buscando usuarios existentes con email:", normalizedEmail);
      let page = 1;
      let allUsers: any[] = [];
      let hasMore = true;
      
      // Obtener TODOS los usuarios (puede haber muchos, así que paginamos)
      while (hasMore) {
        const { data: usersPage, error: listError } = await supabaseAdmin.auth.admin.listUsers({
          page,
          perPage: 1000
        });
        
        if (listError) {
          console.error("Error listando usuarios:", listError);
          break;
        }
        
        if (usersPage?.users) {
          allUsers = allUsers.concat(usersPage.users);
          hasMore = usersPage.users.length === 1000;
          page++;
        } else {
          hasMore = false;
        }
      }
      
      // Buscar usuarios con el mismo email (case insensitive)
      const existingUsers = allUsers.filter(u => 
        u.email?.toLowerCase().trim() === normalizedEmail.toLowerCase().trim()
      );
      
      if (existingUsers.length > 0) {
        console.log(`🗑️ Encontrados ${existingUsers.length} usuario(s) con el mismo email. Eliminándolos...`);
        
        // Eliminar TODOS los usuarios con ese email
        for (const existingUser of existingUsers) {
          console.log(`Eliminando usuario ID: ${existingUser.id}, Email: ${existingUser.email}`);
          const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(existingUser.id);
          
          if (deleteError) {
            console.error(`❌ Error eliminando usuario ${existingUser.id}:`, deleteError);
            // Continuar con los demás aunque falle uno
          } else {
            console.log(`✅ Usuario ${existingUser.id} eliminado exitosamente`);
          }
        }
        
        // Esperar a que se propague la eliminación
        console.log("⏳ Esperando a que se propague la eliminación...");
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        console.log("✅ No se encontraron usuarios existentes con ese email");
      }
      
      // AHORA: Crear el nuevo usuario
      console.log("➕ Creando nuevo usuario...");
      const { data: adminData, error: adminError } = await supabaseAdmin.auth.admin.createUser({
        email: normalizedEmail,
        password: user.password,
        email_confirm: true, // Confirmar email automáticamente
      });
      
      if (!adminError && adminData.user) {
        authData = { user: adminData.user };
        authError = adminError;
        usedAdminClient = true;
        authUser = adminData.user;
        console.log("✅ Usuario creado con cliente de administración, email confirmado automáticamente");
      } else {
        throw adminError;
      }
    } catch (adminError: any) {
      console.warn("No se pudo usar cliente de administración, usando cliente público:", adminError);
      
      // Si el error es que el email ya existe, intentar eliminarlo primero
      if (adminError?.message?.includes("already registered") || adminError?.message?.includes("already exists")) {
        if (serviceRoleKey) {
          try {
            const { createClient } = await import("@supabase/supabase-js");
            const supabaseAdmin = createClient(
              process.env.NEXT_PUBLIC_SUPABASE_URL!,
              serviceRoleKey
            );
            
            const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
            const existingUser = existingUsers?.users.find(u => u.email?.toLowerCase() === normalizedEmail.toLowerCase());
            
            if (existingUser) {
              await supabaseAdmin.auth.admin.deleteUser(existingUser.id);
              await new Promise(resolve => setTimeout(resolve, 500));
              
              // Intentar crear de nuevo
              const { data: retryData, error: retryError } = await supabaseAdmin.auth.admin.createUser({
                email: normalizedEmail,
                password: user.password,
                email_confirm: true,
              });
              
              if (!retryError && retryData.user) {
                authData = { user: retryData.user };
                authError = null;
                usedAdminClient = true;
                authUser = retryData.user;
                console.log("Usuario creado exitosamente después de eliminar el existente");
              } else {
                throw retryError;
              }
            } else {
              throw adminError;
            }
          } catch (retryError) {
            throw adminError; // Lanzar el error original
          }
        } else {
          throw adminError;
        }
      } else {
        // Fallback al cliente público
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: user.password,
        });
        authData = data;
        authError = error;
        usedAdminClient = false;
        authUser = data?.user;
      }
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
    authUser = data?.user;
  }

  if (authError) {
    console.error("Error de Supabase Auth:", authError);
    console.error("Código de error:", authError.status);
    console.error("Mensaje de error:", authError.message);
    
    // Mejorar los mensajes de error
    if (authError.message.includes("already registered") || 
        authError.message.includes("already exists") ||
        authError.message.includes("User already registered")) {
      throw new Error("Este email ya está registrado en auth.users. Si lo eliminaste de la tabla users, también debes eliminarlo de auth.users en Supabase Dashboard → Authentication → Users.");
    } else if (authError.message.includes("invalid") || authError.status === 400) {
      // Mostrar el mensaje original de Supabase para debugging
      throw new Error(`Error de validación: ${authError.message}. Por favor, verifique el formato del email.`);
    } else {
      throw new Error("Error creando usuario en Auth: " + authError.message);
    }
  }

  // Usar authUser si ya fue asignado, sino obtenerlo de authData
  if (!authUser) {
    authUser = authData?.user;
  }
  if (!authUser || !authUser.id) {
    throw new Error("No se recibió usuario de Auth o el ID del usuario es inválido");
  }

  console.log("Usuario de Auth creado:", { id: authUser.id, email: authUser.email });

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

  // Esperar más tiempo para asegurar que el usuario esté completamente creado y propagado en auth.users
  // Esto es crítico para que la foreign key funcione correctamente
  console.log("⏳ Esperando a que el usuario se propague en auth.users...");
  await new Promise(resolve => setTimeout(resolve, 2000)); // Aumentado a 2 segundos

  // Verificar que el usuario existe en auth.users antes de insertar en la tabla users
  if (serviceRoleKey) {
    let verified = false;
    let attempts = 0;
    const maxAttempts = 5;
    
    // Intentar verificar el usuario varias veces (puede tomar tiempo en propagarse)
    while (!verified && attempts < maxAttempts) {
      try {
        const { createClient } = await import("@supabase/supabase-js");
        const supabaseAdmin = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          serviceRoleKey
        );
        
        const { data: userCheck, error: checkError } = await supabaseAdmin.auth.admin.getUserById(authUser.id);
        
        if (!checkError && userCheck?.user) {
          console.log("✅ Usuario verificado en auth.users:", userCheck.user.id);
          verified = true;
        } else {
          attempts++;
          if (attempts < maxAttempts) {
            console.log(`⏳ Intento ${attempts}/${maxAttempts}: Usuario aún no disponible, esperando...`);
            await new Promise(resolve => setTimeout(resolve, 1000));
          } else {
            console.warn("⚠️ No se pudo verificar el usuario después de varios intentos, pero continuando...");
          }
        }
      } catch (checkError: any) {
        attempts++;
        if (attempts < maxAttempts) {
          console.log(`⏳ Intento ${attempts}/${maxAttempts}: Error verificando, reintentando...`);
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          console.warn("⚠️ Error al verificar usuario después de varios intentos:", checkError.message);
        }
      }
    }
  }

  // Convertir campos de texto a mayúsculas, pero preservar el email normalizado
  const userData = convertirCamposDeTextoAMayusculas(user);
  userData.display_name = userData.name + " " + userData.lastname;
  // Asegurar que el email se mantenga en minúsculas y normalizado
  userData.email = normalizedEmail;

  console.log("📝 Intentando insertar en tabla users con ID:", authUser.id);

  // Primero verificar si el usuario ya existe en la tabla users
  const { data: existingUser, error: checkExistingError } = await supabase
    .from("users")
    .select("id")
    .eq("id", authUser.id)
    .maybeSingle(); // Usar maybeSingle en lugar de single para evitar error si no existe

  // Si el usuario ya existe, actualizarlo en lugar de insertarlo
  if (existingUser && !checkExistingError) {
    console.log("🔄 Usuario ya existe en tabla users, actualizando...");
    const { data, error } = await supabase
      .from("users")
      .update({
        email: normalizedEmail,
        display_name: userData.display_name,
        name: userData.name,
        lastname: userData.lastname,
        role: userData.role,
        is_active: true,
      })
      .eq("id", authUser.id)
      .select()
      .single();

    if (error) {
      console.error("❌ Error actualizando usuario en users:", error);
      throw new Error("Error actualizando usuario en tabla users: " + error.message);
    }

    console.log("✅ Usuario actualizado exitosamente en tabla users:", data);
    return data as User;
  }

  // Si no existe, intentar insertarlo
  // Intentar varias veces en caso de problemas de timing con la foreign key
  let insertSuccess = false;
  let lastError: any = null;
  let attempts = 0;
  const maxInsertAttempts = 3;

  while (!insertSuccess && attempts < maxInsertAttempts) {
    attempts++;
    console.log(`📝 Intento ${attempts}/${maxInsertAttempts} de insertar en users...`);
    
    const { data, error } = await supabase
      .from("users")
      .insert([
        {
          id: authUser.id, 
          email: normalizedEmail,
          display_name: userData.display_name,
          name: userData.name,
          lastname: userData.lastname,
          role: userData.role,
          is_active: true,
        },
      ])
      .select()
      .single();

    if (!error && data) {
      console.log("✅ Usuario insertado exitosamente en tabla users:", data);
      return data as User;
    } else {
      lastError = error;
      console.warn(`⚠️ Intento ${attempts} falló:`, error?.message);
      
      // Si es un error de foreign key, esperar más tiempo antes de reintentar
      if (error?.code === "23503" || error?.message?.includes("foreign key")) {
        if (attempts < maxInsertAttempts) {
          console.log("⏳ Error de foreign key, esperando más tiempo antes de reintentar...");
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      } else {
        // Si es otro tipo de error, no reintentar
        break;
      }
    }
  }

  // Si llegamos aquí, todos los intentos fallaron
  const error = lastError;

  if (error) {
    console.error("❌ Error detallado al insertar en users:", error);
    console.error("ID del usuario de Auth:", authUser.id);
    console.error("Email:", normalizedEmail);
    console.error("Código de error:", error.code);
    console.error("Detalles completos:", JSON.stringify(error, null, 2));
    
    // Si es un error de foreign key (23503), el usuario existe en auth.users pero la foreign key no lo reconoce
    // Esto puede pasar por problemas de timing o configuración de la foreign key
    if (error.code === "23503" || error.message?.includes("foreign key constraint")) {
      // Intentar usar el cliente de administración para insertar directamente
      if (serviceRoleKey) {
        console.log("🔧 Intentando insertar usando cliente de administración...");
        try {
          const { createClient } = await import("@supabase/supabase-js");
          const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            serviceRoleKey
          );
          
          const { data: adminData, error: adminError } = await supabaseAdmin
            .from("users")
            .insert([
              {
                id: authUser.id, 
                email: normalizedEmail,
                display_name: userData.display_name,
                name: userData.name,
                lastname: userData.lastname,
                role: userData.role,
                is_active: true,
              },
            ])
            .select()
            .single();

          if (!adminError && adminData) {
            console.log("✅ Usuario insertado exitosamente usando cliente de administración:", adminData);
            return adminData as User;
          } else {
            console.error("❌ Error incluso con cliente de administración:", adminError);
          }
        } catch (adminInsertError: any) {
          console.error("❌ Error al intentar insertar con cliente de administración:", adminInsertError);
        }
      }
      
      // Si todo falla, dar instrucciones claras
      throw new Error(
        `Error de foreign key: El usuario fue creado en auth.users (ID: ${authUser.id}) pero no se pudo insertar en la tabla users. ` +
        `Esto puede deberse a que la foreign key no está correctamente configurada o hay un problema de timing. ` +
        `SOLUCIÓN: Ve a Supabase Dashboard → SQL Editor y ejecuta: ` +
        `INSERT INTO users (id, email, display_name, name, lastname, role, is_active) ` +
        `VALUES ('${authUser.id}', '${normalizedEmail}', '${userData.display_name}', '${userData.name}', '${userData.lastname}', '${userData.role}', true) ` +
        `ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, display_name = EXCLUDED.display_name, name = EXCLUDED.name, lastname = EXCLUDED.lastname, role = EXCLUDED.role, is_active = EXCLUDED.is_active;`
      );
    }
    
    // Si es un error de duplicado, intentar actualizar
    if (error.code === "23505" || error.message?.includes("duplicate") || error.message?.includes("unique")) {
      console.log("🔄 Conflicto detectado, intentando actualizar usuario existente...");
      const { data: updateData, error: updateError } = await supabase
        .from("users")
        .update({
          email: normalizedEmail,
          display_name: userData.display_name,
          name: userData.name,
          lastname: userData.lastname,
          role: userData.role,
          is_active: true,
        })
        .eq("id", authUser.id)
        .select()
        .single();

      if (!updateError && updateData) {
        console.log("✅ Usuario actualizado exitosamente:", updateData);
        return updateData as User;
      }
    }
    
    throw new Error("Error insertando en tabla users: " + error.message);
  }

  console.log("✅ Usuario insertado exitosamente en tabla users:", data);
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
export async function actualizarPerfilUsuario(
  id: string, 
  datos: { name: string; lastname: string },
  usuarioActualId?: string
): Promise<User> {
  const userData = convertirCamposDeTextoAMayusculas(datos);
  const displayName = userData.name + " " + userData.lastname;

  // Obtener datos anteriores para el registro de auditoría
  const usuarioAnterior = await obtenerUsuarioPorId(id);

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

  // Registrar en auditoría si se proporciona el ID del usuario que hace el cambio
  if (usuarioActualId) {
    try {
      const { registrarAccion } = await import("@/lib/utils/auditoria");
      const cambios: string[] = [];
      
      if (usuarioAnterior.name !== userData.name) {
        cambios.push(`Nombre: "${usuarioAnterior.name}" → "${userData.name}"`);
      }
      if (usuarioAnterior.lastname !== userData.lastname) {
        cambios.push(`Apellido: "${usuarioAnterior.lastname}" → "${userData.lastname}"`);
      }
      
      if (cambios.length > 0) {
        await registrarAccion(
          usuarioActualId,
          `Actualizó información del usuario ${usuarioAnterior.email || id}: ${cambios.join(", ")}`
        );
      }
    } catch (auditError) {
      // No fallar la operación principal si falla el registro de auditoría
      console.error("Error registrando en auditoría:", auditError);
    }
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

// Actualizar usuario completo (para administradores)
export async function actualizarUsuario(
  id: string,
  datos: { name: string; lastname: string; email: string; role: string },
  usuarioActualId?: string
): Promise<User> {
  const userData = convertirCamposDeTextoAMayusculas(datos);
  const displayName = userData.name + " " + userData.lastname;
  
  // Normalizar el email
  const normalizedEmail = datos.email.trim().toLowerCase();
  
  // Verificar si el email ya existe en otro usuario
  const { data: usuariosExistentes, error: errorBusqueda } = await supabase
    .from("users")
    .select("id, email")
    .ilike("email", normalizedEmail)
    .neq("id", id);

  if (errorBusqueda) {
    console.error("Error al buscar usuarios existentes:", errorBusqueda.message);
    throw errorBusqueda;
  }

  if (usuariosExistentes && usuariosExistentes.length > 0) {
    throw new Error(`Ya existe un usuario con el email "${normalizedEmail}". Por favor, use un email diferente.`);
  }

  // Obtener datos anteriores para el registro de auditoría
  const usuarioAnterior = await obtenerUsuarioPorId(id);

  // Actualizar en la tabla users
  const { data, error } = await supabase
    .from("users")
    .update({
      name: userData.name,
      lastname: userData.lastname,
      display_name: displayName,
      email: normalizedEmail,
      role: datos.role,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error("Error actualizando usuario: " + error.message);
  }

  // Actualizar email en auth.users si está disponible el service role key
  const serviceRoleKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  if (serviceRoleKey && normalizedEmail !== usuarioAnterior.email) {
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey
      );
      
      await supabaseAdmin.auth.admin.updateUserById(id, {
        email: normalizedEmail,
      });
    } catch (authError) {
      console.warn("No se pudo actualizar el email en auth.users:", authError);
      // No fallar la operación principal si falla la actualización en auth
    }
  }

  // Registrar en auditoría si se proporciona el ID del usuario que hace el cambio
  if (usuarioActualId) {
    try {
      const { registrarAccion } = await import("@/lib/utils/auditoria");
      const cambios: string[] = [];
      
      if (usuarioAnterior.name !== userData.name) {
        cambios.push(`Nombre: "${usuarioAnterior.name}" → "${userData.name}"`);
      }
      if (usuarioAnterior.lastname !== userData.lastname) {
        cambios.push(`Apellido: "${usuarioAnterior.lastname}" → "${userData.lastname}"`);
      }
      if (usuarioAnterior.email !== normalizedEmail) {
        cambios.push(`Email: "${usuarioAnterior.email}" → "${normalizedEmail}"`);
      }
      if (usuarioAnterior.role !== datos.role) {
        cambios.push(`Rol: "${usuarioAnterior.role}" → "${datos.role}"`);
      }
      
      if (cambios.length > 0) {
        await registrarAccion(
          usuarioActualId,
          `Actualizó información del usuario ${usuarioAnterior.email || id}: ${cambios.join(", ")}`
        );
      }
    } catch (auditError) {
      // No fallar la operación principal si falla el registro de auditoría
      console.error("Error registrando en auditoría:", auditError);
    }
  }

  return data as User;
}

// Activar/Desactivar usuario
export async function toggleUsuarioActivo(
  id: string, 
  isActive: boolean,
  usuarioActualId?: string
): Promise<User> {
  try {
    // Obtener datos del usuario antes del cambio para auditoría
    const usuarioAnterior = await obtenerUsuarioPorId(id);
    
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

    // Registrar en auditoría si se proporciona el ID del usuario que hace el cambio
    if (usuarioActualId) {
      try {
        const { registrarAccion } = await import("@/lib/utils/auditoria");
        await registrarAccion(
          usuarioActualId,
          `${isActive ? "Activó" : "Desactivó"} usuario ${usuarioAnterior.email || id} (${usuarioAnterior.name} ${usuarioAnterior.lastname})`
        );
      } catch (auditError) {
        // No fallar la operación principal si falla el registro de auditoría
        console.error("Error registrando en auditoría:", auditError);
      }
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

