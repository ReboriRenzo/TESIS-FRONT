"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { obtenerTodasLasAuditorias, obtenerAuditoriasConFiltros } from "@/lib/funciones/auditoria";
import { Auditoria } from "@/lib/interfaces/auditoria";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Search, X, AlertCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthProvider";
import { obtenerUsuarioPorId } from "@/lib/funciones/users";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const columns: ColumnDef<Auditoria>[] = [
  {
    accessorKey: "ID",
    header: "ID",
    cell: ({ row }) => {
      return <span className="font-mono text-sm">{row.original.ID}</span>;
    },
  },
  {
    accessorKey: "Fecha_Hora",
    header: "Fecha y Hora",
    cell: ({ row }) => {
      // Si Fecha_Hora es solo TIME (HH:mm:ss), mostrar solo la hora
      // Si es TIMESTAMP, mostrar fecha y hora
      const fechaHora = row.original.Fecha_Hora;
      
      // Verificar si es solo hora (formato HH:mm:ss)
      if (typeof fechaHora === 'string' && /^\d{2}:\d{2}:\d{2}/.test(fechaHora)) {
        const hoy = new Date();
        return (
          <div className="flex flex-col">
            <span className="font-medium">
              {format(hoy, "dd/MM/yyyy", { locale: es })}
            </span>
            <span className="text-sm text-muted-foreground">
              {fechaHora}
            </span>
          </div>
        );
      }
      
      // Si es TIMESTAMP, formatear normalmente
      try {
        const fecha = new Date(fechaHora);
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
      } catch {
        return <span className="text-muted-foreground">{fechaHora}</span>;
      }
    },
  },
  {
    accessorKey: "Usuario",
    header: "Usuario",
    cell: ({ row }) => {
      const usuario = row.original.Usuario || row.original.users;
      if (!usuario && !row.original.ID_Usuario) {
        return <span className="text-muted-foreground">-</span>;
      }
      if (!usuario) {
        return (
          <div className="flex flex-col">
            <span className="text-muted-foreground">ID: {row.original.ID_Usuario}</span>
            <span className="text-xs text-muted-foreground">Usuario no encontrado</span>
          </div>
        );
      }
      const rolLabels: Record<string, string> = {
        ADMIN: "Administrador",
        VENTAS: "Vendedor/Comprador",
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

      const rolClassName: Record<string, string> = {
        ADMIN: "bg-red-200 text-red-800 hover:bg-red-300 border-red-300", // Rojo suave
        VENTAS: "bg-blue-200 text-blue-800 hover:bg-blue-300 border-blue-300", // Azul suave
        MECANICO: "bg-orange-200 text-orange-800 hover:bg-orange-300 border-orange-300", // Naranja suave
        GESTOR: "bg-green-200 text-green-800 hover:bg-green-300 border-green-300", // Verde suave
        RRHH: "bg-purple-200 text-purple-800 hover:bg-purple-300 border-purple-300", // Púrpura suave
      };

      return (
        <div className="flex flex-col">
          <span className="font-medium">
            {usuario.name} {usuario.lastname}
          </span>
          <span className="text-sm text-muted-foreground">{usuario.email}</span>
          {usuario.role && (
            <Badge 
              variant={rolVariant[usuario.role] || "outline"} 
              className={`w-fit mt-1 ${rolClassName[usuario.role] || ""}`}
            >
              {rolLabels[usuario.role] || usuario.role}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "Ip_Terminal",
    header: "IP Terminal",
    cell: ({ row }) => {
      return (
        <span className="font-mono text-sm">
          {row.original.Ip_Terminal || "-"}
        </span>
      );
    },
  },
  {
    accessorKey: "Evento",
    header: "Evento",
    cell: ({ row }) => {
      return (
        <div className="max-w-md">
          <span className="font-medium">{row.original.Evento}</span>
        </div>
      );
    },
  },
];

export default function AuditoriaPage() {
  const { user } = useAuth();
  const [data, setData] = useState<Auditoria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Filtros
  const [filtroNombreUsuario, setFiltroNombreUsuario] = useState<string>("");
  const [filtroRol, setFiltroRol] = useState<string>("");
  const [filtroFechaInicio, setFiltroFechaInicio] = useState<string>("");
  const [filtroFechaFin, setFiltroFechaFin] = useState<string>("");
  
  // Estado de filtros aplicados
  const [filtrosAplicados, setFiltrosAplicados] = useState<{
    nombreUsuario?: string;
    rol?: string;
    fechaInicio?: string;
    fechaFin?: string;
  }>({});

  // Verificar si el usuario es ADMIN
  useEffect(() => {
    const checkAdmin = async () => {
      if (user?.id) {
        try {
          const userData = await obtenerUsuarioPorId(user.id);
          setIsAdmin(userData.role === "ADMIN");
        } catch (error) {
          console.error("Error verificando rol:", error);
        }
      }
    };
    checkAdmin();
  }, [user?.id]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        let auditorias: Auditoria[] = [];
        
        // Los filtros son opcionales - si hay filtros aplicados, usarlos, sino mostrar todos
        const tieneFiltros = Object.keys(filtrosAplicados).length > 0 && 
          Object.values(filtrosAplicados).some(v => v !== undefined && v !== "");
        
        try {
          if (tieneFiltros) {
            auditorias = await obtenerAuditoriasConFiltros(filtrosAplicados);
          } else {
            // Si no hay filtros, mostrar todos los registros
            auditorias = await obtenerTodasLasAuditorias();
          }
        } catch (error: any) {
          // Si el error es que la tabla no existe, mostrar mensaje amigable
          if (error.message?.includes("Could not find the table")) {
            setError("TABLA_NO_EXISTE");
            auditorias = [];
          } else {
            setError(error.message || "Error desconocido");
            auditorias = [];
          }
        }
        
        setData(auditorias);
      } catch (error: any) {
        console.error("Error cargando auditoría:", error);
        setError(error.message || "Error cargando datos");
        setData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [filtrosAplicados]);

  const handleAplicarFiltros = () => {
    const nuevosFiltros: typeof filtrosAplicados = {};
    
    // Los filtros son opcionales - solo agregar si tienen valor
    if (filtroNombreUsuario.trim()) {
      nuevosFiltros.nombreUsuario = filtroNombreUsuario.trim();
    }
    
    if (filtroRol && filtroRol.trim()) {
      nuevosFiltros.rol = filtroRol.trim();
    }
    
    if (filtroFechaInicio) {
      nuevosFiltros.fechaInicio = new Date(filtroFechaInicio).toISOString();
    }
    
    if (filtroFechaFin) {
      // Agregar un día completo para incluir todo el día seleccionado
      const fechaFin = new Date(filtroFechaFin);
      fechaFin.setHours(23, 59, 59, 999);
      nuevosFiltros.fechaFin = fechaFin.toISOString();
    }
    
    // Si no hay filtros, establecer objeto vacío para mostrar todos los registros
    setFiltrosAplicados(nuevosFiltros);
  };

  const handleLimpiarFiltros = () => {
    // Limpiar todos los campos de filtro
    setFiltroNombreUsuario("");
    setFiltroRol("");
    setFiltroFechaInicio("");
    setFiltroFechaFin("");
    // Limpiar los filtros aplicados para que se recarguen todos los datos
    setFiltrosAplicados({});
  };

  const tieneFiltrosAplicados = Object.keys(filtrosAplicados).length > 0;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Registro de Auditoría</CardTitle>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Filtro por Nombre de Usuario */}
            <div className="space-y-2">
              <Label htmlFor="filtro-nombre-usuario">Nombre de Usuario</Label>
              <Input
                id="filtro-nombre-usuario"
                type="text"
                placeholder="Buscar por nombre, apellido o email"
                value={filtroNombreUsuario}
                onChange={(e) => setFiltroNombreUsuario(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAplicarFiltros();
                  }
                }}
              />
            </div>

            {/* Filtro por Rol */}
            <div className="space-y-2">
              <Label htmlFor="filtro-rol">Rol</Label>
              <Select 
                key={filtroRol || "empty-rol"} // Forzar re-render cuando se limpia
                value={filtroRol || undefined} 
                onValueChange={(value) => setFiltroRol(value || "")}
              >
                <SelectTrigger id="filtro-rol">
                  <SelectValue placeholder="Todos los roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Administrador</SelectItem>
                  <SelectItem value="VENTAS">Vendedor</SelectItem>
                  <SelectItem value="MECANICO">Mecánico</SelectItem>
                  <SelectItem value="GESTOR">Gestor</SelectItem>
                  <SelectItem value="RRHH">Recursos Humanos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Filtro por Fecha Inicio */}
            <div className="space-y-2">
              <Label htmlFor="filtro-fecha-inicio">Fecha Inicio</Label>
              <Input
                id="filtro-fecha-inicio"
                type="date"
                value={filtroFechaInicio}
                onChange={(e) => setFiltroFechaInicio(e.target.value)}
              />
            </div>

            {/* Filtro por Fecha Fin */}
            <div className="space-y-2">
              <Label htmlFor="filtro-fecha-fin">Fecha Fin</Label>
              <Input
                id="filtro-fecha-fin"
                type="date"
                value={filtroFechaFin}
                onChange={(e) => setFiltroFechaFin(e.target.value)}
                min={filtroFechaInicio || undefined}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <Button onClick={handleAplicarFiltros} size="sm">
              <Search className="h-4 w-4 mr-2" />
              Aplicar Filtros
            </Button>
            {tieneFiltrosAplicados && (
              <Button onClick={handleLimpiarFiltros} variant="outline" size="sm">
                <X className="h-4 w-4 mr-2" />
                Limpiar Filtros
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {error === "TABLA_NO_EXISTE" ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Tabla de Auditoría no encontrada</AlertTitle>
              <AlertDescription className="mt-2">
                <p className="mb-2">La tabla <code className="bg-muted px-1 py-0.5 rounded">Auditorias</code> no existe en la base de datos.</p>
                <p className="mb-3">Por favor, ejecuta la siguiente migración SQL en Supabase Dashboard → SQL Editor:</p>
                <div className="bg-muted p-4 rounded-md overflow-x-auto">
                  <pre className="text-xs whitespace-pre-wrap">
{`-- ============================================
-- MIGRACIÓN: Crear tabla de auditoría
-- ============================================
-- IMPORTANTE: Copia y pega TODO este script en Supabase Dashboard → SQL Editor

-- Crear la tabla de auditoría
CREATE TABLE IF NOT EXISTS auditoria (
  ID BIGSERIAL PRIMARY KEY,
  ID_Usuario INT8,
  Fecha_Hora TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  Ip_Terminal VARCHAR(255),
  Evento TEXT NOT NULL
);

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha_hora ON auditoria(Fecha_Hora DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON auditoria(ID_Usuario);

-- Habilitar RLS
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas existentes si las hay
DROP POLICY IF EXISTS "Admin can view all audit logs" ON auditoria;
DROP POLICY IF EXISTS "Users can view their own audit logs" ON auditoria;
DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON auditoria;

-- Política: Solo ADMIN puede ver todos los registros
CREATE POLICY "Admin can view all audit logs" ON auditoria
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id::text = auth.uid()::text
            AND role = 'ADMIN'
        )
    );

-- Política: Todos los usuarios autenticados pueden insertar
CREATE POLICY "Authenticated users can insert audit logs" ON auditoria
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');`}
                  </pre>
                  <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
                    <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                      📋 Instrucciones:
                    </p>
                    <ol className="text-xs text-yellow-700 dark:text-yellow-300 list-decimal list-inside space-y-1">
                      <li>Ve a <strong>Supabase Dashboard</strong> → <strong>SQL Editor</strong></li>
                      <li>Copia TODO el script SQL de arriba</li>
                      <li>Pégalo en el editor SQL</li>
                      <li>Haz clic en <strong>RUN</strong> o presiona <strong>Ctrl+Enter</strong></li>
                      <li>Espera a que aparezca el mensaje de éxito</li>
                      <li>Recarga esta página</li>
                    </ol>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          ) : !isAdmin ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Acceso Restringido</AlertTitle>
              <AlertDescription>
                Solo los administradores pueden ver los registros de auditoría.
              </AlertDescription>
            </Alert>
          ) : isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Cargando registros de auditoría...</p>
            </div>
          ) : data.length > 0 ? (
            <DataTable columns={columns} data={data} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p className="mb-2">No hay registros de auditoría disponibles.</p>
              <p className="text-sm">Los registros aparecerán aquí cuando los usuarios realicen acciones en el sistema.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

