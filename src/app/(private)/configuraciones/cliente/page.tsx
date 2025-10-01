"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/components/DynamicForm";
import { clienteConfig } from "@/lib/forms/cliente.form";
import { insertarClientes, obtenerTodosLosClientes } from "@/lib/funciones/clientes";

export default function ClientesPage() {
  const [clientes, setClientes] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    const data = await obtenerTodosLosClientes();
    setClientes(data);
  };

  const handleSubmit = async (data: any) => {
    try {
      const result = await insertarClientes(data);
      setMensaje("✅ Cliente creado con éxito");
      await cargarClientes();
    } catch (error) {
      setMensaje("❌ Error creando cliente");
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Gestión de Clientes</h1>

      {mensaje && (
        <div className="p-3 rounded bg-green-100 text-green-800">
          {mensaje}
        </div>
      )}

      <DynamicForm config={clienteConfig} onSubmit={handleSubmit} />

      <h2 className="text-xl font-semibold mt-6">Lista de Clientes</h2>
      <ul className="divide-y divide-gray-200 border rounded">
        {clientes.map((cli) => (
          <li key={cli.ID} className="p-3 hover:bg-gray-50">
            <span className="font-medium">{cli.Nombre}</span> — {cli.Email} — {cli.Telefono}
          </li>
        ))}
      </ul>
    </div>
  );
}
