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
        header: () => <div className="text-left">Nombre</div>,
        meta: {
            align: 'left'
        },
        cell: ({ row }) => {
            const brand = row.original;
            return (
                <div className="flex items-center text-left">
                    <span className="font-medium dark:text-gray-200 text-gray-900 text-base">{brand.Nombre}</span>
                </div>
            );
        },
    },
    {
        id: "actions",
        header: "",
        enableHiding: false,
        enableSorting: false,
        cell: ({ row }) => {
            const brand = row.original;
            
            return (
                <div className="flex justify-end">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button 
                                variant="ghost" 
                                className="h-8 w-8 p-0 dark:hover:bg-gray-700 hover:bg-gray-100"
                            >
                                <span className="sr-only">Abrir menú</span>
                                <MoreHorizontal className="h-5 w-5 dark:text-gray-300 text-gray-700" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                            {onEdit && (
                                <DropdownMenuItem 
                                    onClick={() => onEdit(brand)}
                                    className="flex items-center cursor-pointer dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100"
                                >
                                    <Pencil className="h-5 w-5 mr-2" />
                                    Editar
                                </DropdownMenuItem>
                            )}
                            {onDelete && (
                                <DropdownMenuItem 
                                    onClick={() => onDelete(brand)}
                                    className="flex items-center cursor-pointer text-destructive focus:text-destructive dark:hover:bg-red-900/20 hover:bg-red-50"
                                >
                                    <Trash2 className="h-5 w-5 mr-2" />
                                    Eliminar
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            );
        },
    },
];
