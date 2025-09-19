"use client";

import { vehiculoConfig } from "@/lib/forms/vehiculo.form";
import DynamicForm from "@/components/DynamicForm";

export default function VehiculoPage() {
    return (
        <div className="container mx-auto p-6">
            <DynamicForm config={vehiculoConfig} />
        </div>
    );
}