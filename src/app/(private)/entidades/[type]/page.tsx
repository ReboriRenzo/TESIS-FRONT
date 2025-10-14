"use client";

import { useParams } from "next/navigation";
import DynamicForm from "@/components/DynamicForm";
import { useAuth } from "@/context/AuthProvider";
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
import { DataTable } from "@/components/DataTable";
import { columns as colorColumns } from "@/components/columns/color.columns";
import { columns as providerColumns } from "@/components/columns/provider.columns";
import { columns as brandColumns } from "@/components/columns/brand.columns";
import { useEffect, useState } from "react";
import { columns as clientColumns } from "@/components/columns/client.columns";
import { columns as carColumns } from "@/components/columns/car.columns";
import { columns as modelColumns } from "@/components/columns/model.columns";
import { columns as userColumns } from "@/components/columns/users.columns";
import { insertarUsuarios, obtenerTodosLosUsuarios, probarLoginUsuario, obtenerUsuarioPorId } from "@/lib/funciones/users";
import { userConfig } from "@/lib/forms/user.form";
import { User } from "@/lib/interfaces/user";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { toast, useSonner } from "sonner";


export default function ConfiguracionesPage() {
  const { type } = useParams<{ type: 'colores' | 'marca' | 'modelo' | 'proveedores' | 'cliente' | 'vehiculos' | 'usuarios' }>();
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = async () => {
    if (config) {
      const newData = await config.getData();
      setData(newData);
    }
  };

  const configMap = {
    colores: {
      form: colorConfig,
      submit: insertarColor,
      getData: obtenerTodosLosColores,
      formColumns: 1,
      columns: colorColumns,
      canCreate: ["ADMIN", "VENTAS"],
      searchKey: "Nombre",
    },
    marca: {
      form: marcaConfig,
      submit: insertarMarca,
      getData: obtenerTodasLasMarcas,
      formColumns: 1,
      columns: brandColumns,
      canCreate: ["ADMIN", "VENTAS"],
      searchKey: "Nombre",
    },
    modelo: {
      form: modeloConfig, // async
      submit: crearModelo,
      getData: obtenerTodosLosModelos,
      formColumns: 3,
      columns: modelColumns,
      canCreate: ["ADMIN", "VENTAS"],
      searchKey: "Nombre",
    },
    proveedores: {
    form: proveedorConfig,
    submit: insertarProveedores,
    getData: obtenerTodosLosProveedores,
    formColumns: 2,
    columns: providerColumns,
    canCreate: ["ADMIN", "VENTAS"],
    searchKey: "Nombre",
  },
    cliente: {
      form: clienteConfig,
      submit: insertarClientes,
      getData: obtenerTodosLosClientes,
      formColumns: 2,
      columns: clientColumns,
      canCreate: ["ADMIN", "VENTAS"],
      searchKey: "Nombre",
    },
    vehiculos: {
      form: vehiculoConfig, // async
      submit: crearVehiculo,
      getData: obtenerTodosLosVehiculos,
      formColumns: 2,
      columns: carColumns,
      canCreate: ["ADMIN", "VENTAS"],
      searchKey: "Patente",
    },
    usuarios: {
      form: userConfig,
      submit: insertarUsuarios,
      getData: obtenerTodosLosUsuarios,
      formColumns: 2,
      columns: userColumns,
      canCreate: ["ADMIN", "RRHH"],
      searchKey: "name",
    },
  };
  const config = configMap[type];

  useEffect(() => {
    const fetchUserAndData = async () => {
      try {
        setIsLoading(true);
        
        // Obtener datos del usuario actual
        if (user?.id) {
          const userData = await obtenerUsuarioPorId(user.id);
          setCurrentUser(userData);
        }
        
        // Obtener datos de la entidad
        if (config) {
          const entityData = await config.getData();
          setData(entityData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserAndData();
  }, [user?.id, type]);

  

  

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
    if (result) {
      toast.success("Datos guardados correctamente");
      await refreshData();
    } else {
      toast.error("Error al guardar los datos");
    }
    
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-20 max-w-7xl w-full">
        <div className="animate-pulse">Cargando...</div>
      </div>
    );
  }

  const canCreate = currentUser?.role && config.canCreate && config.canCreate.includes(currentUser.role);

  return (
    <div className="container mx-auto p-20 max-w-7xl w-full space-y-5">
      {
        canCreate && (
          <Accordion type="single" collapsible>
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-md font-bold bg-neutral-200 p-3 mb-5 border-neutral-300">Formulario de {type}</AccordionTrigger>
              <AccordionContent>
                <DynamicForm config={config.form} onSubmit={handleSubmit} columns={config.formColumns}/>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )
      }
      
      {
        config.columns && data.length > 0 && (
          <DataTable 
            columns={type === 'usuarios' ? config.columns(undefined, undefined, refreshData) : config.columns()} 
            data={data} 
            searchKey={config.searchKey}
          />
        )
      }
    </div>
  );
}
