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
    <div className="container mx-auto p-6">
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
        <Card>
          <CardHeader>
            <CardTitle>Acceso no autorizado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              No tienes permisos para acceder a ningún dashboard. 
              Contacta al administrador para obtener los permisos necesarios.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Rol actual: {userRole || "No definido"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}