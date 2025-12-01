
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash } from "lucide-react";
import { Eye, Pencil, Power, Phone, Mail, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updateStatusDate } from "@/lib/funciones/citas";

//import { hasPermission } from "@/lib/utils/permissions";
const statusMap = {
    1: "Programada",
    2: "Cancelada",
    3: "Realizada",
    4: "Reservada",
}
export const columns = (onRefresh?: () => void, canManage?: boolean): ColumnDef<any>[] => [
    {
        accessorKey: "ID",
        header: "ID",
        cell: ({ row }) => {
            const cita = row.original;
            return <div className="font-medium text-base text-center">
                {cita.ID}
            </div>;
        },
    },
    {
        accessorKey: "Automotores",
        header: "Vehículo",
        cell: ({ row }) => {
            const cita = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <span className="text-center">{cita.Automotores?.Patente || 'Sin patente'}</span>
            </div>;
        },
    },
    {
        accessorKey: "Clientes",
        header: "Cliente",
        cell: ({ row }) => {
            const cita = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <span className="text-center">{cita.Clientes?.Nombre || 'Sin nombre'} {cita.Clientes?.Apellido || 'Sin apellido'}</span>
            </div>;
        },
    },
    {
        accessorKey: "Fecha_Cita",
        header: "Fecha de Cita",
        cell: ({ row }) => {
            const cita = row.original;
            const fecha = new Date(cita.Fecha_Cita);
            return <div className="flex items-center justify-center space-x-1 text-base">
                <span className="text-center">{fecha.toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                })}</span>
            </div>;
        },
    },
    {
        accessorKey: "Descripcion",
        header: "Motivo",
        cell: ({ row }) => {
            const cita = row.original;
            return <div className="flex items-center justify-center space-x-1 text-base">
                <span className="text-center">{cita.Descripcion || 'Sin descripción'}</span>
            </div>;
        },
    },
    {
        accessorKey: "Estado",
        header: "Estado",
        cell: ({ row }) => {
            const cita = row.original;
            const estado = cita.Estado;
            return <div className="flex items-center justify-center space-x-1 text-base">
                {estado === 1 ? <Badge variant="outline">Programada</Badge> : 
                estado === 2 ? <Badge variant="destructive">Cancelada</Badge> :
                estado === 4 ? <Badge variant="secondary">Reservada</Badge> :
                <Badge variant="default">Realizada</Badge>}
            </div>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const date = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-5 w-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/dates/${date.ID}`} className="flex items-center">
                                <Eye className="h-5 w-5" />
                                Ver cita
                            </Link>
                        </DropdownMenuItem>
                        {date.Estado === 1 && (
                            <DropdownMenuItem onClick={async () => {
                                try {
                                    await updateStatusDate(date.ID, 3);
                                    onRefresh?.();
                                } catch (error) {
                                    console.error("Error actualizando estado:", error);
                                }
                            }}>
                                <Pencil className="h-5 w-5 mr-2" />
                                Marcar como realizada
                            </DropdownMenuItem>
                        )}
                        
                        { (
                            <DropdownMenuItem onClick={async () => {
                                try {
                                    await updateStatusDate(date.ID, 2);
                                    onRefresh?.();
                                } catch (error) {
                                    console.error("Error actualizando estado:", error);
                                }
                            }}>
                                <Trash className="h-5 w-5 mr-2" />
                                Cancelar cita
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
