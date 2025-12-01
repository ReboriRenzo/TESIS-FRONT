// src/context/AuthProvider.tsx
"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { log } from "@/lib/utils";

type AuthContextType = {
  user: any;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay session activa
    const getSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        // Si hay un error relacionado con refresh token inválido, limpiar la sesión
        if (error) {
          // Si el error es de refresh token inválido, limpiar el almacenamiento
          if (error.message?.includes("Refresh Token") || 
              error.message?.includes("refresh_token") ||
              error.name === "AuthApiError") {
            console.log("Token de refresh inválido, limpiando sesión...");
            // Limpiar cualquier token inválido del almacenamiento
            await supabase.auth.signOut();
            setUser(null);
            setLoading(false);
            return;
          }
          // Para otros errores, solo loguear
          console.warn("Error obteniendo sesión:", error.message);
        }
        
        setUser(data.session?.user ?? null);
        setLoading(false);
      } catch (error: any) {
        // Capturar cualquier error inesperado
        console.warn("Error inesperado al obtener sesión:", error);
        setUser(null);
        setLoading(false);
      }
    };

    getSession();

    // Listener para cambios de session
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Manejar eventos específicos
        if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
          setUser(session?.user ?? null);
        } else if (event === 'SIGNED_IN') {
          setUser(session?.user ?? null);
        } else {
          setUser(session?.user ?? null);
        }
      }
    );

    return () => subscription.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      // Normalizar el email: trim y convertir a minúsculas
      const normalizedEmail = email.trim().toLowerCase();
      
      log(`AuthProvider: Intentando signIn con email: ${normalizedEmail}`);
      const result = await supabase.auth.signInWithPassword({ 
        email: normalizedEmail, 
        password 
      });
      
      // Mostrar todo el objeto result
      log("AuthProvider: Resultado completo del signIn:");
      log(result);
      
      if (result.error) {
        log(`AuthProvider: Error en signIn: ${result.error.message}`);
        
        // Mejorar mensajes de error
        if (result.error.message.includes("Invalid login credentials") || 
            result.error.message.includes("Email not confirmed")) {
          result.error.message = "Credenciales inválidas o email no confirmado. Por favor, verifique sus credenciales o contacte al administrador.";
        }
      }
      
      if (result.data.user && result.data.session) {
        log("AuthProvider: Login exitoso");
        log(`Usuario: ${result.data.user.email}`);
        setUser(result.data.user);
      } else {
        log("AuthProvider: Login falló - no hay usuario o sesión");
      }
      
      return result;
    } catch (error: any) {
      log(`AuthProvider: Error en signIn: ${error}`);
      return {
        data: { user: null, session: null },
        error: {
          message: error.message || "Error al iniciar sesión. Por favor, intente nuevamente.",
          status: 400
        }
      };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
