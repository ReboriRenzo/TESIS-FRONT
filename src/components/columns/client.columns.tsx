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
            return <div className="flex items-center justify-center space-x-1 text-base">
                <IdCard className="h-5 w-5 mr-2" />
                <span className="text-center">{client.DNI}</span>
            </div>;
        },
    },
    {
        accessorKey: "Nombre",
        header: "Nombre y Apellido",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <User className="h-5 w-5 mr-2" />
                <span className="text-center">{client.Nombre} {client.Apellido}</span>
            </div>;
        },
    },
    {
        accessorKey: "Telefono",
        header: "Teléfono",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <Phone className="h-5 w-5 mr-2" />
                <span className="text-center">{client.Telefono}</span>
            </div>;
        },
    },
    {
        accessorKey: "Direccion",
        header: "Dirección",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <MapPin className="h-5 w-5 mr-2" />
                <span className="text-center">{client.Direccion}</span>
            </div>;
        },
    },
    {
        accessorKey: "Email",
        header: "Email",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <Mail className="h-5 w-5 mr-2" />
                <span className="text-center">{client.Email}</span>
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
                            <MoreHorizontal className="h-5 w-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {onEdit && (
                            <DropdownMenuItem 
                                onClick={() => onEdit(client)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-5 w-5 mr-2" />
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
                                <Trash2 className="h-5 w-5 mr-2" />
                                Eliminar
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
