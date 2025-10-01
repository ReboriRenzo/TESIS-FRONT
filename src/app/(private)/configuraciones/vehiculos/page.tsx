"use client";

import DynamicForm from "@/components/DynamicForm";
import { vehiculoConfig } from "@/lib/forms/vehiculo.form";
import { crearVehiculo } from "@/lib/funciones/vehiculos";

export default function VehiculoPage() {
  const handleSubmit = async (data: any) => {
    const payload = {
      ...data,
      ID_Modelo: Number(data.ID_Modelo),
      ID_Color: Number(data.ID_Color),
      ID_Estado: Number(data.ID_Estado),
      ID_Proveedor: Number(data.ID_Proveedor),
    };
    const nuevo = await crearVehiculo(payload);
    console.log("Vehículo creado:", nuevo);
  };

  return (
    <div className="container mx-auto p-6">
      <DynamicForm config={vehiculoConfig} onSubmit={handleSubmit} />
    </div>
  );
}
