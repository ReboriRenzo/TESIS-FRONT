"use client";
import { useAuth } from "@/context/AuthProvider";
import { DataTable } from "@/components/DataTable";
import { columns as carColumns } from "@/components/columns/car.columns";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { obtenerTodosLosVehiculos } from "@/lib/funciones/vehiculos";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
    Item,
    ItemContent,
} from "@/components/ui/item"
import { Label } from "../ui/label";
import { useRoleValidation } from "@/hooks/useRoleValidation";

export default function GestorLegalDB() {
    const { user } = useAuth();
    const router = useRouter();
    const [carsLegal, setCarsLegal] = useState<any[]>([]);
    const { userRole } = useRoleValidation({ authorizedRoles: ["GESTOR"] });

    const fetchData = async () => {
        try {
            // Traemos todos los vehículos
            const allCars = await obtenerTodosLosVehiculos();
            
            if (allCars) {
                // Filtrar vehículos en estado "INICIADO" (ID 6) y "EVALUACION LEGAL" (ID 1)
                setCarsLegal(allCars.filter((c: any) => c.ID_Estado === 6 || c.ID_Estado === 1));
            }
        } catch (error) {
            console.error("Error al cargar vehículos:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Función para manejar la visualización de vehículos
    const handleViewVehicle = (car: any) => {
        router.push(`/car/${car.ID}`);
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4">
                <Item variant="outline">
                    <ItemContent className="flex items-center justify-center">
                        <Label className="text-xl font-bold">{carsLegal.length}</Label>
                        <Label className="text-sm">Vehículos en proceso legal</Label>
                    </ItemContent>
                </Item>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Vehículos en Proceso Legal</CardTitle>
                </CardHeader>
                <CardContent>
                    {carsLegal.length > 0 ? (
                        <DataTable columns={carColumns(handleViewVehicle, userRole)} data={carsLegal} searchKey="Patente" />
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            No hay vehículos en proceso legal en este momento.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

