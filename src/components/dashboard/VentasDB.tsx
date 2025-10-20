"use client";
import { useAuth } from "@/context/AuthProvider";
import { DataTable } from "@/components/DataTable";
import { columns as carColumns } from "@/components/columns/car.columns";
import { columns as datesColumns } from "@/components/columns/dates.columns";
import { useEffect, useState } from "react";
import { obtenerVehiculoEstado } from "@/lib/funciones/vehiculos";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
    Item,
    ItemContent,
  } from "@/components/ui/item"
import { Label } from "../ui/label";
import { Citas } from "@/lib/interfaces/Citas";
import { getDatesByFilters } from "@/lib/funciones/citas";
export default function VentasDB() {

    const { user } = useAuth();
    const [carsSales, setCarsSales] = useState<any[]>([]);
    const [dates, setDates] = useState<Citas[]>([]);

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
    const getCarByState = async (state: number) => {
        const res = await obtenerVehiculoEstado(state);
        setCarsSales(res);
    }
    const getDates = async () => {
        const res = await getDatesByFilters({
            estados: [1],
            fechaInicio: fechaDesde,
            fechaFin: fechaHasta,
        });
        setDates(res);
    }
    useEffect(() => {
        getCarByState(3);
        getDates();
    }, []);
  return (
    <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
            <Item variant="outline" >
                <ItemContent className="flex items-center justify-center">
                    <Label className="text-xl font-bold">{carsSales.length}</Label>
                    <Label className="text-sm">Cantidad de vehículos en venta</Label>
                </ItemContent>
            </Item>
            <Item variant="outline">
                <ItemContent className="flex items-center justify-center">
                    <Label className="text-xl font-bold">{dates.filter(date => {
                        const fechaCita = new Date(date.Fecha_Cita);
                        const fechaComparar = new Date(fechaDesde!);
                        return fechaCita.toDateString() === fechaComparar.toDateString();
                    }).length}</Label>
                    <Label className="text-sm">Cantidad de citas de hoy</Label>
                </ItemContent>
            
            </Item>
        </div>
        
      <Card>
        <CardHeader>
          <CardTitle>Nuevos Vehículos</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={carColumns()} data={carsSales} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Citas programadas esta semana</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={datesColumns()} data={dates} />
        </CardContent>
      </Card>
    </div>
  );
}