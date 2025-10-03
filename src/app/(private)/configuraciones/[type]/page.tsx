"use client";

import { useParams } from "next/navigation";
import DynamicForm from "@/components/DynamicForm";

// Forms
import { colorConfig } from "@/lib/forms/color.form";
import { modeloConfig } from "@/lib/forms/modelo.form";
import { marcaConfig } from "@/lib/forms/marca.form";
import { clienteConfig } from "@/lib/forms/cliente.form";
import { vehiculoConfig } from "@/lib/forms/vehiculo.form";

// Funciones
import { insertarColor, obtenerTodosLosColores } from "@/lib/funciones/color";
import { insertarMarca, obtenerTodasLasMarcas } from "@/lib/funciones/marca";
import { crearModelo, obtenerTodosLosModelos } from "@/lib/funciones/modelo";
import { insertarProveedores, obtenerTodosLosProveedores } from "@/lib/funciones/proveedores";
import { proveedorConfig } from "@/lib/forms/proveedores.from";
import { insertarClientes, obtenerTodosLosClientes } from "@/lib/funciones/clientes";
import { crearVehiculo, obtenerTodosLosVehiculos } from "@/lib/funciones/vehiculos";


export default function ConfiguracionesPage() {
  const { type } = useParams<{ type: 'colores' | 'marca' | 'modelo' | 'proveedores' | 'cliente' | 'vehiculos' }>();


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
  },
    cliente: {
      form: clienteConfig,
      submit: insertarClientes,
      getData: obtenerTodosLosClientes,
    },
    vehiculos: {
      form: vehiculoConfig, // async
      submit: crearVehiculo,
      getData: obtenerTodosLosVehiculos,
    },
  }
  
  } as const;

  const config = configMap[type];

  const handleSubmit = async (data: any) => {
    // Normalizaciones por tipo
    if (type === 'modelo') {
      if (data?.ID_Marca !== undefined) data.ID_Marca = Number(data.ID_Marca);
    }
    if (type === 'vehiculos') {
      if (data?.ID_Modelo !== undefined) data.ID_Modelo = Number(data.ID_Modelo);
      if (data?.ID_Color !== undefined) data.ID_Color = Number(data.ID_Color);
      if (data?.ID_Estado !== undefined) data.ID_Estado = Number(data.ID_Estado);
      if (data?.ID_Proveedor !== undefined) data.ID_Proveedor = Number(data.ID_Proveedor);
      if (data?.Kilometraje !== undefined) data.Kilometraje = Number(data.Kilometraje);
      if (data?.Precio_De_Compra !== undefined) data.Precio_De_Compra = Number(data.Precio_De_Compra);
      if (data?.Precio_De_Venta !== undefined) data.Precio_De_Venta = Number(data.Precio_De_Venta);
    }
    const result = await config.submit(data);
    console.log("Elemento creado:", result);
  };

  return (
    <div className="container mx-auto p-6">
      <DynamicForm config={config.form} onSubmit={handleSubmit}/>
    </div>
  );
}
