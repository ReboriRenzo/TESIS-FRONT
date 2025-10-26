"use client";

import { Label } from "@/components/ui/label";
import { TrendingDown, TrendingUp } from "lucide-react";

interface ProfitProps {
    precioCompra: number;
    precioVenta: number;
}

export default function Profit({ precioCompra, precioVenta }: ProfitProps) {
    // Calcular el porcentaje de beneficio
    const beneficio = ((precioVenta - precioCompra) / precioCompra) * 100;
    const esPositivo = beneficio > 0;
    const esNegativo = beneficio < 0;

    return (
        <div className="flex items-center gap-2">
            {esPositivo && <TrendingUp className="h-4 w-4 text-green-600" />}
            {esNegativo && <TrendingDown className="h-4 w-4 text-red-600" />}
            <Label className={`font-medium ${
                esPositivo ? 'text-green-600' : 
                esNegativo ? 'text-red-600' : 
                'text-gray-600'
            }`}>
                {beneficio.toFixed(2)}%
            </Label>
        </div>
    );
}