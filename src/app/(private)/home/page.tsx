"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthProvider";
import { useRoleValidation } from "@/hooks/useRoleValidation";
import { log } from "@/lib/utils";
import GestorDB from "@/components/dashboard/GestorDB";
import VentasDB from "@/components/dashboard/VentasDB";
import MecanicoDB from "@/components/dashboard/MecanicoDB";
import GestorLegalDB from "@/components/dashboard/GestorLegalDB";
import AlvearLogo from "@/components/AlvearLogo";
export default function HomePage() {
  const { user } = useAuth();
  
  // Validar roles para mostrar dashboards específicos
  const { userRole, loading: loadingGestor, isAdmin, isGestor } = useRoleValidation({
    authorizedRoles: ["ADMIN", "GESTOR"],
    rule: "any_of"
  });
  
  const { userRole: ventasRole, loading: loadingVentas, isVentas } = useRoleValidation({
    authorizedRoles: ["VENTAS"],
    rule: "any_of"
  });

  const { userRole: mecanicoRole, loading: loadingMecanico, isMecanico } = useRoleValidation({
    authorizedRoles: ["MECANICO"],
    rule: "any_of"
  });

  const { userRole: gestorLegalRole, loading: loadingGestorLegal, isGestor: isGestorLegal } = useRoleValidation({
    authorizedRoles: ["GESTOR"],
    rule: "any_of"
  });

  // Mostrar loading mientras se valida el rol
  if (loadingGestor || loadingVentas || loadingMecanico || loadingGestorLegal) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Cargando dashboard...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header con Logo y Bienvenida */}
      <div className="flex flex-col items-center justify-center mb-8 pb-8 border-b dark:border-gray-700 border-gray-200">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center">
            <AlvearLogo className="scale-150" />
          </div>
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold dark:text-white text-gray-900 mb-2">
              Alvear Automotores
            </h1>
            <p className="text-lg dark:text-gray-400 text-gray-600">
              Sistema de Gestión Vehicular
            </p>
          </div>
        </div>
      </div>

      {/* Dashboard para ADMIN (Gestor completo) */}
      {isAdmin && (
        <GestorDB />
      )}
      
      {/* Dashboard para GESTOR (solo evaluación legal) */}
      {isGestorLegal && !isAdmin && (
        <GestorLegalDB />
      )}
      
      {/* Dashboard para VENTAS */}
      {isVentas && (
        <VentasDB />
      )}

       {/* Dashboard para MECANICO */}
       {isMecanico && (
        <MecanicoDB />
      )}
      
      {/* Mensaje si no tiene permisos para ningún dashboard */}
      {!isAdmin && !isGestorLegal && !isVentas && !isMecanico && (
        <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
          <CardHeader>
            <CardTitle className="dark:text-white text-gray-900">Acceso no autorizado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="dark:text-gray-300 text-gray-600">
              No tienes permisos para acceder a ningún dashboard. 
              Contacta al administrador para obtener los permisos necesarios.
            </p>
            <p className="text-sm dark:text-gray-400 text-gray-500 mt-2">
              Rol actual: {userRole || "No definido"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}