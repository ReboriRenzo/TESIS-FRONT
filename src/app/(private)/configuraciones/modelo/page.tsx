"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/components/DynamicForm";
import { modeloConfig } from "@/lib/forms/modelo.form";
import { crearModelo, obtenerTodosLosModelos } from "@/lib/funciones/modelo";
import type { Modelo, CreateModelo } from "@/lib/interfaces/modelo";

export default function ModeloPage() {
  const [modelos, setModelos] = useState<Modelo[]>([]);

  useEffect(() => {
    const fetchModelos = async () => {
      const allModelos = await obtenerTodosLosModelos();
      setModelos(allModelos);
    };
    fetchModelos();
  }, []);

  const handleSubmit = async (data: CreateModelo) => {
    // Convertir ID_Marca a number
    data.ID_Marca = Number(data.ID_Marca);
    const nuevo = await crearModelo(data);
    setModelos([...modelos, nuevo]);
  };

  return (
    <div className="container mx-auto p-6 flex flex-col gap-4">
      <DynamicForm config={modeloConfig} onSubmit={handleSubmit} />

      <div className="mt-4 border-2 bg-neutral-200 p-4 rounded-md">
        <ul>
          {modelos.length > 0
            ? modelos.map(m => (
                <li key={m.ID}>
                  {m.ID} - {m.Nombre} ({m.ID_Marca})
                </li>
              ))
            : <li>No hay modelos</li>}
        </ul>
      </div>
    </div>
  );
}

