"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Si ya está autenticado, redirigir a home
    if (!loading && user) {
      router.push("/home");
      return;
    }
    
    // Si no está autenticado, redirigir a login
    if (!loading && !user) {
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  // Mostrar loading mientras redirige
  return (
    <div className="flex justify-center items-center h-screen">
      <div className="animate-pulse">Redirigiendo...</div>
    </div>
  );
}
