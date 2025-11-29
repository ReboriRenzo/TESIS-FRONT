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

export default function MecanicoDB() {
    const { user } = useAuth();
    const router = useRouter();
    const [carsTecnico, setCarsTecnico] = useState<any[]>([]);
    const { userRole } = useRoleValidation({ authorizedRoles: ["MECANICO"] });

    const fetchData = async () => {
        try {
            // Traemos todos los vehículos
            const allCars = await obtenerTodosLosVehiculos();
            
            if (allCars) {
                // Filtrar solo vehículos en estado "Apartado Técnico" (ID 2)
                setCarsTecnico(allCars.filter((c: any) => c.ID_Estado === 2));
            }
        } catch (error) {
            console.error("Error al cargar vehículos:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Función para manejar la edición de vehículos - deshabilitada para mecánicos
    const handleEditVehicle = (car: any) => {
        // Los mecánicos no pueden editar vehículos, solo verlos
        router.push(`/car/${car.ID}`);
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4">
                <Item variant="outline">
                    <ItemContent className="flex items-center justify-center">
                        <Label className="text-xl font-bold">{carsTecnico.length}</Label>
                        <Label className="text-sm">Vehículos en evaluación técnica</Label>
                    </ItemContent>
                </Item>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Vehículos en Evaluación Técnica</CardTitle>
                </CardHeader>
                <CardContent>
                    {carsTecnico.length > 0 ? (
                        <DataTable columns={carColumns(undefined, userRole)} data={carsTecnico} />
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            No hay vehículos en evaluación técnica en este momento.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

