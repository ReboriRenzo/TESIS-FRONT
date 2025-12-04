"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { obtenerTodosLosVehiculos } from "@/lib/funciones/vehiculos";
import { obtenerTodosLosEstados } from "@/lib/funciones/estados";
import { Vehiculo } from "@/lib/interfaces/vehiculos";
import { supabase } from "@/lib/supabaseClient";
import { obtenerTodasLasCitas } from "@/lib/funciones/citas";
import { Citas } from "@/lib/interfaces/Citas";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useRoleValidation } from "@/hooks/useRoleValidation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, BarChart3 } from "lucide-react";
import AlvearLogo from "@/components/AlvearLogo";
import { DatePicker } from "@/components/DateTimePicker";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function InformesPage() {
  const { userRole, loading: roleLoading } = useRoleValidation({ authorizedRoles: ["ADMIN"] });
  const isAdmin = userRole === "ADMIN";
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [estados, setEstados] = useState<any[]>([]);
  const [ventas, setVentas] = useState<any[]>([]);
  const [citas, setCitas] = useState<Citas[]>([]);
  const [ventasCompletas, setVentasCompletas] = useState<any[]>([]);
  
  // Estados para filtros de fecha del gráfico de citas
  const [fechaDesdeCitas, setFechaDesdeCitas] = useState<Date | undefined>(() => {
    const hoy = new Date();
    hoy.setMonth(hoy.getMonth() - 1); // Último mes por defecto
    hoy.setHours(0, 0, 0, 0);
    return hoy;
  });
  
  const [fechaHastaCitas, setFechaHastaCitas] = useState<Date | undefined>(() => {
    const hoy = new Date();
    hoy.setHours(23, 59, 59, 999);
    return hoy;
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [vehiculosData, estadosData, ventasData, citasData, ventasCompletasData] = await Promise.all([
          obtenerTodosLosVehiculos(),
          obtenerTodosLosEstados(),
          // Obtener todas las ventas para tener las fechas reales
          supabase.from("Ventas").select("ID_Automotores, Fecha").order("Fecha", { ascending: false }).then(({ data, error }) => {
            if (error) {
              console.error("Error obteniendo ventas:", error);
              return [];
            }
            return data || [];
          }),
          obtenerTodasLasCitas(),
          // Obtener ventas completas con ID_Cita para relacionar con citas
          supabase.from("Ventas").select("ID_Cita").then(({ data, error }) => {
            if (error) {
              console.error("Error obteniendo ventas completas:", error);
              return [];
            }
            return data || [];
          })
        ]);
        setVehiculos(vehiculosData);
        setEstados(estadosData);
        setVentas(ventasData);
        setCitas(citasData);
        setVentasCompletas(ventasCompletasData);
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

  // Función para obtener el color hexadecimal según el estado
  const getEstadoColor = (nombreEstado: string): string => {
    const estadoColorMap: Record<string, string> = {
      "Apartado Legal": "#d97706",      // amber-600
      "Apartado Tecnico": "#0891b2",     // cyan-600
      "Venta": "#65a30d",                // lime-600
      "En venta": "#65a30d",             // lime-600 (alternativo)
      "Reservado": "#4f46e5",            // indigo-600
      "Vendido": "#e11d48",              // rose-600
      "Iniciado": "#6b7280",             // gray-500 (muted-foreground)
    };
    
    return estadoColorMap[nombreEstado] || "#6b7280"; // Default gris
  };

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
        cantidad: estadoCounts[Number(estado.ID)] || 0,
        color: getEstadoColor(estado.Nombre) // Agregar el color al objeto
      }))
      .sort((a, b) => b.cantidad - a.cantidad);
  };

  // Gráfico 2: Autos vendidos por mes
  const datosVendidosPorMes = () => {
    // Crear un mapa de ID_Automotores -> Fecha de venta
    const ventasMap = new Map<number, Date>();
    ventas.forEach(venta => {
      if (venta.Fecha) {
        // Parsear la fecha - JavaScript automáticamente convierte UTC a hora local
        const fechaVenta = new Date(venta.Fecha);
        // Verificar que la fecha es válida
        if (!isNaN(fechaVenta.getTime())) {
          // Usar los métodos locales para obtener el año, mes y día según la zona horaria del usuario
          // Esto asegura que si la venta fue en diciembre local, se muestre como diciembre
          const año = fechaVenta.getFullYear();
          const mes = fechaVenta.getMonth();
          const dia = fechaVenta.getDate();
          // Crear una nueva fecha local con estos componentes
          const fechaLocal = new Date(año, mes, dia);
          ventasMap.set(venta.ID_Automotores, fechaLocal);
        }
      }
    });

    // Agrupar por mes usando SOLO la fecha real de venta de la tabla Ventas
    const meses: Record<string, number> = {};
    
    vehiculos
      .filter(v => v.ID_Estado === 5) // Solo vendidos
      .forEach(vehiculo => {
        // SOLO usar fecha de venta de la tabla Ventas, no usar fallback
        const fechaVenta = ventasMap.get(vehiculo.ID);
        if (fechaVenta) {
          // Usar directamente la fecha local que ya creamos
          const mesAno = format(fechaVenta, "MMM yyyy", { locale: es });
          meses[mesAno] = (meses[mesAno] || 0) + 1;
        }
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

  // Función para convertir hex a RGB
  const hexToRgb = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [
          parseInt(result[1], 16),
          parseInt(result[2], 16),
          parseInt(result[3], 16)
        ]
      : [0, 0, 0];
  };

  // Función para convertir HSL a RGB
  const hslToRgb = (hsl: string): [number, number, number] => {
    const match = hsl.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (!match) return [0, 0, 0];
    
    const h = parseInt(match[1]) / 360;
    const s = parseInt(match[2]) / 100;
    const l = parseInt(match[3]) / 100;
    
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  };

  // Función para convertir cualquier color a RGB
  const colorToRgb = (color: string): [number, number, number] => {
    if (color.startsWith('#')) {
      return hexToRgb(color);
    } else if (color.startsWith('hsl')) {
      return hslToRgb(color);
    }
    return [0, 0, 0];
  };

  // Función para calcular la distancia entre dos colores
  const colorDistance = (color1: string, color2: string): number => {
    const rgb1 = colorToRgb(color1);
    const rgb2 = colorToRgb(color2);
    const [r1, g1, b1] = rgb1;
    const [r2, g2, b2] = rgb2;
    return Math.sqrt(
      Math.pow(r2 - r1, 2) + Math.pow(g2 - g1, 2) + Math.pow(b2 - b1, 2)
    );
  };

  // Función para reordenar colores para evitar colores similares adyacentes
  const optimizeColorOrder = (colors: string[]): string[] => {
    if (colors.length <= 2) return colors;
    
    const optimized: string[] = [colors[0]];
    const used = new Set([0]);
    
    let currentColor = colors[0];
    
    while (optimized.length < colors.length) {
      let maxDistance = -1;
      let bestIndex = -1;
      
      for (let i = 0; i < colors.length; i++) {
        if (used.has(i)) continue;
        
        const distance = colorDistance(currentColor, colors[i]);
        if (distance > maxDistance) {
          maxDistance = distance;
          bestIndex = i;
        }
      }
      
      if (bestIndex !== -1) {
        optimized.push(colors[bestIndex]);
        used.add(bestIndex);
        currentColor = colors[bestIndex];
      } else {
        // Si no encontramos uno, tomar el siguiente disponible
        for (let i = 0; i < colors.length; i++) {
          if (!used.has(i)) {
            optimized.push(colors[i]);
            used.add(i);
            currentColor = colors[i];
            break;
          }
        }
      }
    }
    
    return optimized;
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

  // Gráfico 4: Motivos de finalización de citas
  const datosMotivosFinalizacion = () => {
    // Filtrar solo citas finalizadas (Estado = 3)
    const citasFinalizadas = citas.filter(cita => cita.Estado === 3);
    
    // Inicializar contadores solo para los tres motivos válidos
    const motivoCounts: Record<string, number> = {
      "Precio elevado del vehículo": 0,
      "No le gustó el vehículo": 0,
      "Cliente indeciso": 0
    };

    // Procesar cada cita finalizada
    citasFinalizadas.forEach(cita => {
      if (cita.Descripcion) {
        // Buscar el patrón "Finalizada - Motivo: [motivo]"
        const match = cita.Descripcion.match(/Finalizada - Motivo:\s*(.+)/);
        if (match && match[1]) {
          const motivo = match[1].trim();
          // Solo contar si el motivo es uno de los tres válidos
          if (motivoCounts.hasOwnProperty(motivo)) {
            motivoCounts[motivo]++;
          }
          // Si no coincide con ninguno conocido, simplemente lo ignoramos
        }
        // Si no tiene el formato esperado, también lo ignoramos
      }
      // Si no tiene descripción, también lo ignoramos
    });

    // Convertir a array y filtrar solo los que tienen cantidad > 0
    return Object.entries(motivoCounts)
      .filter(([_, cantidad]) => cantidad > 0)
      .map(([motivo, cantidad]) => ({ motivo, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);
  };

  // Gráfico 5: Estado de finalización de citas por rango de tiempo
  const datosEstadoCitas = () => {
    // Crear un Set con los IDs de citas que tienen ventas asociadas
    const citasVendidasIds = new Set<number>();
    ventasCompletas.forEach(venta => {
      if (venta.ID_Cita) {
        citasVendidasIds.add(Number(venta.ID_Cita));
      }
    });

    // Filtrar citas por rango de fechas
    let citasFiltradas = citas;
    
    if (fechaDesdeCitas || fechaHastaCitas) {
      citasFiltradas = citas.filter(cita => {
        if (!cita.Fecha_Cita) return false;
        const fechaCita = new Date(cita.Fecha_Cita);
        
        if (fechaDesdeCitas) {
          const fechaDesde = new Date(fechaDesdeCitas);
          fechaDesde.setHours(0, 0, 0, 0);
          if (fechaCita < fechaDesde) return false;
        }
        
        if (fechaHastaCitas) {
          const fechaHasta = new Date(fechaHastaCitas);
          fechaHasta.setHours(23, 59, 59, 999);
          if (fechaCita > fechaHasta) return false;
        }
        
        return true;
      });
    }

    // Inicializar contadores
    const estadoCounts: Record<string, number> = {
      "Reservadas": 0,
      "Canceladas": 0,
      "Finalizadas": 0,
      "Vendidas": 0
    };

    // Procesar cada cita
    citasFiltradas.forEach(cita => {
      // Verificar si la cita tiene una venta asociada (vendida)
      if (citasVendidasIds.has(cita.ID)) {
        estadoCounts["Vendidas"]++;
      } else {
        // Si no tiene venta, clasificar por estado
        switch (cita.Estado) {
          case 4: // Reservada
            estadoCounts["Reservadas"]++;
            break;
          case 2: // Cancelada
            estadoCounts["Canceladas"]++;
            break;
          case 3: // Realizada (Finalizada)
            estadoCounts["Finalizadas"]++;
            break;
          default:
            // Estados 1 (Programada) y otros no se cuentan en este gráfico
            break;
        }
      }
    });

    // Convertir a array
    return Object.entries(estadoCounts)
      .map(([estado, cantidad]) => ({ estado, cantidad }))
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
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="w-full space-y-6">
        {/* Encabezado con Logo y Título */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b dark:border-gray-700 border-gray-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center">
            <AlvearLogo className="scale-125" />
          </div>
          <div>
            <h1 className="text-3xl font-bold dark:text-white text-gray-900 flex items-center gap-2">
              <BarChart3 className="h-8 w-8" />
              Informes
            </h1>
            <p className="dark:text-gray-300 text-gray-600 mt-2">
              Visualización de datos y estadísticas del sistema
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm dark:text-gray-400 text-gray-500">
          <span className="font-medium">Total de vehículos:</span>
          <span className="text-lg font-bold dark:text-white text-gray-900">{vehiculos.length}</span>
        </div>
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
                    return (
                      <Cell key={`cell-${index}`} fill={entry.color || "#6b7280"} />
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
                  {(() => {
                    const data = datosPorMarca();
                    const numMarcas = data.length;
                    
                    // Generar colores únicos y bien diferenciados usando HSL
                    // Distribuimos los colores uniformemente en el círculo cromático
                    const generateUniqueColors = (count: number): string[] => {
                      const colors: string[] = [];
                      const hueStep = 360 / count;
                      
                      // Variar saturación y luminosidad para más variedad
                      const saturations = [70, 80, 90];
                      const lightnesses = [50, 55, 60];
                      
                      for (let i = 0; i < count; i++) {
                        const hue = (i * hueStep) % 360;
                        const saturation = saturations[i % saturations.length];
                        const lightness = lightnesses[Math.floor(i / 3) % lightnesses.length];
                        const hslColor = `hsl(${Math.round(hue)}, ${saturation}%, ${lightness}%)`;
                        colors.push(hslColor);
                      }
                      
                      return colors;
                    };
                    
                    // Generar colores únicos
                    const uniqueColors = generateUniqueColors(numMarcas);
                    
                    // Optimizar el orden de los colores para evitar similares adyacentes
                    const optimizedColors = optimizeColorOrder(uniqueColors);
                    
                    return data.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={optimizedColors[index]}
                        stroke="hsl(var(--background))"
                        strokeWidth={2}
                      />
                    ));
                  })()}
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

        {/* Gráfico 4: Motivos de finalización de citas */}
        <Card className="lg:col-span-2 dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
          <CardHeader>
            <CardTitle className="dark:text-white text-gray-900">Motivos de Finalización de Citas</CardTitle>
          </CardHeader>
          <CardContent>
            {datosMotivosFinalizacion().length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={datosMotivosFinalizacion()}>
                  <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-600 stroke-gray-300" opacity={0.3} />
                  <XAxis 
                    dataKey="motivo" 
                    angle={-45}
                    textAnchor="end"
                    height={120}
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
                    name="Cantidad de citas"
                    radius={[8, 8, 0, 0]}
                  >
                    {datosMotivosFinalizacion().map((entry, index) => {
                      // Asignar colores distintivos a cada motivo
                      const getMotivoColor = (motivo: string): string => {
                        const colorMap: Record<string, string> = {
                          "Precio elevado del vehículo": "#e11d48",      // rojo
                          "No le gustó el vehículo": "#f59e0b",          // amarillo/ámbar
                          "Cliente indeciso": "#3b82f6"                  // azul
                        };
                        return colorMap[motivo] || "#6b7280"; // gris por defecto
                      };
                      
                      return (
                        <Cell key={`cell-${index}`} fill={getMotivoColor(entry.motivo)} />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[400px] dark:text-gray-400 text-gray-600">
                <p>No hay citas finalizadas con motivos registrados</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gráfico 5: Estado de finalización de citas por rango de tiempo */}
        <Card className="lg:col-span-2 dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
          <CardHeader>
            <CardTitle className="dark:text-white text-gray-900">Estado de Finalización de Citas</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Filtros de fecha */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="flex flex-col gap-2">
                <Label className="dark:text-gray-200 text-gray-700">Fecha Desde</Label>
                <DatePicker
                  label=""
                  value={fechaDesdeCitas}
                  onChange={(date: Date | undefined) => {
                    if (date) {
                      const fecha = new Date(date);
                      fecha.setHours(0, 0, 0, 0);
                      setFechaDesdeCitas(fecha);
                    } else {
                      setFechaDesdeCitas(undefined);
                    }
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="dark:text-gray-200 text-gray-700">Fecha Hasta</Label>
                <DatePicker
                  label=""
                  value={fechaHastaCitas}
                  onChange={(date: Date | undefined) => {
                    if (date) {
                      const fecha = new Date(date);
                      fecha.setHours(23, 59, 59, 999);
                      setFechaHastaCitas(fecha);
                    } else {
                      setFechaHastaCitas(undefined);
                    }
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    const hoy = new Date();
                    const haceUnMes = new Date();
                    haceUnMes.setMonth(haceUnMes.getMonth() - 1);
                    haceUnMes.setHours(0, 0, 0, 0);
                    hoy.setHours(23, 59, 59, 999);
                    setFechaDesdeCitas(haceUnMes);
                    setFechaHastaCitas(hoy);
                  }}
                  className="w-full"
                >
                  Último mes
                </Button>
              </div>
            </div>

            {datosEstadoCitas().length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={datosEstadoCitas()}>
                  <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-600 stroke-gray-300" opacity={0.3} />
                  <XAxis 
                    dataKey="estado" 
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
                    name="Cantidad de citas"
                    radius={[8, 8, 0, 0]}
                  >
                    {datosEstadoCitas().map((entry, index) => {
                      // Asignar colores distintivos a cada estado
                      const getEstadoColor = (estado: string): string => {
                        const colorMap: Record<string, string> = {
                          "Reservadas": "#4f46e5",      // indigo
                          "Canceladas": "#e11d48",       // rojo
                          "Finalizadas": "#65a30d",       // verde
                          "Vendidas": "#f59e0b"          // amarillo/ámbar
                        };
                        return colorMap[estado] || "#6b7280"; // gris por defecto
                      };
                      
                      return (
                        <Cell key={`cell-${index}`} fill={getEstadoColor(entry.estado)} />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[400px] dark:text-gray-400 text-gray-600">
                <p>No hay citas en el rango de fechas seleccionado</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
}

