"use client";
import { useAuth } from "@/context/AuthProvider";
import { DataTable } from "@/components/DataTable";
import { columns as carColumns } from "@/components/columns/car.columns";
import { obtenerTodosLosVehiculos } from "@/lib/funciones/vehiculos";
import { useEffect, useState } from "react";
import { obtenerVehiculoEstado } from "@/lib/funciones/vehiculos";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemFooter,
    ItemHeader,
    ItemMedia,
    ItemTitle,
  } from "@/components/ui/item"
import { Label } from "../ui/label";

export default function GestorDB() {

    const { user } = useAuth();
    const [carsNew, setCarsNew] = useState<any[]>([]);
    const [carsLegal, setCarsLegal] = useState<any[]>([]);
    const getCarByState = async (state: number) => {
        const res = await obtenerVehiculoEstado(state);
        if (state === 6) {
            setCarsNew(res);
        } else {
            setCarsLegal(res);
        }
    }
    useEffect(() => {
        getCarByState(6);
    }, []);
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
          <DataTable columns={carColumns()} data={carsNew} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vehiculos en proceso de apartado legal</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={carColumns()} data={carsLegal} />
        </CardContent>
      </Card>
    </div>
  );
}