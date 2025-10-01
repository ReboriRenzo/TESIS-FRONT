"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import DynamicForm from "@/components/DynamicForm";

// Forms
import { proveedorConfig } from "@/lib/forms/proveedor.form";

// Funciones
import { insertarProveedores, obtenerTodosLosProveedores } from "@/lib/funciones/proveedores";

export default function ProveedoresPage() {
  const [proveedores, setProveedores] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    cargarProveedores();
  }, []);

  const cargarProveedores = async () => {
    const data = await obtenerTodosLosProveedores();
    setProveedores(data);
  };

  const handleSubmit = async (data: any) => {
    try {
      const result = await insertarProveedores(data);
      setMensaje("✅ Proveedor creado con éxito");
      await cargarProveedores();
    } catch (error) {
      setMensaje("❌ Error creando proveedor");
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestión de Proveedores</h1>

      {mensaje && (
        <div className="p-3 rounded bg-green-100 text-green-800">
          {mensaje}
        </div>
      )}

      <DynamicForm config={proveedorConfig} onSubmit={handleSubmit} />

      <h2 className="text-xl font-semibold mt-6">Lista de Proveedores</h2>
      <ul className="divide-y divide-gray-200 border rounded">
        {proveedores.map((prov) => (
          <li key={prov.id} className="p-3 hover:bg-gray-50">
            <span className="font-medium">{prov.nombre}</span> — {prov.email} — {prov.telefono}
          </li>
        ))}
      </ul>
    </div>
  );
}
