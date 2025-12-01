"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthProvider";
import DynamicForm from "@/components/DynamicForm";
import { log } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { loginConfig } from "@/lib/forms/login.form";
import AlvearLogo from "@/components/AlvearLogo";
import { useTheme } from "@/context/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";

export default function LoginPage() {
  const { signIn, user } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();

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
    <div className="min-h-screen flex items-center justify-center dark:bg-gradient-to-br dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 bg-gradient-to-br from-gray-50 via-white to-gray-100 px-4 py-12 relative">
      {/* Botón de cambio de tema en la esquina superior derecha */}
      <div className="absolute top-4 right-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="dark:text-gray-200 text-gray-700 dark:hover:text-white hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-100"
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
      </div>

      <div className="w-full max-w-md space-y-8">
        {/* Logo y título centrados */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="flex items-center justify-center">
            <AlvearLogo className="scale-150" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold dark:text-white text-gray-900 mb-2">
              Alvear Automotores
            </h1>
            <p className="text-sm dark:text-gray-400 text-gray-600">
              Sistema de gestión vehicular
            </p>
          </div>
        </div>

        {/* Formulario de login */}
        <div className="dark:bg-gray-800/90 bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border dark:border-gray-700 border-gray-200 p-8">
          <DynamicForm 
            config={loginConfig} 
            onSubmit={handleSubmit} 
            columns={1} 
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
