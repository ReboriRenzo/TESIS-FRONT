import { ColumnDef } from "@tanstack/react-table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Car, MoreHorizontal, Calendar, Settings, Fuel, Gauge, Wrench } from "lucide-react";
import { Eye, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const columns = (
    onEdit?: (model: any) => void,
    onView?: (model: any) => void
): ColumnDef<any>[] => [
    {
        accessorKey: "Nombre",
        header: "Modelo",
        cell: ({ row }) => {
            const model = row.original;
            return (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Car className="h-5 w-5 mr-2" />
                    <span className="text-center">{model.Nombre}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "Año",
        header: "Año",
        cell: ({ row }) => {
            const model = row.original;
            if (!model.Año) {
                return <span className="text-muted-foreground">Sin año</span>;
            }
            
            // Manejar el año de forma segura sin problemas de zona horaria
            let año: number;
            if (typeof model.Año === 'string') {
                // Si es un string ISO, extraer el año directamente o usar UTC
                const fecha = new Date(model.Año);
                año = fecha.getUTCFullYear();
            } else if (model.Año instanceof Date) {
                año = model.Año.getFullYear();
            } else {
                // Si es un número o algo más, intentar extraer el año
                const fecha = new Date(model.Año);
                año = fecha.getUTCFullYear();
            }
            
            return (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Calendar className="h-5 w-5 mr-2" />
                    <span className="text-center">{año}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "Aut_Marca",
        header: "Marca",
        cell: ({ row }) => {
            const model = row.original;
            return model.Aut_Marca ? (
                <Badge variant="outline">{model.Aut_Marca.Nombre}</Badge>
            ) : (
                <span className="text-muted-foreground">Sin marca</span>
            );
        },
    },
    {
        accessorKey: "Cilindrada",
        header: "Cilindrada",
        cell: ({ row }) => {
            const model = row.original;
            return model.Cilindrada ? (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Gauge className="h-5 w-5 mr-2" />
                    <span className="text-center">{model.Cilindrada}cc</span>
                </div>
            ) : (
                <span className="text-muted-foreground text-base flex justify-center">Sin cilindrada</span>
            );
        },
    },
    {
        accessorKey: "Transmision",
        header: "Transmisión",
        cell: ({ row }) => {
            const model = row.original;
            return (
                <Badge variant={model.Transmision ? "default" : "secondary"}>
                    {model.Transmision ? "Automática" : "Manual"}
                </Badge>
            );
        },
    },
    {
        accessorKey: "Tipo_Motor",
        header: "Tipo Motor",
        cell: ({ row }) => {
            const model = row.original;
            return (
                <Badge variant={model.Tipo_Motor ? "default" : "secondary"}>
                    {model.Tipo_Motor ? "Diésel" : "Nafta"}
                </Badge>
            );
        },
    },
    {
        accessorKey: "Cantidad_Puertas",
        header: "Puertas",
        cell: ({ row }) => {
            const model = row.original;
            return model.Cantidad_Puertas ? (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Settings className="h-5 w-5 mr-2" />
                    <span className="text-center">{model.Cantidad_Puertas}</span>
                </div>
            ) : (
                <span className="text-muted-foreground text-base flex justify-center">Sin datos</span>
            );
        },
    },
    {
        accessorKey: "Capacidad_Tanque_Litros",
        header: "Tanque",
        cell: ({ row }) => {
            const model = row.original;
            return model.Capacidad_Tanque_Litros ? (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Fuel className="h-5 w-5 mr-2" />
                    <span className="text-center">{model.Capacidad_Tanque_Litros}L</span>
                </div>
            ) : (
                <span className="text-muted-foreground text-base flex justify-center">Sin datos</span>
            );
        },
    },
    {
        accessorKey: "Traccion",
        header: "Tracción",
        cell: ({ row }) => {
            const model = row.original;
            return (
                <Badge variant={model.Traccion ? "default" : "secondary"}>
                    {model.Traccion ? "4WD" : "2WD"}
                </Badge>
            );
        },
    },
    {
        accessorKey: "Frenos",
        header: "Frenos",
        cell: ({ row }) => {
            const model = row.original;
            const frenosDelanteros = model.Frenos_Delanteros ? "Disco" : "Tambor";
            const frenosTraseros = model.Frenos_Traseros ? "Disco" : "Tambor";
            return (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Wrench className="h-5 w-5 mr-2" />
                    <span className="text-center">
                        {frenosDelanteros}/{frenosTraseros}
                    </span>
                </div>
            );
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const model = row.original;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-5 w-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {onView && (
                            <DropdownMenuItem 
                                onClick={() => onView(model)}
                                className="flex items-center cursor-pointer"
                            >
                                <Eye className="h-5 w-5 mr-2" />
                                Ver modelo
                            </DropdownMenuItem>
                        )}
                        {onEdit && (
                            <DropdownMenuItem 
                                onClick={() => onEdit(model)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-5 w-5 mr-2" />
                                Editar
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
