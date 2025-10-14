import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MapPin, MoreHorizontal, User } from "lucide-react";
import { Eye, Pencil, Power, Phone, Mail, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

//import { hasPermission } from "@/lib/utils/permissions";

    export const columns = (): ColumnDef<any>[] => [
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
];
