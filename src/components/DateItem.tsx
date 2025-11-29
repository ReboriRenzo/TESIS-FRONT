"use client";

import { Citas } from "@/lib/interfaces/Citas";
import { Item, ItemContent, ItemDescription, ItemHeader, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Car, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
export const DateItem = ({ date }: { date: Citas }) => {
    return (
        <Item variant='outline'>
            <ItemHeader>
                <ItemTitle>{date.Clientes?.Nombre || 'Sin nombre'} {date.Clientes?.Apellido || 'Sin apellido'} </ItemTitle>
                <Badge variant={date.Estado === 1 ? "outline" : date.Estado === 2 ? "destructive" : "default"}>
                    {date.Estado === 1 ? "Programada" : date.Estado === 2 ? "Cancelada" : "Realizada"}
                </Badge>
            </ItemHeader>
            <ItemContent className="flex flex-row justify-between">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center text-sm gap-2 text-muted-foreground">
                        <Calendar className="h-3 w-3 " /> {new Date(date.Fecha_Cita).toLocaleDateString()}
                        <Clock className="h-3 w-3 " /> {new Date(date.Fecha_Cita).toLocaleTimeString()}
                    </div>
                    <div className="flex items-center text-sm gap-2 text-muted-foreground">
                        <Link href={`/car/${date.Automotores?.ID}`} className="flex items-center gap-2 hover:text-blue-500 transition-colors duration-100">
                            <Car className="h-3 w-3 " /> {date.Automotores?.Patente || 'Sin patente'}
                        </Link>
                    </div>
                </div>
                <Button variant="ghost" size="icon">
                    <Link href={`/dates/${date.ID}`}>
                        <ArrowRight className="h-3 w-3 " />
                    </Link>
                </Button>    
            </ItemContent>
        </Item>
    );
};