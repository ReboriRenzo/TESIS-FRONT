import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IdCard, MapPin, MoreHorizontal, User } from "lucide-react";
import { Eye, Pencil, Power, Phone, Mail, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

//import { hasPermission } from "@/lib/utils/permissions";

    export const columns = (): ColumnDef<any>[] => [
        {
            accessorKey: "DNI",
            header: "DNI",
            cell: ({ row }) => {
                const client = row.original;
                return <div className="flex items-center space-x-1">
                    <IdCard className="h-3 w-3 mr-2" />
                    {client.DNI}
                </div>;
            },
        },
    {
        accessorKey: "Nombre",
        header: "Nombre y Apellido",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <User className="h-3 w-3 mr-2" />
                {client.Nombre} {client.Apellido}
            </div>;
        },
    },
    
    
    {
        accessorKey: "Telefono",
        header: "Teléfono",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <Phone className="h-3 w-3 mr-2" />
                {client.Telefono}
            </div>;
        },
    },
    {
        accessorKey: "Direccion",
        header: "Dirección",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <MapPin className="h-3 w-3 mr-2" />
                {client.Direccion}
            </div>;
        },
    },
    {
        accessorKey: "Email",
        header: "Email",
        cell: ({ row }) => {
            const client = row.original;
            return <div className="flex items-center space-x-1">
                <Mail className="h-3 w-3 mr-2" />
                {client.Email}
            </div>;
        },
    },
];
