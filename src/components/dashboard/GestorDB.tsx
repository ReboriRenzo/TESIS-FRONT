"use client";
import { useAuth } from "@/context/AuthProvider";
import { DataTable } from "@/components/DataTable";
import { columns as carColumns } from "@/components/columns/car.columns";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
// 🟢 Usamos obtenerTodosLosVehiculos para poder filtrar por NOMBRE del estado y no adivinar el ID
import { obtenerTodosLosVehiculos } from "@/lib/funciones/vehiculos";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export default function GestorDB() {

    const { user } = useAuth();
    const router = useRouter();
    const [carsIniciados, setCarsIniciados] = useState<any[]>([]);
    const [carsLegal, setCarsLegal] = useState<any[]>([]);
    const [carsTecnico, setCarsTecnico] = useState<any[]>([]);
    const [carsVenta, setCarsVenta] = useState<any[]>([]);
    const [carsReservados, setCarsReservados] = useState<any[]>([]);

    const fetchData = async () => {
        try {
            // Traemos todos los vehículos
            const allCars = await obtenerTodosLosVehiculos();
            
            if (allCars) {
                // 1. Iniciados: ID 6
                setCarsIniciados(allCars.filter((c: any) => c.ID_Estado === 6));

                // 2. Apartado Legal: ID 1
                setCarsLegal(allCars.filter((c: any) => c.ID_Estado === 1));

                // 3. Apartado Técnico: ID 2
                setCarsTecnico(allCars.filter((c: any) => c.ID_Estado === 2));

                // 4. En Venta: ID 3
                setCarsVenta(allCars.filter((c: any) => c.ID_Estado === 3));

                // 5. Reservados: ID 4
                setCarsReservados(allCars.filter((c: any) => c.ID_Estado === 4));
            }
        } catch (error) {
            console.error("Error al cargar vehículos:", error);
        }
    }

    useEffect(() => {
        fetchData();
    }, []);

    // Función para manejar la edición de vehículos - redirige a la página de entidades
    const handleEditVehicle = (car: any) => {
        router.push(`/entidades/vehiculos`);
        // Nota: La página de entidades/vehiculos tiene su propia lógica de edición
        // que se activará cuando el usuario haga clic en editar desde esa página
    };

  return (
    <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Tarjeta Iniciados - Gris más intenso */}
            <div className="bg-gradient-to-br from-gray-400 to-gray-500 border-2 border-gray-600 rounded-lg p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="text-4xl font-bold text-white drop-shadow-md">{carsIniciados.length}</div>
                    <div className="text-sm font-semibold text-white text-center drop-shadow-sm">Vehículos Iniciados</div>
                </div>
            </div>
            
            {/* Tarjeta Apartado Legal - Naranja/Ámbar más intenso */}
            <div className="bg-gradient-to-br from-amber-500 to-amber-600 border-2 border-amber-700 rounded-lg p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="text-4xl font-bold text-white drop-shadow-md">{carsLegal.length}</div>
                    <div className="text-sm font-semibold text-white text-center drop-shadow-sm">Apartado Legal</div>
                </div>
            </div>

            {/* Tarjeta Apartado Técnico - Cian más intenso */}
            <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 border-2 border-cyan-700 rounded-lg p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="text-4xl font-bold text-white drop-shadow-md">{carsTecnico.length}</div>
                    <div className="text-sm font-semibold text-white text-center drop-shadow-sm">Apartado Técnico</div>
                </div>
            </div>

            {/* Tarjeta En Venta - Verde Lima más intenso */}
            <div className="bg-gradient-to-br from-lime-500 to-lime-600 border-2 border-lime-700 rounded-lg p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="text-4xl font-bold text-white drop-shadow-md">{carsVenta.length}</div>
                    <div className="text-sm font-semibold text-white text-center drop-shadow-sm">En Venta</div>
                </div>
            </div>

            {/* Tarjeta Reservados - Índigo más intenso */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 border-2 border-indigo-700 rounded-lg p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="text-4xl font-bold text-white drop-shadow-md">{carsReservados.length}</div>
                    <div className="text-sm font-semibold text-white text-center drop-shadow-sm">Reservados</div>
                </div>
            </div>
        </div>
        
      <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader>
          <CardTitle className="dark:text-white text-gray-900 font-bold text-lg">Vehículos Iniciados</CardTitle>
        </CardHeader>
        <CardContent className="dark:text-gray-100 text-gray-900">
          <DataTable columns={carColumns(handleEditVehicle)} data={carsIniciados} searchKey="Patente" />
        </CardContent>
      </Card>

      <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader>
          <CardTitle className="dark:text-white text-gray-900 font-bold text-lg">Vehículos en Apartado Legal</CardTitle>
        </CardHeader>
        <CardContent className="dark:text-gray-100 text-gray-900">
          <DataTable columns={carColumns(handleEditVehicle)} data={carsLegal} searchKey="Patente" />
        </CardContent>
      </Card>

      <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader>
          <CardTitle className="dark:text-white text-gray-900 font-bold text-lg">Vehículos en Apartado Técnico</CardTitle>
        </CardHeader>
        <CardContent className="dark:text-gray-100 text-gray-900">
          <DataTable columns={carColumns(handleEditVehicle)} data={carsTecnico} searchKey="Patente" />
        </CardContent>
      </Card>

      <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader>
          <CardTitle className="dark:text-white text-gray-900 font-bold text-lg">Vehículos en Venta</CardTitle>
        </CardHeader>
        <CardContent className="dark:text-gray-100 text-gray-900">
          <DataTable columns={carColumns(handleEditVehicle)} data={carsVenta} searchKey="Patente" />
        </CardContent>
      </Card>

      <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader>
          <CardTitle className="dark:text-white text-gray-900 font-bold text-lg">Vehículos Reservados</CardTitle>
        </CardHeader>
        <CardContent className="dark:text-gray-100 text-gray-900">
          <DataTable columns={carColumns(handleEditVehicle)} data={carsReservados} searchKey="Patente" />
        </CardContent>
      </Card>
    </div>
  );
}