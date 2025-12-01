"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IdCard, MapPin, MoreHorizontal, User, Pencil, Trash2, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

//import { hasPermission } from "@/lib/utils/permissions";

export const columns = (
    onEdit?: (client: any) => void,
    onDelete?: (client: any) => void
): ColumnDef<any>[] => [
    {
        accessorKey: "DNI",
        header: "DNI",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <IdCard className="h-3 w-3 mr-2" />
                {client.DNI}
            </div>;
        },
    },
    {
        accessorKey: "Nombre",
        header: "Nombre y Apellido",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <User className="h-3 w-3 mr-2" />
                {client.Nombre} {client.Apellido}
            </div>;
        },
    },
    {
        accessorKey: "Telefono",
        header: "Teléfono",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <Phone className="h-3 w-3 mr-2" />
                {client.Telefono}
            </div>;
        },
    },
    {
        accessorKey: "Direccion",
        header: "Dirección",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <MapPin className="h-3 w-3 mr-2" />
                {client.Direccion}
            </div>;
        },
    },
    {
        accessorKey: "Email",
        header: "Email",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <Mail className="h-3 w-3 mr-2" />
                {client.Email}
            </div>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const client = row.original;
            
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {onEdit && (
                            <DropdownMenuItem 
                                onClick={() => onEdit(client)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                            </DropdownMenuItem>
                        )}
                        {onDelete && (
                            <DropdownMenuItem 
                                onClick={() => {
                                    if (confirm(`¿Estás seguro de que deseas eliminar el cliente "${client.Nombre} ${client.Apellido}"?`)) {
                                        onDelete(client);
                                    }
                                }}
                                className="flex items-center cursor-pointer text-destructive focus:text-destructive"
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Eliminar
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
