
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Car, MoreHorizontal, TrainTrack } from "lucide-react";
import { Eye, Pencil, Power, Phone, Mail, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "../StatusBadge";
import { DataTableColumnHeader } from "../DataTable";

//import { hasPermission } from "@/lib/utils/permissions";

export const columns = (): ColumnDef<any>[] => [
    {
        accessorKey: "Patente", //Se accede y busca el dato Patente. Como viene de la BD
        header: "Patente", //Lo que se le muestra al usuario
        cell: ({ row }) => {
            const car = row.original;
            return <div className="flex items-center space-x-1">
                <Car className="h-3 w-3 mr-2" />
                {car.Patente}
            </div>;
        },
    },
    {
        accessorKey: "Modelo",
        header: "Modelo",
        cell: ({ row }) => {
            const car = row.original;
            return car.Aut_Modelo.Aut_Marca ? <div className="flex items-center space-x-1">
                {car.Aut_Modelo.Aut_Marca.Nombre} 
            </div> : <span className="text-muted-foreground">Sin modelo</span>;
        },
    },
    {
        accessorKey: "Marca",
        header: "Marca",
        cell: ({ row }) => {
            const car = row.original;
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
        accessorKey: "Color",
        header: "Color",
        cell: ({ row }) => {
            const car = row.original;
            return car.Aut_Color ? <Badge variant="default">{car.Aut_Color.Nombre}</Badge> : <span className="text-muted-foreground">Sin color</span>;
        },
    },
    {
        id: "Fecha_De_Ingreso",
        header: "Fecha de ingreso",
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
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Estado" />
        ),
        cell: ({ row }) => {
            const car = row.original;
            return car.ID_Estado ? <StatusBadge status={car.ID_Estado} label={car.Aut_Estado?.Nombre} />: <Badge variant="destructive">Sin estado</Badge>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const car = row.original;
            const isActive = car.isActive ?? true;

                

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
                            <Link href={`/car/${car.ID}`} className="flex items-center">
                                <Eye className="h-4 w-4 mr-2" />
                                Ver vehículo
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/cs_guardian/users/edit/${car.username}`} className="flex items-center">
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
