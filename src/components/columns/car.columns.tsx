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
import { coloresPredeterminados } from "@/lib/forms/color.form";

// Función para obtener el código hexadecimal de un color por su nombre
function obtenerHexColor(nombreColor: string): string {
    if (!nombreColor) return "#808080"; // Gris por defecto
    
    const colorNormalizado = nombreColor.toUpperCase().trim();
    const colorEncontrado = coloresPredeterminados.find(
        c => c.value === colorNormalizado || c.label.toUpperCase() === colorNormalizado
    );
    
    return colorEncontrado?.hex || "#808080"; // Si no se encuentra, usar gris
}

// Función para calcular el brillo de un color y determinar si el texto debe ser claro u oscuro
function obtenerColorTexto(hexColor: string): string {
    // Remover el # si existe
    const hex = hexColor.replace('#', '');
    
    // Convertir a RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // Calcular el brillo relativo (fórmula de luminosidad)
    // https://www.w3.org/WAI/GL/wiki/Relative_luminance
    const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Si la luminancia es mayor a 0.5, usar texto oscuro, sino texto claro
    return luminancia > 0.5 ? "#000000" : "#FFFFFF";
}

export const columns = (onEdit?: (car: any) => void, userRole?: string): ColumnDef<any>[] => [
    {
        accessorKey: "Patente",
        header: "Patente",
        size: 100,
        cell: ({ row }) => {
            const car = row.original;
            return <div className="flex items-center justify-center gap-1 uppercase font-mono text-base">
                <Car className="h-5 w-5" />
                {car.Patente}
            </div>;
        },
    },
    {
        // SOLUCIÓN BUG 0: Agregamos accessorFn para que el buscador lea el texto del modelo
        accessorFn: (row) => row.Aut_Modelo?.Aut_Marca?.Nombre || "", 
        id: "Modelo",
        header: "Modelo",
        size: 100,
        cell: ({ row }) => {
            const car = row.original;
            // Mantenemos TU lógica de renderizado original
            return car.Aut_Modelo?.Aut_Marca ? <div className="text-base text-center">
                {car.Aut_Modelo.Aut_Marca.Nombre} 
            </div> : <span className="text-muted-foreground text-base flex justify-center">Sin modelo</span>;
        },
    },
    {
        //  SOLUCIÓN BUG 0: Agregamos accessorFn para que el buscador lea el texto de la marca
        accessorFn: (row) => row.Aut_Modelo?.Nombre || "",
        id: "Marca",
        header: "Marca",
        size: 100,
        cell: ({ row }) => {
            const car = row.original;
            // Mantenemos TU lógica de renderizado original
            return car.Aut_Modelo ? <div className="text-base text-center">
                {car.Aut_Modelo.Nombre}
            </div> : <span className="text-muted-foreground text-base flex justify-center">Sin marca</span>;
        },
    },
    {
        accessorKey: "Kilometraje",
        header: "Km",
        size: 80,
        cell: ({ row }) => {
            const car = row.original;
            return car.Kilometraje ? <div className="flex items-center justify-center gap-1 text-base">
                <TrainTrack className="h-5 w-5" /> {car.Kilometraje.toLocaleString()}
            </div> : <span className="text-muted-foreground text-base flex justify-center">-</span>;
        },
    },
    {
        accessorKey: "Precio_De_Compra",
        header: "P. Compra",
        size: 120,
        cell: ({ row }) => {
            const car = row.original;
            return car.Precio_De_Compra ? <div className="text-base text-center">
               ${car.Precio_De_Compra.toLocaleString('es-ES')}
            </div> : <span className="text-muted-foreground text-base flex justify-center">-</span>;
        },
    },
    {
        accessorKey: "Precio_De_Venta",
        header: "P. Venta",
        size: 120,
        cell: ({ row }) => {
            const car = row.original;
            return car.Precio_De_Venta ? <div className="text-base text-center">
                ${car.Precio_De_Venta.toLocaleString('es-ES')}
            </div> : <span className="text-muted-foreground text-base flex justify-center">-</span>;
        },
    },
    {
        // 🟢 SOLUCIÓN BUG 0: Búsqueda por color
        accessorFn: (row) => row.Aut_Color?.Nombre || "",
        id: "Color",
        header: "Color",
        size: 60,
        cell: ({ row }) => {
            const car = row.original;
            if (!car.Aut_Color) {
                return <span className="text-muted-foreground text-base flex justify-center">-</span>;
            }
            
            const nombreColor = car.Aut_Color.Nombre;
            const hexColor = obtenerHexColor(nombreColor);
            
            return (
                <div className="flex items-center justify-center">
                    <div
                        className="w-7 h-7 rounded-full border-2 dark:border-gray-600 border-gray-300 shadow-sm mx-auto"
                        style={{
                            backgroundColor: hexColor,
                        }}
                        title={nombreColor}
                    />
                </div>
            );
        },
    },
    {
        id: "Fecha_De_Ingreso",
        header: "Fecha",
        size: 100,
        accessorFn: (row) => row.Fecha_De_Ingreso,
        cell: ({ row }) => {
            const car = row.original;
            return car.Fecha_De_Ingreso ? <div className="flex items-center justify-center gap-1 text-base">
            <Calendar className="h-5 w-5" /> {new Date(new Date(car.Fecha_De_Ingreso).getTime() + 24 * 60 * 60 * 1000).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })}
            </div> : <span className="text-muted-foreground text-base flex justify-center">-</span>;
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
        size: 130,
        cell: ({ row }) => {
            const car = row.original;
            // Mantenemos TU componente StatusBadge con tus props
            return car.ID_Estado ? <StatusBadge status={car.ID_Estado} label={car.Aut_Estado?.Nombre} />: <Badge variant="destructive" className="text-base">Sin estado</Badge>;
        },
    },
    {
        id: "actions",
        header: "",
        size: 50,
        enableHiding: false,
        enableSorting: false,
        cell: ({ row }) => {
            const car = row.original;
            
            // Aseguramos el ID correcto
            const carId = car.ID || car.id;

            return (
                <div className="flex justify-end">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button 
                                variant="ghost" 
                                className="h-7 w-7 p-0 dark:hover:bg-gray-700 hover:bg-gray-100"
                            >
                                <span className="sr-only">Abrir menú</span>
                                <MoreHorizontal className="h-5 w-5 dark:text-gray-300 text-gray-700" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                            <DropdownMenuItem asChild>
                                <Link href={`/car/${carId}`} className="flex items-center cursor-pointer dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100">
                                    <Eye className="h-5 w-5 mr-2" />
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
                                className="flex items-center cursor-pointer dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100"
                            >
                                <Pencil className="h-5 w-5 mr-2" />
                                Editar
                            </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            );
        },
    },
];