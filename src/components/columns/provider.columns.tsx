"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MapPin, MoreHorizontal, User, Phone, Mail } from "lucide-react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const columns = (
    onEdit?: (provider: any) => void,
    onDelete?: (provider: any) => void
): ColumnDef<any>[] => [
    {
        accessorKey: "Nombre",
        header: "Nombre",
        cell: ({ row }) => {
            const provider = row.original;
            return <div className="flex items-center space-x-1">
                <User className="h-3 w-3 mr-2" />
                {provider.Nombre}
            </div>;
        },
    },
    {
        accessorKey: "Telefono",
        header: "Teléfono",
        cell: ({ row }) => {
            const provider = row.original;
            return <div className="flex items-center space-x-1">
                <Phone className="h-3 w-3 mr-2" />
                {provider.Telefono}
            </div>;
        },
    },
    {
        accessorKey: "Direccion",
        header: "Dirección",
        cell: ({ row }) => {
            const provider = row.original;
            return <div className="flex items-center space-x-1">
                <MapPin className="h-3 w-3 mr-2" />
                {provider.Direccion}
            </div>;
        },
    },
    {
        accessorKey: "Email",
        header: "Email",
        cell: ({ row }) => {
            const provider = row.original;
            return <div className="flex items-center space-x-1">
                <Mail className="h-3 w-3 mr-2" />
                {provider.Email}
            </div>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const provider = row.original;
            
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
                                onClick={() => onEdit(provider)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                            </DropdownMenuItem>
                        )}
                        {onDelete && (
                            <DropdownMenuItem 
                                onClick={() => onDelete(provider)}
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
