"use client";
import { useAuth } from "@/context/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { log } from "@/lib/utils";
import GestorDB from "@/components/dashboard/GestorDB";
export default function DashboardPage() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    log("Cerrando sesión...");
    await signOut();
  };

  return (
    <div className="container mx-auto p-6">

      <GestorDB />
    </div>
  );
}