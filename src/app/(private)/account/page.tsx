"use client";
import { useAuth } from "@/context/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { obtenerUsuarioPorId, actualizarPerfilUsuario, cambiarContraseña } from "@/lib/funciones/users";
import { useEffect, useState } from "react";
import { User } from "@/lib/interfaces/user";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    lastname: "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const cargarDatosUsuario = async () => {
    if (user?.id) {
      try {
        const userProfile = await obtenerUsuarioPorId(user.id);
        setUserData(userProfile);
        setFormData({
          name: userProfile.name,
          lastname: userProfile.lastname,
        });
      } catch (error) {
        console.error("Error cargando datos del usuario:", error);
        toast.error("Error cargando datos del perfil");
      } finally {
        setLoading(false);
      }
    }
  };
  useEffect(() => {
    cargarDatosUsuario();
  }, [user?.id]);

  const handleSaveProfile = async () => {
    if (!user?.id) return;

    try {
      const updatedUser = await actualizarPerfilUsuario(user.id, formData, user.id);
      setUserData(updatedUser);
      setEditing(false);
      toast.success("Perfil actualizado correctamente");
    } catch (error) {
      console.error("Error actualizando perfil:", error);
      toast.error("Error actualizando perfil");
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      await cambiarContraseña(passwordData.newPassword);
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setChangingPassword(false);
      toast.success("Contraseña cambiada correctamente");
    } catch (error) {
      console.error("Error cambiando contraseña:", error);
      toast.error("Error cambiando contraseña");
    }
  };

  if (loading) {
    return <div className="container mx-auto p-6 animate-pulse">Cargando...</div>;
  }

  if (!user || !userData) {
    return <div className="container mx-auto p-6">Error cargando datos del usuario</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Información del Perfil */}
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Mi Perfil</CardTitle>
          <Button
            variant={editing ? "outline" : "default"}
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Cancelar" : "Editar Perfil"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nombre</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="lastname">Apellido</Label>
                <Input
                  id="lastname"
                  value={formData.lastname}
                  onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                />
              </div>
              <Button onClick={handleSaveProfile} className="w-full">
                Guardar Cambios
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <p><strong>Nombre completo:</strong> {userData.display_name}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>Rol:</strong> {userData.role}</p>
              <p><strong>Último acceso:</strong> {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : "N/A"}</p>
            </div>
          )}
        </CardContent>
      </Card>
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Seguridad</CardTitle>
          <Button
            variant={changingPassword ? "outline" : "default"}
            onClick={() => setChangingPassword(!changingPassword)}
          >
            {changingPassword ? "Cancelar" : "Cambiar Contraseña"}
          </Button>
        </CardHeader>
        <CardContent>
          {changingPassword ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="newPassword">Nueva Contraseña</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                />
              </div>
              <Button onClick={handleChangePassword} className="w-full">
                Cambiar Contraseña
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground">
              Haz clic en "Cambiar Contraseña" para actualizar tu contraseña de acceso.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <Button
            variant="destructive"
            onClick={signOut}
            className="w-full"
          >
            Cerrar Sesión
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}