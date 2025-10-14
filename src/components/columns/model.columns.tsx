import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Car, MoreHorizontal, Calendar, Settings, Fuel, Gauge, Wrench } from "lucide-react";
import { Eye, Pencil, Power } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const columns = (userPermissions?: any[], setSelectedModel?: (model: any) => void): ColumnDef<any>[] => [
    {
        accessorKey: "Nombre",
        header: "Modelo",
        cell: ({ row }) => {
            const model = row.original;
            return (
                <div className="flex items-center space-x-1">
                    <Car className="h-3 w-3 mr-2" />
                    {model.Nombre}
                </div>
            );
        },
    },
    {
        accessorKey: "Año",
        header: "Año",
        cell: ({ row }) => {
            const model = row.original;
            return model.Año ? (
                <div className="flex items-center space-x-1">
                    <Calendar className="h-3 w-3 mr-2" />
                    {new Date(model.Año).getFullYear()}
                </div>
            ) : (
                <span className="text-muted-foreground">Sin año</span>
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
                <div className="flex items-center space-x-1">
                    <Gauge className="h-3 w-3 mr-2" />
                    {model.Cilindrada}cc
                </div>
            ) : (
                <span className="text-muted-foreground">Sin cilindrada</span>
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
                <div className="flex items-center space-x-1">
                    <Settings className="h-3 w-3 mr-2" />
                    {model.Cantidad_Puertas}
                </div>
            ) : (
                <span className="text-muted-foreground">Sin datos</span>
            );
        },
    },
    {
        accessorKey: "Capacidad_Tanque_Litros",
        header: "Tanque",
        cell: ({ row }) => {
            const model = row.original;
            return model.Capacidad_Tanque_Litros ? (
                <div className="flex items-center space-x-1">
                    <Fuel className="h-3 w-3 mr-2" />
                    {model.Capacidad_Tanque_Litros}L
                </div>
            ) : (
                <span className="text-muted-foreground">Sin datos</span>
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
                <div className="flex items-center space-x-1">
                    <Wrench className="h-3 w-3 mr-2" />
                    <span className="text-xs">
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
            const isActive = model.isActive ?? true;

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
                            <Link href={`/modelo/${model.ID}`} className="flex items-center">
                                <Eye className="h-4 w-4 mr-2" />
                                Ver modelo
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/modelo/edit/${model.ID}`} className="flex items-center">
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                // Aquí irá la lógica para activar/desactivar
                                console.log(`Cambiar estado de modelo ${model.ID} a ${!isActive}`);
                            }}
                            className="flex items-center"
                        >
                            <Power className="h-4 w-4 mr-2" />
                            {isActive ? "Desactivar" : "Activar"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
