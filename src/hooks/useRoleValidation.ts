"use client";
import { useAuth } from "@/context/AuthProvider";
import { obtenerUsuarioPorId } from "@/lib/funciones/users";
import { useEffect, useState } from "react";

export interface RoleValidationOptions {
  authorizedRoles: string[];
  rule?: "any_of" | "all_of";
  redirectTo?: string;
  showError?: boolean;
}

export function useRoleValidation(options: RoleValidationOptions) {
  const { user } = useAuth();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    const validateRole = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        const userProfile = await obtenerUsuarioPorId(user.id);
        setUserRole(userProfile.role);
        
        const { authorizedRoles, rule = "any_of" } = options;
        
        let access = false;
        if (rule === "any_of") {
          access = authorizedRoles.includes(userProfile.role);
        } else if (rule === "all_of") {
          access = authorizedRoles.every(role => userProfile.role === role);
        }
        
        setHasAccess(access);
      } catch (error) {
        console.error("Error validando rol:", error);
        setHasAccess(false);
      } finally {
        setLoading(false);
      }
    };

    validateRole();
  }, [user?.id, options.authorizedRoles, options.rule]);

  return {
    userRole,
    hasAccess,
    loading,
    isAdmin: userRole === "ADMIN",
    isRRHH: userRole === "RRHH",
    isVentas: userRole === "VENTAS",
    isMecanico: userRole === "MECANICO",
    isGestor: userRole === "GESTOR"
  };
}

// Hook específico para validación de acceso a páginas
export function usePageAccess(authorizedRoles: string[], rule: "any_of" | "all_of" = "any_of") {
  const { userRole, hasAccess, loading } = useRoleValidation({ 
    authorizedRoles, 
    rule 
  });

  return {
    userRole,
    hasAccess,
    loading,
    canAccess: hasAccess && !loading
  };
}

// Hook para validación de elementos de navegación
export function useNavigationAccess(authorizedRoles: string[], rule: "any_of" | "all_of" = "any_of") {
  const { userRole, hasAccess, loading } = useRoleValidation({ 
    authorizedRoles, 
    rule 
  });

  return {
    userRole,
    hasAccess,
    loading,
    shouldShow: hasAccess && !loading
  };
}
