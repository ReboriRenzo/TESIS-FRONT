"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthProvider";
import DynamicForm from "@/components/DynamicForm";
import { log } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { loginConfig } from "@/lib/forms/login.form";
export default function LoginPage() {
  const { signIn, user } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Redirigir si el usuario ya está autenticado
  useEffect(() => {
    if (user) {
      log("Usuario ya autenticado, redirigiendo...");
      router.push("/home");
    }
  }, [user, router]);

  const handleSubmit = async (data: { email: string, password: string }) => {
    setIsLoading(true);
    
    try {
      const result = await signIn(data.email, data.password);
      log("Resultado del login en la página:");
      log(result);
      
      if (result.error) {
        log(`Error de login: ${result.error.message}`);
        // Mostrar error al usuario (puedes usar toast aquí si lo prefieres)
        alert(result.error.message || "Error al iniciar sesión. Por favor, verifique sus credenciales.");
      } else if (result.data?.user && result.data?.session) {
        log("Login exitoso, redirigiendo...");
        router.push("/home");
      } else {
        alert("Error al iniciar sesión. Por favor, intente nuevamente.");
      }
    } catch (error: any) {
      log(`Error en handleSubmit: ${error}`);
      alert(error.message || "Error al iniciar sesión. Por favor, intente nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-md py-8">
            <DynamicForm 
                config={loginConfig} 
                onSubmit={handleSubmit} 
                columns={1} 
                isLoading={isLoading}
            />
        </div>
  );
}
