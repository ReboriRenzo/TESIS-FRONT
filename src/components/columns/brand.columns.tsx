"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const columns = (
    onEdit?: (brand: any) => void,
    onDelete?: (brand: any) => void
): ColumnDef<any>[] => [
    {
        accessorKey: "Nombre",
        header: "Nombre",
        cell: ({ row }) => {
            const brand = row.original;
            return <div className="flex items-center space-x-1">
                {brand.Nombre}
            </div>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const brand = row.original;
            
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
                                onClick={() => onEdit(brand)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                            </DropdownMenuItem>
                        )}
                        {onDelete && (
                            <DropdownMenuItem 
                                onClick={() => onDelete(brand)}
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
