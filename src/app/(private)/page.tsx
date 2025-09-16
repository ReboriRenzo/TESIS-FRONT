"use client";
import { useAuth } from "@/context/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { log } from "@/lib/utils";

export default function DashboardPage() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    log("Cerrando sesión...");
    await signOut();
  };

  return (
    <div className="container mx-auto p-6">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Dashboard - Área Privada</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-2">Información del Usuario</h2>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>ID:</strong> {user?.id}</p>
              <p><strong>Email confirmado:</strong> {user?.email_confirmed_at ? "Sí" : "No"}</p>
              <p><strong>Último acceso:</strong> {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : "N/A"}</p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <Button onClick={handleSignOut} variant="outline">
              Cerrar Sesión
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}