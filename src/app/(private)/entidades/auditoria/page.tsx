"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { obtenerTodasLasAuditorias, obtenerAuditoriasPorRoles } from "@/lib/funciones/auditoria";
import { Auditoria } from "@/lib/interfaces/auditoria";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const columns: ColumnDef<Auditoria>[] = [
  {
    accessorKey: "Fecha",
    header: "Fecha y Hora",
    cell: ({ row }) => {
      const fecha = new Date(row.original.Fecha);
      return (
        <div className="flex flex-col">
          <span className="font-medium">
            {format(fecha, "dd/MM/yyyy", { locale: es })}
          </span>
          <span className="text-sm text-muted-foreground">
            {format(fecha, "HH:mm:ss", { locale: es })}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "Usuario",
    header: "Usuario",
    cell: ({ row }) => {
      const usuario = row.original.Usuario || row.original.users;
      if (!usuario) {
        return <span className="text-muted-foreground">Usuario eliminado</span>;
      }
      return (
        <div className="flex flex-col">
          <span className="font-medium">
            {usuario.name} {usuario.lastname}
          </span>
          <span className="text-sm text-muted-foreground">{usuario.email}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "Rol_Usuario",
    header: "Rol",
    cell: ({ row }) => {
      const rol = row.original.Rol_Usuario;
      const rolLabels: Record<string, string> = {
        ADMIN: "Administrador",
        VENTAS: "Vendedor",
        MECANICO: "Mecánico",
        GESTOR: "Gestor",
        RRHH: "Recursos Humanos",
      };
      
      const rolVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
        ADMIN: "destructive",
        VENTAS: "default",
        MECANICO: "secondary",
        GESTOR: "outline",
        RRHH: "outline",
      };

      return (
        <Badge variant={rolVariant[rol || ""] || "outline"}>
          {rolLabels[rol || ""] || rol || "Sin rol"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "Accion",
    header: "Acción",
    cell: ({ row }) => {
      return <span className="font-medium">{row.original.Accion}</span>;
    },
  },
  {
    accessorKey: "Vehiculo",
    header: "Vehículo",
    cell: ({ row }) => {
      const vehiculo = row.original.Vehiculo;
      if (!vehiculo) {
        return <span className="text-muted-foreground">-</span>;
      }
      return (
        <div className="flex flex-col">
          <span className="font-medium">Patente: {vehiculo.Patente}</span>
          <span className="text-sm text-muted-foreground">ID: {vehiculo.ID}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "Detalles",
    header: "Detalles",
    cell: ({ row }) => {
      const detalles = row.original.Detalles;
      if (!detalles || Object.keys(detalles).length === 0) {
        return <span className="text-muted-foreground">-</span>;
      }
      return (
        <div className="max-w-xs">
          <pre className="text-xs bg-muted p-2 rounded overflow-auto">
            {JSON.stringify(detalles, null, 2)}
          </pre>
        </div>
      );
    },
  },
];

export default function AuditoriaPage() {
  const [data, setData] = useState<Auditoria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroRol, setFiltroRol] = useState<string>("TODOS");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        let auditorias: Auditoria[];
        
        if (filtroRol === "TODOS") {
          auditorias = await obtenerTodasLasAuditorias();
        } else {
          auditorias = await obtenerAuditoriasPorRoles([filtroRol]);
        }
        
        setData(auditorias);
      } catch (error) {
        console.error("Error cargando auditoría:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [filtroRol]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Cargando registros de auditoría...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Registro de Auditoría</CardTitle>
            <div className="flex items-center gap-2">
              <Label htmlFor="filtro-rol">Filtrar por rol:</Label>
              <Select value={filtroRol} onValueChange={setFiltroRol}>
                <SelectTrigger id="filtro-rol" className="w-[200px]">
                  <SelectValue placeholder="Seleccionar rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODOS">Todos los roles</SelectItem>
                  <SelectItem value="MECANICO">Mecánico</SelectItem>
                  <SelectItem value="GESTOR">Gestor</SelectItem>
                  <SelectItem value="VENTAS">Vendedor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {data.length > 0 ? (
            <DataTable columns={columns} data={data} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No hay registros de auditoría disponibles.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

