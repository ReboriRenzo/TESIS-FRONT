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
import AlvearLogo from "@/components/AlvearLogo";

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
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="w-full space-y-6">
        {/* Header con Logo */}
        <div className="flex flex-col gap-6 pb-6 border-b dark:border-gray-700 border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center">
              <AlvearLogo className="scale-125" />
            </div>
            <div>
              <h1 className="text-3xl font-bold dark:text-white text-gray-900">Citas de Alvear</h1>
              <p className="text-sm dark:text-gray-400 text-gray-600 mt-1">
                {canCreateCita 
                  ? "Crea y gestiona las citas programadas"
                  : "Visualiza las citas programadas"
                }
              </p>
            </div>
          </div>
          {/* Contador de citas */}
          {data.length > 0 && (
            <div className="text-center">
              <div className="text-2xl font-bold dark:text-white text-gray-900">{data.length}</div>
              <div className="text-xs dark:text-gray-400 text-gray-600">Total Citas</div>
            </div>
          )}
        </div>
      </div>

      {/* Formulario de creación */}
      {canCreateCita && (
        <div className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200 rounded-lg shadow-sm border">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1" className="border-0">
              <AccordionTrigger className="px-6 py-4 hover:no-underline dark:hover:bg-gray-700/50 hover:bg-gray-50 rounded-t-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg dark:bg-red-600 bg-gray-900 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">+</span>
                  </div>
                  <div className="text-left">
                    <h2 className="text-lg font-semibold dark:text-white text-gray-900">
                      Crear nueva cita
                    </h2>
                    <p className="text-xs dark:text-gray-400 text-gray-600">
                      Completa el formulario para agregar una nueva cita
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6 pt-4">
                <div className="dark:bg-gray-700/30 bg-gray-50 rounded-lg p-6 border dark:border-gray-600 border-gray-200">
                  <DynamicForm 
                    config={getCitasConfig} 
                    onSubmit={handleSubmit} 
                    columns={2}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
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
    </div>
  );
}