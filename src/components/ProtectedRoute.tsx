"use client";
import { usePageAccess } from "@/hooks/useRoleValidation";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield } from "lucide-react";
import { toast } from "sonner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  authorizedRoles: string[];
  rule?: "any_of" | "all_of";
  fallbackMessage?: string;
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  authorizedRoles,
  rule = "any_of",
  fallbackMessage = "No tienes permisos para acceder a esta página",
  redirectTo = "/home"
}: ProtectedRouteProps) {
  const { hasAccess, loading, userRole } = usePageAccess(authorizedRoles, rule);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !hasAccess) {
      toast.error(fallbackMessage);
      router.push(redirectTo);
    }
  }, [hasAccess, loading, fallbackMessage, redirectTo, router]);

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse">Cargando...</div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="container mx-auto p-6">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="flex justify-center">
              <Shield className="h-12 w-12 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Acceso Denegado</h2>
              <p className="text-muted-foreground mt-2">{fallbackMessage}</p>
              {userRole && (
                <p className="text-sm text-muted-foreground mt-1">
                  Tu rol actual: <span className="font-medium">{userRole}</span>
                </p>
              )}
            </div>
            <Button
              variant="outline"
              onClick={() => router.push(redirectTo)}
              className="mt-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
