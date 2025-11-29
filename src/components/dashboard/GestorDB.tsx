"use client";
import { useAuth } from "@/context/AuthProvider";
import { DataTable } from "@/components/DataTable";
import { columns as carColumns } from "@/components/columns/car.columns";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
// 🟢 Usamos obtenerTodosLosVehiculos para poder filtrar por NOMBRE del estado y no adivinar el ID
import { obtenerTodosLosVehiculos } from "@/lib/funciones/vehiculos";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
    Item,
    ItemContent,
} from "@/components/ui/item"
import { Label } from "../ui/label";

export default function GestorDB() {

    const { user } = useAuth();
    const router = useRouter();
    const [carsNew, setCarsNew] = useState<any[]>([]);
    const [carsLegal, setCarsLegal] = useState<any[]>([]);

    const fetchData = async () => {
        try {
            // Traemos todos los vehículos
            const allCars = await obtenerTodosLosVehiculos();
            
            if (allCars) {
                // 1. Nuevos: Filtramos por ID 6 (Confirmado que funciona)
                setCarsNew(allCars.filter((c: any) => c.ID_Estado === 6));

                // 2. Apartado Legal: Filtramos por ID 1
                // Ya no filtramos por texto, usamos el ID confirmado
                setCarsLegal(allCars.filter((c: any) => c.ID_Estado === 1));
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
    <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
            <Item variant="outline" >
                <ItemContent className="flex items-center justify-center">
                    <Label className="text-xl font-bold">{carsNew.length}</Label>
                    <Label className="text-sm">Cantidad de nuevos vehículos</Label>
                </ItemContent>
            </Item>
            
            <Item variant="outline">
                <ItemContent className="flex items-center justify-center">
                    <Label className="text-xl font-bold">{carsLegal.length}</Label>
                    <Label className="text-sm">Cantidad de vehiculos en proceso de apartado legal</Label>
                </ItemContent>
            </Item>
        </div>
        
      <Card>
        <CardHeader>
          <CardTitle>Nuevos Vehículos</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={carColumns(handleEditVehicle)} data={carsNew} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vehículos en proceso de apartado legal</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={carColumns(handleEditVehicle)} data={carsLegal} />
        </CardContent>
      </Card>
    </div>
  );
}