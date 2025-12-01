"use client"
import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import {  Search } from "lucide-react";
import DynamicForm from "@/components/DynamicForm";
import { citasConfig, obtenerOpcionesVehiculosEnVenta, obtenerOpcionesClientes } from "@/lib/forms/citas.form";
import { insertarCita, obtenerTodasLasCitas, getDatesByFilters } from "@/lib/funciones/citas";
import { columns as datesColumns } from "@/components/columns/dates.columns";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/DateTimePicker";
import { useAuth } from "@/context/AuthProvider";

export default function DatesPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Estados para los filtros
  const [fechaDesde, setFechaDesde] = useState<Date | undefined>(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return hoy;
  });
  
  const [fechaHasta, setFechaHasta] = useState<Date | undefined>(() => {
    const unaSemana = new Date();
    unaSemana.setDate(unaSemana.getDate() + 7);
    unaSemana.setHours(23, 59, 59, 999);
    return unaSemana;
  });
  
  const [estadosSeleccionados, setEstadosSeleccionados] = useState<number[]>([1]); // Estado 1 = Pendiente por defecto

  // Verificar permisos basados en el rol del usuario
  const canCreateCita = user?.role && ["ADMIN", "VENTAS", "GESTOR"].includes(user.role);
  const canManageCitas = user?.role && ["ADMIN", "GESTOR"].includes(user.role);

  const refreshData = async () => {
    try {
      setIsLoading(true);
      const citas = await getDatesByFilters({
        fechaInicio: fechaDesde,
        fechaFin: fechaHasta,
        estados: estadosSeleccionados
      });
      setData(citas);
    } catch (error) {
      console.error("Error obteniendo citas:", error);
      toast.error("Error al cargar las citas");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleBuscar = async () => {
    await refreshData();
  };

  const handleEstadoChange = (estado: string) => {
    const estadoNum = parseInt(estado);
    if (estadosSeleccionados.includes(estadoNum)) {
      setEstadosSeleccionados(estadosSeleccionados.filter(e => e !== estadoNum));
    } else {
      setEstadosSeleccionados([...estadosSeleccionados, estadoNum]);
    }
  };

  const handleSubmit = async (formData: any) => {
    try {
      await insertarCita(formData);
      toast.success("Cita creada exitosamente");
      await refreshData();
    } catch (error) {
      console.error("Error creando cita:", error);
      toast.error("Error al crear la cita");
    }
  };

  // Función para obtener la configuración del formulario con opciones dinámicas
  const getCitasConfig = async () => {
    const config = { ...citasConfig };
    const vehiculosOptions = await obtenerOpcionesVehiculosEnVenta();
    const clientesOptions = await obtenerOpcionesClientes();
    
    // Actualizar las opciones del campo de vehículo
    const vehiculoField = config.fields.find(field => field.name === "ID_Automotores");
    if (vehiculoField) {
      vehiculoField.options = vehiculosOptions;
    }
    
    // Actualizar las opciones del campo de cliente
    const clienteField = config.fields.find(field => field.name === "ID_Cliente");
    if (clienteField) {
      clienteField.options = clientesOptions;
    }
    
    return config;
  };

  return (
    <div className="container mx-auto p-20 max-w-7xl w-full space-y-5">
      {canCreateCita && (
        <Accordion type="single" collapsible>
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-md font-bold dark:bg-gray-800 bg-gray-100 dark:text-white text-gray-900 p-3 mb-5 dark:border-gray-700 border-gray-300 dark:hover:bg-gray-700 hover:bg-gray-200">
              Crear Nueva Cita
            </AccordionTrigger>
            <AccordionContent>
              <DynamicForm 
                config={getCitasConfig} 
                onSubmit={handleSubmit} 
                columns={2}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
      
      <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader>
            <CardTitle className="dark:text-white text-gray-900">Filtros de Búsqueda</CardTitle>
        </CardHeader>
        <CardContent className="dark:text-gray-100 text-gray-900">
            <div className="space-y-4">
                {/* Fila 1: Fechas */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex flex-col gap-2 flex-1">
                        <Label>Fecha Desde</Label>
                        <DatePicker
                            label=""
                            value={fechaDesde}
                            onChange={(date: Date | undefined) => {
                                if (date) {
                                    setFechaDesde(date);
                                }
                            }}
                        />
                    </div>

                    <div className="flex flex-col gap-2 flex-1">
                        <Label>Fecha Hasta</Label>
                        <DatePicker
                            label=""
                            value={fechaHasta}
                            onChange={(date: Date | undefined) => {
                                if (date) {
                                    // Asegurar que la fecha hasta tenga las horas al final del día
                                    const fechaConHora = new Date(date);
                                    fechaConHora.setHours(23, 59, 59, 999);
                                    setFechaHasta(fechaConHora);
                                } else {
                                    setFechaHasta(undefined);
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Fila 2: Estados y Botón Buscar */}
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div className="flex flex-col gap-2 flex-1">
                        <Label>Estados</Label>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant={estadosSeleccionados.includes(1) ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleEstadoChange("1")}
                                className={estadosSeleccionados.includes(1) ? "dark:bg-red-600 bg-gray-900 text-white dark:hover:bg-red-700 hover:bg-gray-800" : ""}
                            >
                                Programada
                            </Button>
                            <Button
                                variant={estadosSeleccionados.includes(2) ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleEstadoChange("2")}
                                className={estadosSeleccionados.includes(2) ? "dark:bg-red-600 bg-gray-900 text-white dark:hover:bg-red-700 hover:bg-gray-800" : ""}
                            >
                                Cancelada
                            </Button>
                            <Button
                                variant={estadosSeleccionados.includes(3) ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleEstadoChange("3")}
                                className={estadosSeleccionados.includes(3) ? "dark:bg-red-600 bg-gray-900 text-white dark:hover:bg-red-700 hover:bg-gray-800" : ""}
                            >
                                Realizada
                            </Button>
                            <Button
                                variant={estadosSeleccionados.includes(4) ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleEstadoChange("4")}
                                className={estadosSeleccionados.includes(4) ? "dark:bg-red-600 bg-gray-900 text-white dark:hover:bg-red-700 hover:bg-gray-800" : ""}
                            >
                                Reservada
                            </Button>
                        </div>
                    </div>
                    
                    <div className="flex-shrink-0">
                        <Button 
                            onClick={handleBuscar} 
                            disabled={isLoading}
                            className="dark:bg-red-600 bg-gray-900 text-white dark:hover:bg-red-700 hover:bg-gray-800"
                        >
                            <Search className="h-4 w-4 mr-2" />
                            Buscar
                        </Button>
                    </div>
                </div>
            </div>
        </CardContent>
    </Card>
      <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader>
          <CardTitle className="dark:text-white text-gray-900">Citas Programadas</CardTitle>
        </CardHeader>
        <CardContent>
          {data.length > 0 ? (
            <DataTable 
              columns={datesColumns(refreshData, canManageCitas)} 
              data={data} 
              searchKey="Clientes"
            />
          ) : (
            <p className="text-center dark:text-gray-400 text-gray-600 py-4">
              {isLoading ? "Cargando citas..." : "No hay citas programadas"}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}