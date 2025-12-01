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
            return <div className="flex items-center justify-center space-x-1 text-base">
                <User className="h-5 w-5 mr-2" />
                <span className="text-center">{provider.Nombre}</span>
            </div>;
        },
    },
    {
        accessorKey: "Telefono",
        header: "Teléfono",
        cell: ({ row }) => {
            const provider = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <Phone className="h-5 w-5 mr-2" />
                <span className="text-center">{provider.Telefono}</span>
            </div>;
        },
    },
    {
        accessorKey: "Direccion",
        header: "Dirección",
        cell: ({ row }) => {
            const provider = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <MapPin className="h-5 w-5 mr-2" />
                <span className="text-center">{provider.Direccion}</span>
            </div>;
        },
    },
    {
        accessorKey: "Email",
        header: "Email",
        cell: ({ row }) => {
            const provider = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <Mail className="h-5 w-5 mr-2" />
                <span className="text-center">{provider.Email}</span>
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
                            <MoreHorizontal className="h-5 w-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {onEdit && (
                            <DropdownMenuItem 
                                onClick={() => onEdit(provider)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-5 w-5 mr-2" />
                                Editar
                            </DropdownMenuItem>
                        )}
                        {onDelete && (
                            <DropdownMenuItem 
                                onClick={() => onDelete(provider)}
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
