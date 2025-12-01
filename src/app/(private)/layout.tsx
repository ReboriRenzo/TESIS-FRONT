"use client";
import { useAuth } from "@/context/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Navbar from "@/components/navigation/Navbar";
import { Toaster } from "@/components/ui/sonner";

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      // Si no hay usuario autenticado, redirigir al login
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div>Cargando...</div>
      </div>
    );
  }

  // Si no hay usuario, no mostrar nada (se redirigirá)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen dark:bg-gray-900 bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-6 dark:bg-gray-900 bg-gray-50">
        {children}
      </main>
      <Toaster />
    </div>
  );
}
