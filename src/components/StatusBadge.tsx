"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusMap = {
    1: { label: "Apartado Legal", color: "bg-amber-600" },
    2: { label: "Apartado Tecnico", color: "bg-cyan-600" },
    3: { label: "Venta", color: "bg-lime-600" },
    4: { label: "Reservado", color: "bg-indigo-600" },
    5: { label: "Vendido", color: "bg-rose-600" },
    6: { label: "Iniciado", color: "bg-muted-foreground" },
}
export const StatusBadge = ({ status, label }: { status: number, label?: string }) => {
  const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap[6];
  
  return <Badge className={cn("text-xs", statusInfo.color)}>
    {label || statusInfo.label}
</Badge>;
};