"use client"

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Car, MoreHorizontal, TrainTrack } from "lucide-react";
import { Eye, Pencil, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "../StatusBadge";
import { DataTableColumnHeader } from "../DataTable";

export const columns = (onEdit?: (car: any) => void, userRole?: string): ColumnDef<any>[] => [
    {
        accessorKey: "Patente",
        header: "Patente",
        cell: ({ row }) => {
            const car = row.original;
            return <div className="flex items-center space-x-1 uppercase font-mono">
                <Car className="h-3 w-3 mr-2" />
                {car.Patente}
            </div>;
        },
    },
    {
        // 🟢 SOLUCIÓN BUG 0: Agregamos accessorFn para que el buscador lea el texto del modelo
        accessorFn: (row) => row.Aut_Modelo?.Aut_Marca?.Nombre || "", 
        id: "Modelo",
        header: "Modelo",
        cell: ({ row }) => {
            const car = row.original;
            // Mantenemos TU lógica de renderizado original
            return car.Aut_Modelo?.Aut_Marca ? <div className="flex items-center space-x-1">
                {car.Aut_Modelo.Aut_Marca.Nombre} 
            </div> : <span className="text-muted-foreground">Sin modelo</span>;
        },
    },
    {
        // 🟢 SOLUCIÓN BUG 0: Agregamos accessorFn para que el buscador lea el texto de la marca
        accessorFn: (row) => row.Aut_Modelo?.Nombre || "",
        id: "Marca",
        header: "Marca",
        cell: ({ row }) => {
            const car = row.original;
            // Mantenemos TU lógica de renderizado original
            return car.Aut_Modelo ? <div className="flex items-center space-x-1">
                {car.Aut_Modelo.Nombre}
            </div> : <span className="text-muted-foreground">Sin marca</span>;
        },
    },
    {
        accessorKey: "Kilometraje",
        header: "Kilometraje",
        cell: ({ row }) => {
            const car = row.original;
            return car.Kilometraje ? <div className="flex items-center space-x-1">
                <TrainTrack className="h-3 w-3 mr-2" /> {car.Kilometraje}
            </div> : <span className="text-muted-foreground">Sin kilometraje</span>;
        },
    },
    {
        accessorKey: "Precio_De_Compra",
        header: "Precio de compra",
        cell: ({ row }) => {
            const car = row.original;
            return car.Precio_De_Compra ? <div className="flex items-center space-x-1">
               ${car.Precio_De_Compra.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}
            </div> : <span className="text-muted-foreground">Sin precio de compra</span>;
        },
    },
    {
        accessorKey: "Precio_De_Venta",
        header: "Precio de venta",
        cell: ({ row }) => {
            const car = row.original;
            return car.Precio_De_Venta ? <div className="flex items-center space-x-1">
                ${car.Precio_De_Venta.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}
            </div> : <span className="text-muted-foreground">Sin precio de venta</span>;
        },
    },
    {
        // 🟢 SOLUCIÓN BUG 0: Búsqueda por color
        accessorFn: (row) => row.Aut_Color?.Nombre || "",
        id: "Color",
        header: "Color",
        cell: ({ row }) => {
            const car = row.original;
            return car.Aut_Color ? <Badge variant="default">{car.Aut_Color.Nombre}</Badge> : <span className="text-muted-foreground">Sin color</span>;
        },
    },
    {
        id: "Fecha_De_Ingreso",
        header: "Fecha de ingreso",
        accessorFn: (row) => row.Fecha_De_Ingreso,
        cell: ({ row }) => {
            const car = row.original;
            return car.Fecha_De_Ingreso ? <div className="flex items-center space-x-1">
            <Calendar className="h-3 w-3 mr-2" /> {new Date(new Date(car.Fecha_De_Ingreso).getTime() + 24 * 60 * 60 * 1000).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })}
            </div> : <span className="text-muted-foreground">Sin fecha de ingreso</span>;
        },
    },
    {
        id: "Estado",
        accessorKey: "ID_Estado",
        // 🟢 SOLUCIÓN BUG 0: Búsqueda por nombre del estado
        accessorFn: (row) => row.Aut_Estado?.Nombre || "", 
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Estado" />
        ),
        cell: ({ row }) => {
            const car = row.original;
            // Mantenemos TU componente StatusBadge con tus props
            return car.ID_Estado ? <StatusBadge status={car.ID_Estado} label={car.Aut_Estado?.Nombre} />: <Badge variant="destructive">Sin estado</Badge>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const car = row.original;
            
            // Aseguramos el ID correcto
            const carId = car.ID || car.id;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/car/${carId}`} className="flex items-center cursor-pointer">
                                <Eye className="h-4 w-4 mr-2" />
                                Ver vehículo
                            </Link>
                        </DropdownMenuItem>
                        
                        {/* Ocultar botón de editar si el rol es MECANICO o GESTOR */}
                        {userRole !== 'MECANICO' && userRole !== 'GESTOR' && (
                        <DropdownMenuItem 
                            onClick={() => {
                                console.log("Botón Editar clickeado, onEdit existe:", !!onEdit, "car:", car);
                                if (onEdit) {
                                    onEdit(car);
                                } else {
                                    console.error("onEdit no está definido");
                                }
                            }}
                            className="flex items-center cursor-pointer"
                        >
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                        </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];