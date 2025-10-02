"use client";

import { useParams } from "next/navigation";
import DynamicForm from "@/components/DynamicForm";

// Forms
import { colorConfig } from "@/lib/forms/color.form";
import { modeloConfig } from "@/lib/forms/modelo.form";
import { marcaConfig } from "@/lib/forms/marca.form";

// Funciones
import { insertarColor, obtenerTodosLosColores } from "@/lib/funciones/color";
import { insertarMarca, obtenerTodasLasMarcas } from "@/lib/funciones/marca";
import { crearModelo, obtenerTodosLosModelos } from "@/lib/funciones/modelo";
import { insertarProveedores, obtenerTodosLosProveedores } from "@/lib/funciones/proveedores";
import { proveedorConfig } from "@/lib/forms/proveedores.from";


export default function ConfiguracionesPage() {
  const { type } = useParams<{ type: 'colores' | 'marca' | 'modelo' | 'proveedores' }>();


  const configMap = {
    colores: {
      form: colorConfig,
      submit: insertarColor,
      getData: obtenerTodosLosColores,
    },
    marca: {
      form: marcaConfig,
      submit: insertarMarca,
      getData: obtenerTodasLasMarcas,
    },
    modelo: {
      form: modeloConfig, // async
      submit: crearModelo,
      getData: obtenerTodosLosModelos,
    },
    proveedores: {
    form: proveedorConfig,
    submit: insertarProveedores,
    getData: obtenerTodosLosProveedores,
  }
  
  } as const;

  const config = configMap[type];

  const handleSubmit = async (data: any) => {
    const result = await config.submit(data);
    console.log("Elemento creado:", result);
  };

  return (
    <div className="container mx-auto p-6">
      <DynamicForm config={config.form} onSubmit={handleSubmit}/>
    </div>
  );
}
