"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { obtenerTodosLosVehiculos } from "@/lib/funciones/vehiculos";
import { obtenerTodosLosEstados } from "@/lib/funciones/estados";
import { Vehiculo } from "@/lib/interfaces/vehiculos";
import { supabase } from "@/lib/supabaseClient";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useRoleValidation } from "@/hooks/useRoleValidation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function InformesPage() {
  const { userRole, loading: roleLoading } = useRoleValidation({ authorizedRoles: ["ADMIN"] });
  const isAdmin = userRole === "ADMIN";
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [estados, setEstados] = useState<any[]>([]);
  const [ventas, setVentas] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [vehiculosData, estadosData, ventasData] = await Promise.all([
          obtenerTodosLosVehiculos(),
          obtenerTodosLosEstados(),
          // Obtener todas las ventas para tener las fechas reales
          supabase.from("Ventas").select("ID_Automotores, Fecha").then(({ data, error }) => {
            if (error) {
              console.error("Error obteniendo ventas:", error);
              return [];
            }
            return data || [];
          })
        ]);
        setVehiculos(vehiculosData);
        setEstados(estadosData);
        setVentas(ventasData);
      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    
    // Actualizar datos cada 15 minutos para mantener los gráficos actualizados
    const interval = setInterval(fetchData, 15 * 60 * 1000); // 15 minutos = 900000 ms
    return () => clearInterval(interval);
  }, []);

  // Gráfico 1: Cantidad de autos por estado (excluyendo vendidos - estado 5)
  const datosPorEstado = () => {
    const estadoCounts: Record<number, number> = {};
    
    vehiculos.forEach(vehiculo => {
      // Excluir vehículos vendidos (estado 5)
      if (vehiculo.ID_Estado !== 5) {
        estadoCounts[vehiculo.ID_Estado] = (estadoCounts[vehiculo.ID_Estado] || 0) + 1;
      }
    });

    return estados
      .filter(estado => estadoCounts[Number(estado.ID)] !== undefined)
      .map(estado => ({
        estado: estado.Nombre,
        cantidad: estadoCounts[Number(estado.ID)] || 0
      }))
      .sort((a, b) => b.cantidad - a.cantidad);
  };

  // Gráfico 2: Autos vendidos por mes
  const datosVendidosPorMes = () => {
    // Crear un mapa de ID_Automotores -> Fecha de venta
    const ventasMap = new Map<number, Date>();
    ventas.forEach(venta => {
      if (venta.Fecha) {
        ventasMap.set(venta.ID_Automotores, new Date(venta.Fecha));
      }
    });

    // Agrupar por mes usando la fecha real de venta
    const meses: Record<string, number> = {};
    
    vehiculos
      .filter(v => v.ID_Estado === 5) // Solo vendidos
      .forEach(vehiculo => {
        // Usar fecha de venta si existe, sino usar Fecha_De_Ingreso como fallback
        const fechaVenta = ventasMap.get(vehiculo.ID) || new Date(vehiculo.Fecha_De_Ingreso);
        const mesAno = format(fechaVenta, "MMM yyyy", { locale: es });
        meses[mesAno] = (meses[mesAno] || 0) + 1;
      });

    // Ordenar por fecha - parsear el mes correctamente
    return Object.entries(meses)
      .map(([mes, cantidad]) => {
        // Parsear el mes (ej: "ene 2025") a una fecha para ordenar
        const partes = mes.split(' ');
        const mesesMap: Record<string, number> = {
          'ene': 0, 'feb': 1, 'mar': 2, 'abr': 3, 'may': 4, 'jun': 5,
          'jul': 6, 'ago': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dic': 11
        };
        const mesNum = mesesMap[partes[0].toLowerCase()] ?? 0;
        const año = parseInt(partes[1]) || new Date().getFullYear();
        return {
          mes,
          cantidad,
          fechaOrden: new Date(año, mesNum, 1)
        };
      })
      .sort((a, b) => a.fechaOrden.getTime() - b.fechaOrden.getTime())
      .map(({ fechaOrden, ...rest }) => rest); // Remover fechaOrden del resultado final
  };

  // Gráfico 3: Cantidad de autos por marca
  const datosPorMarca = () => {
    const marcaCounts: Record<string, number> = {};
    
    vehiculos.forEach(vehiculo => {
      const marcaNombre = vehiculo.Aut_Modelo?.Aut_Marca?.Nombre || "Sin marca";
      marcaCounts[marcaNombre] = (marcaCounts[marcaNombre] || 0) + 1;
    });

    return Object.entries(marcaCounts)
      .map(([marca, cantidad]) => ({ marca, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);
  };

  // Verificar acceso
  if (roleLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse dark:text-gray-300 text-gray-700">Cargando...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Acceso Restringido</AlertTitle>
          <AlertDescription>
            Solo los administradores pueden acceder a esta sección.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse dark:text-gray-300 text-gray-700">Cargando informes...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold dark:text-white text-gray-900">Informes</h1>
        <p className="dark:text-gray-300 text-gray-600 mt-2">
          Visualización de datos y estadísticas del sistema
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        {/* Gráfico 1: Autos por Estado */}
        <Card className="lg:col-span-2 dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
          <CardHeader>
            <CardTitle className="dark:text-white text-gray-900">Vehículos por Estado</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={datosPorEstado()}>
                <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-600 stroke-gray-300" opacity={0.3} />
                <XAxis 
                  dataKey="estado" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  className="dark:text-gray-300 text-gray-700"
                  stroke="currentColor"
                  tick={{ fontSize: 12, fill: "currentColor" }}
                />
                <YAxis 
                  className="dark:text-gray-300 text-gray-700"
                  stroke="currentColor"
                  tick={{ fontSize: 12, fill: "currentColor" }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    padding: "8px",
                    color: "hsl(var(--popover-foreground))"
                  }}
                  cursor={{ fill: "rgba(0, 0, 0, 0.05)" }}
                  labelStyle={{ color: "hsl(var(--popover-foreground))" }}
                />
                <Legend 
                  wrapperStyle={{ color: "hsl(var(--popover-foreground))" }}
                />
                <Bar 
                  dataKey="cantidad" 
                  name="Cantidad"
                  radius={[8, 8, 0, 0]}
                >
                  {datosPorEstado().map((entry, index) => {
                    const colors = [
                      "#4a90e2", // Azul medio
                      "#e74c3c", // Rojo medio
                      "#f39c12", // Amarillo/Naranja medio
                      "#27ae60", // Verde medio
                      "#9b59b6", // Púrpura medio
                      "#3498db", // Azul cielo medio
                      "#e67e22", // Naranja medio
                      "#16a085", // Verde agua medio
                    ];
                    return (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico 2: Autos Vendidos por Mes - Gráfico Lineal Interactivo */}
        <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
          <CardHeader>
            <CardTitle className="dark:text-white text-gray-900">Vehículos Vendidos por Mes</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart 
                data={datosVendidosPorMes()}
                margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-600 stroke-gray-300" />
                <XAxis 
                  dataKey="mes" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  className="dark:text-gray-300 text-gray-700"
                  stroke="currentColor"
                  tick={{ fontSize: 12, fill: "currentColor" }}
                />
                <YAxis 
                  className="dark:text-gray-300 text-gray-700"
                  stroke="currentColor"
                  tick={{ fontSize: 12, fill: "currentColor" }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    padding: "8px",
                    color: "hsl(var(--popover-foreground))"
                  }}
                  cursor={{ stroke: "#3498db", strokeWidth: 2 }}
                  labelStyle={{ color: "hsl(var(--popover-foreground))" }}
                />
                <Legend 
                  wrapperStyle={{ color: "hsl(var(--popover-foreground))" }}
                />
                <Line 
                  type="monotone" 
                  dataKey="cantidad" 
                  stroke="#3498db" 
                  name="Vendidos"
                  strokeWidth={3}
                  dot={{ fill: "#3498db", r: 6, strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 9, fill: "#2980b9", stroke: "#fff", strokeWidth: 2 }}
                  animationDuration={300}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico 3: Autos por Marca - Gráfico de Torta Interactivo */}
        <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
          <CardHeader>
            <CardTitle className="dark:text-white text-gray-900">Vehículos por Marca</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={datosPorMarca()}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ marca, percent }) => {
                    if (percent > 0.05) {
                      return `${(percent * 100).toFixed(0)}%`;
                    }
                    return '';
                  }}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="cantidad"
                  nameKey="marca"
                  animationDuration={300}
                  innerRadius={40}
                >
                  {datosPorMarca().map((entry, index) => {
                    const colors = [
                      "#4a90e2", // Azul medio
                      "#e74c3c", // Rojo medio
                      "#f39c12", // Amarillo/Naranja medio
                      "#27ae60", // Verde medio
                      "#9b59b6", // Púrpura medio
                      "#3498db", // Azul cielo medio
                      "#e67e22", // Naranja medio
                      "#16a085", // Verde agua medio
                      "#c0392b", // Rojo oscuro medio
                      "#8e44ad", // Púrpura oscuro medio
                    ];
                    return (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={colors[index % colors.length]}
                        stroke="hsl(var(--background))"
                        strokeWidth={2}
                      />
                    );
                  })}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    padding: "8px",
                    color: "hsl(var(--popover-foreground))"
                  }}
                  labelStyle={{ color: "hsl(var(--popover-foreground))" }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  wrapperStyle={{ color: "hsl(var(--popover-foreground))" }}
                  formatter={(value, entry: any) => `${value}: ${entry.payload.cantidad}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

