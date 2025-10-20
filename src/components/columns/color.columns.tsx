
import { ColumnDef } from "@tanstack/react-table";

export const columns = (): ColumnDef<any>[] => [
    {
        accessorKey: "Nombre",
        header: "Nombre",
        cell: ({ row }) => {
            const color = row.original;
            return <div className="flex items-center space-x-1">
                {color.Nombre}
            </div>;
        },
    },
   
];
