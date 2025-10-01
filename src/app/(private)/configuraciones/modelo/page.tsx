"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/components/DynamicForm";
import { modeloConfig } from "@/lib/forms/modelo.form";
import { crearModelo, obtenerTodosLosModelos } from "@/lib/funciones/modelo";
import type { Modelo, CreateModelo } from "@/lib/interfaces/modelo";
import { obtenerTodasLasMarcas } from "@/lib/funciones/marca";
import type { Marca } from "@/lib/interfaces/marca";

export default function ModeloPage() {
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const allModelos = await obtenerTodosLosModelos();
      setModelos(allModelos);

      const allMarcas = await obtenerTodasLasMarcas();
      setMarcas(allMarcas);
    };
    fetchData();
  }, []);

  const handleSubmit = async (data: CreateModelo) => {
    data.ID_Marca = Number(data.ID_Marca);
    const nuevo = await crearModelo(data);
    setModelos([...modelos, nuevo]);
  };

  // Función que modifica las opciones del select de marcas
  const configWithMarcas = async () => {
    const config = await modeloConfig();
    return {
      ...config,
      fields: config.fields.map(f =>
        f.name === "ID_Marca"
          ? {
              ...f,
              options: marcas.map(m => ({ label: m.Nombre, value: m.ID.toString() }))
            }
          : f
      )
    };
  };

  return (
    <div className="container mx-auto p-6 flex flex-col gap-4">
      <DynamicForm config={configWithMarcas} onSubmit={handleSubmit} />

      <div className="mt-4 border-2 bg-neutral-200 p-4 rounded-md">
        <ul>
          {modelos.length > 0
            ? modelos.map(m => {
                const marca = marcas.find(ma => ma.ID === m.ID_Marca);
                return (
                  <li key={m.ID}>
                    {m.Nombre} - {marca ? marca.Nombre : "Sin marca"}
                  </li>
                );
              })
            : <li>No hay modelos</li>}
        </ul>
      </div>
    </div>
  );
}
