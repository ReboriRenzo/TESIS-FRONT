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
import { coloresPredeterminados } from "@/lib/forms/color.form";

// Función para obtener el código hexadecimal de un color por su nombre
function obtenerHexColor(nombreColor: string): string {
    if (!nombreColor) return "#808080"; // Gris por defecto
    
    const colorNormalizado = nombreColor.toUpperCase().trim();
    
    // Buscar en colores predeterminados
    const colorEncontrado = coloresPredeterminados.find(
        c => c.value === colorNormalizado || c.label.toUpperCase() === colorNormalizado
    );
    
    if (colorEncontrado) {
        return colorEncontrado.hex;
    }
    
    // Mapeo adicional de colores comunes
    const coloresMap: Record<string, string> = {
        "VERDE": "#22c55e",
        "GREEN": "#22c55e",
        "BLANCO": "#ffffff",
        "WHITE": "#ffffff",
        "NEGRO": "#000000",
        "BLACK": "#000000",
        "ROJO": "#ef4444",
        "RED": "#ef4444",
        "AZUL": "#3b82f6",
        "BLUE": "#3b82f6",
        "AMARILLO": "#eab308",
        "YELLOW": "#eab308",
        "GRIS": "#6b7280",
        "GRAY": "#6b7280",
        "GREY": "#6b7280",
        "PLATA": "#94a3b8",
        "SILVER": "#94a3b8",
        "NARANJA": "#f97316",
        "ORANGE": "#f97316",
        "MARRÓN": "#92400e",
        "BROWN": "#92400e",
        "MARRON": "#92400e",
    };
    
    return coloresMap[colorNormalizado] || "#808080"; // Si no se encuentra, usar gris
}

export const columns = (
    onEdit?: (color: any) => void,
    onDelete?: (color: any) => void
): ColumnDef<any>[] => [
    {
        accessorKey: "Nombre",
        header: () => <div className="text-left">Color</div>,
        meta: {
            align: 'left'
        },
        cell: ({ row }) => {
            const color = row.original;
            const nombreColor = color.Nombre;
            const hexColor = obtenerHexColor(nombreColor);
            
            return (
                <div className="flex items-center gap-3 text-left">
                    <div
                        className="w-7 h-7 rounded-full border-2 dark:border-gray-600 border-gray-300 shadow-sm flex-shrink-0"
                        style={{
                            backgroundColor: hexColor,
                        }}
                        title={nombreColor}
                    />
                    <span className="font-medium dark:text-gray-200 text-gray-900 text-base">{nombreColor}</span>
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
            const color = row.original;
            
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
                                    onClick={() => onEdit(color)}
                                    className="flex items-center cursor-pointer dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100"
                                >
                                    <Pencil className="h-5 w-5 mr-2" />
                                    Editar
                                </DropdownMenuItem>
                            )}
                            {onDelete && (
                                <DropdownMenuItem 
                                    onClick={() => onDelete(color)}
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
