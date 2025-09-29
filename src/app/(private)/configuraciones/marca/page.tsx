"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/components/DynamicForm";
import { marcaConfig } from "@/lib/forms/marca.form";
import { insertarMarca, obtenerTodasLasMarcas } from "@/lib/funciones/marca";
import type { Marca, CreateMarca } from "@/lib/interfaces/marca";

export default function MarcaPage() {
  const [marcas, setMarcas] = useState<Marca[]>([]);

  useEffect(() => {
    const fetchMarcas = async () => {
      const allMarcas = await obtenerTodasLasMarcas();
      setMarcas(allMarcas);
    };
    fetchMarcas();
  }, []);

  const handleSubmit = async (data: CreateMarca) => {
    const nueva = await insertarMarca(data);
    setMarcas([...marcas, nueva]);
  };

  return (
    <div className="container mx-auto p-6 flex flex-col gap-4">
      <DynamicForm config={marcaConfig} onSubmit={handleSubmit} />

      <div className="mt-4 border-2 bg-neutral-200 p-4 rounded-md">
        <ul>
          {marcas.length > 0
            ? marcas.map(m => (
                <li key={m.ID}>{m.ID} - {m.Nombre}</li>
              ))
            : <li>No hay marcas</li>}
        </ul>
      </div>
    </div>
  );
}
