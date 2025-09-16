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
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
      setLoading(false);
    };

    getSession();

    // Listener para cambios de session
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      log(`AuthProvider: Intentando signIn con email: ${email}`);
      const result = await supabase.auth.signInWithPassword({ email, password });
      
      // Mostrar todo el objeto result
      log("AuthProvider: Resultado completo del signIn:");
      log(result);
      
      if (result.data.user && result.data.session) {
        log("AuthProvider: Login exitoso");
        log(`Usuario: ${result}`);
        setUser(result.data.user);
      } else {
        log("AuthProvider: Login falló - no hay usuario o sesión");
      }
      
      return result;
    } catch (error) {
      log(`AuthProvider: Error en signIn: ${error}`);
      throw error;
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
