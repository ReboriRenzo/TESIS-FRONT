"use client";
import { useAuth } from "@/context/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toggleUsuarioActivo, obtenerUsuarioCompleto } from "@/lib/funciones/users";
import { useEffect, useState } from "react";
import { User } from "@/lib/interfaces/user";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Shield, User as UserIcon, Mail, Calendar, Power, ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";

function ProfilePageContent() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const cargarDatosUsuario = async () => {
      try {
        const userProfile = await obtenerUsuarioCompleto(id as string);
        setUserData(userProfile);
      } catch (error) {
        console.error("Error cargando datos del usuario:", error);
        toast.error("Error cargando datos del usuario");
        router.push("/home");
      } finally {
        setLoading(false);
      }
    };

    cargarDatosUsuario();
  }, [id, router]);

  const handleToggleActive = async () => {
    if (!userData || !user?.id) return;

    setUpdating(true);
    try {
      const newStatus = !userData.is_active;
      const updatedUser = await toggleUsuarioActivo(userData.id, newStatus, user.id);
      setUserData(updatedUser);
      toast.success(
        `Usuario ${newStatus ? "activado" : "desactivado"} correctamente`
      );
    } catch (error) {
      console.error("Error actualizando estado del usuario:", error);
      toast.error("Error actualizando estado del usuario");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse">Cargando...</div>
      </div>
    );
  }


  if (!userData) {
    return (
      <div className="container mx-auto p-6">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Usuario no encontrado.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Botón de regreso */}
      <div className="max-w-2xl mx-auto">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      {/* Información del Usuario */}
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              Perfil de Usuario
            </CardTitle>
            <Badge 
              variant={userData?.is_active ? "default" : "secondary"}
              className={userData?.is_active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
            >
              {userData?.is_active ? "Activo" : "Inactivo"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Nombre Completo</p>
              <p className="text-lg">{userData?.display_name}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <p>{userData?.email}</p>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Rol</p>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <Badge variant="outline">{userData?.role}</Badge>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">ID de Usuario</p>
              <p className="font-mono text-sm">{userData?.id}</p>
            </div>
          </div>

          {/* Información adicional de Auth */}
          {userData?.auth_user && (
            <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
              <p className="text-sm font-medium text-muted-foreground">Información de Autenticación</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="font-medium">Email confirmado:</span> 
                  <Badge variant={userData.auth_user.email_confirmed_at ? "default" : "secondary"} className="ml-2">
                    {userData.auth_user.email_confirmed_at ? "Sí" : "No"}
                  </Badge>
                </div>
                <div>
                  <span className="font-medium">Último acceso:</span> 
                  <span className="ml-2">
                    {userData.auth_user.last_sign_in_at 
                      ? new Date(userData.auth_user.last_sign_in_at).toLocaleString() 
                      : "Nunca"
                    }
                  </span>
                </div>
                <div>
                  <span className="font-medium">Creado:</span> 
                  <span className="ml-2">
                    {new Date(userData.auth_user.created_at).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="font-medium">Estado Auth:</span> 
                  <Badge variant={userData.auth_user.banned_until ? "destructive" : "default"} className="ml-2">
                    {userData.auth_user.banned_until ? "Baneado" : "Activo"}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {userData?.created_at && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Fecha de Creación</p>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <p>{new Date(userData?.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Acciones de Administración */}
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Power className="h-5 w-5" />
            Acciones de Administración
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">
                  {userData?.is_active ? "Desactivar Usuario" : "Activar Usuario"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {userData?.is_active 
                    ? "El usuario no podrá acceder al sistema" 
                    : "El usuario podrá acceder al sistema nuevamente"
                  }
                </p>
              </div>
              <Button
                variant={userData?.is_active ? "destructive" : "default"}
                onClick={handleToggleActive}
                disabled={updating}
                className="min-w-[120px]"
              >
                {updating ? "Procesando..." : userData?.is_active ? "Desactivar" : "Activar"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute 
      authorizedRoles={["ADMIN", "RRHH"]}
      rule="any_of"
      fallbackMessage="Solo administradores y usuarios de RRHH pueden acceder a los perfiles de otros usuarios"
    >
      <ProfilePageContent />
    </ProtectedRoute>
  );
}