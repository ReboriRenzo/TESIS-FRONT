"use client";

import { useParams } from "next/navigation";
import DynamicForm from "@/components/DynamicForm";
import { useAuth } from "@/context/AuthProvider";
import { useEffect, useState } from "react";
import { obtenerModelosPorMarca } from "@/lib/funciones/modelo";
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
import { crearVehiculo, obtenerTodosLosVehiculos, actualizarVehiculo, obtenerVehiculo } from "@/lib/funciones/vehiculos";
import { DataTable } from "@/components/DataTable";
import { columns as colorColumns } from "@/components/columns/color.columns";
import { columns as providerColumns } from "@/components/columns/provider.columns";
import { columns as brandColumns } from "@/components/columns/brand.columns";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";


export default function ConfiguracionesPage() {
  const { type } = useParams<{ type: 'colores' | 'marca' | 'modelo' | 'proveedores' | 'cliente' | 'vehiculos' | 'usuarios' }>();
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [editFormValues, setEditFormValues] = useState<any>(null);
  const [editFormConfig, setEditFormConfig] = useState<any>(null);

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
  
  // Si el tipo es 'auditoria', la página se maneja en /entidades/auditoria/page.tsx
  if (type === 'auditoria') {
    return null;
  }
  
  // Si el tipo no está en el configMap, mostrar error
  if (!config) {
    return (
      <div className="container mx-auto p-20 max-w-7xl w-full">
        <div className="text-center text-muted-foreground">
          Configuración no encontrada para: {type}
        </div>
      </div>
    );
  }

  useEffect(() => {
    const fetchUserAndData = async () => {
      try {
        setIsLoading(true);
        
        let userRole = null;
        
        // Obtener datos del usuario actual
        if (user?.id) {
          const userData = await obtenerUsuarioPorId(user.id);
          setCurrentUser(userData);
          userRole = userData.role;
        }
        
        // Obtener datos de la entidad
        if (config) {
          let entityData = await config.getData();
          
          // Si es MECANICO y está en la página de vehículos, filtrar solo estado 2 (Apartado Técnico)
          if (type === 'vehiculos' && userRole === 'MECANICO') {
            entityData = entityData.filter((v: any) => v.ID_Estado === 2);
          }
          if (type === 'vehiculos' && userRole === 'GESTOR') {
            entityData = entityData.filter((v: any) => v.ID_Estado === 6 || v.ID_Estado === 1);
          }
          if (type === 'vehiculos' && userRole === 'VENTAS') {
            entityData = entityData.filter((v: any) => v.ID_Estado === 3 || v.ID_Estado === 4);
          }
          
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

  

  

  const handleSubmit = async (formData: any) => {
    try {
      // Normalizaciones por tipo
      if (type === 'modelo') {
        if (formData?.ID_Marca !== undefined) formData.ID_Marca = Number(formData.ID_Marca);
      }
      if (type === 'vehiculos') {
        if (formData?.ID_Modelo !== undefined) formData.ID_Modelo = Number(formData.ID_Modelo);
        if (formData?.ID_Color !== undefined) formData.ID_Color = Number(formData.ID_Color);
        if (formData?.ID_Estado !== undefined) formData.ID_Estado = Number(formData.ID_Estado);
        if (formData?.ID_Proveedor !== undefined) formData.ID_Proveedor = Number(formData.ID_Proveedor);
        if (formData?.Kilometraje !== undefined) formData.Kilometraje = Number(formData.Kilometraje);
        if (formData?.Precio_De_Compra !== undefined) formData.Precio_De_Compra = Number(formData.Precio_De_Compra);
        if (formData?.Precio_De_Venta !== undefined) formData.Precio_De_Venta = Number(formData.Precio_De_Venta);
        
        // Para vehículos, pasar el userId para auditoría
        const result = await config.submit(formData, user?.id);
        if (result) {
          toast.success("Datos guardados correctamente");
          await refreshData();
        } else {
          toast.error("Error al guardar los datos");
        }
        return;
      }
      
      // Para otros tipos, usar el submit normal
      const result = await config.submit(formData);
      if (result) {
        toast.success("Datos guardados correctamente");
        await refreshData();
      } else {
        toast.error("Error al guardar los datos");
      }
    } catch (error: any) {
      console.error("Error al guardar:", error);
      // Mostrar el mensaje de error específico si existe, sino un mensaje genérico
      toast.error(error?.message || "Error al guardar los datos");
    }
  };

  const handleEditSubmit = async (formData: any) => {
    if (!editingVehicle) return;
    
    try {
      // Preparar los datos para la actualización
      const vehicleToUpdate: any = {
        ID: editingVehicle.ID,
        ID_Modelo: Number(formData.ID_Modelo),
        ID_Color: Number(formData.ID_Color),
        ID_Estado: Number(formData.ID_Estado),
        ID_Proveedor: Number(formData.ID_Proveedor),
        Kilometraje: Number(formData.Kilometraje),
        Precio_De_Compra: Number(formData.Precio_De_Compra),
        Precio_De_Venta: Number(formData.Precio_De_Venta),
        Patente: formData.Patente,
        Fecha_De_Ingreso: formData.Fecha_De_Ingreso,
      };
      
      await actualizarVehiculo(vehicleToUpdate);
      toast.success("Vehículo actualizado correctamente");
      setIsEditDialogOpen(false);
      setEditingVehicle(null);
      setEditFormValues(null);
      setEditFormConfig(null);
      await refreshData();
    } catch (error: any) {
      console.error("Error actualizando vehículo:", error);
      toast.error(error.message || "Error al actualizar el vehículo");
    }
  };

  const handleEditVehicle = async (car: any) => {
    console.log("handleEditVehicle llamado con:", car);
    try {
      if (!car || !car.ID) {
        throw new Error("Datos del vehículo inválidos");
      }
      
      // Cargar los datos completos del vehículo
      console.log("Obteniendo vehículo con ID:", car.ID);
      const vehicleData = await obtenerVehiculo(car.ID);
      console.log("Datos del vehículo obtenidos:", vehicleData);
      
      // Obtener la marca del vehículo
      const marcaId = vehicleData.Aut_Modelo?.Aut_Marca?.ID;
      console.log("ID de marca:", marcaId);
      
      // Cargar los modelos de la marca si existe
      let modeloOptions: any[] = [];
      if (marcaId) {
        console.log("Cargando modelos para marca:", marcaId);
        const modelos = await obtenerModelosPorMarca(marcaId);
        modeloOptions = modelos.map(m => ({ label: m.Nombre, value: String(m.ID) }));
        console.log("Modelos cargados:", modeloOptions.length);
      }
      
      // Cargar la configuración del formulario y modificarla para edición
      console.log("Cargando configuración del formulario");
      const baseConfig = await vehiculoConfig();
      
      // Modificar el formulario para edición: habilitar el campo de estado
      const editConfig = {
        ...baseConfig,
        title: "Editar Vehículo",
        submitText: "Actualizar Vehículo",
        fields: baseConfig.fields.map(field => {
          if (field.name === "ID_Estado") {
            return { ...field, disabled: false }; // Habilitar estado en edición
          }
          if (field.name === "ID_Modelo" && marcaId && modeloOptions.length > 0) {
            // Quitar dependsOn y loadOptions cuando se edita, usar opciones precargadas
            const { dependsOn, loadOptions, ...fieldWithoutDeps } = field;
            return { ...fieldWithoutDeps, options: modeloOptions }; // Pre-cargar modelos
          }
          return field;
        })
      };
      
      // Preparar los valores para el formulario
      const formValues: any = {
        ID_Marca: marcaId ? String(marcaId) : '',
        ID_Modelo: String(vehicleData.ID_Modelo),
        Patente: vehicleData.Patente,
        Kilometraje: vehicleData.Kilometraje,
        Precio_De_Compra: vehicleData.Precio_De_Compra,
        Precio_De_Venta: vehicleData.Precio_De_Venta,
        ID_Estado: String(vehicleData.ID_Estado),
        ID_Color: String(vehicleData.ID_Color),
        ID_Proveedor: String(vehicleData.ID_Proveedor),
      };
      
      // Convertir la fecha a año de forma segura (sin problemas de zona horaria)
      if (vehicleData.Fecha_De_Ingreso) {
        // Si es un string ISO, extraer el año directamente del string
        if (typeof vehicleData.Fecha_De_Ingreso === 'string') {
          const fechaStr = vehicleData.Fecha_De_Ingreso;
          // Intentar extraer el año del string (formato: YYYY-MM-DD o YYYY-MM-DDTHH:mm:ss)
          const yearMatch = fechaStr.match(/^(\d{4})/);
          if (yearMatch) {
            formValues.Año_Ingreso = yearMatch[1];
          } else {
            // Fallback: usar Date pero con UTC para evitar problemas de zona horaria
            const fecha = new Date(fechaStr);
            formValues.Año_Ingreso = String(fecha.getUTCFullYear());
          }
        } else if (vehicleData.Fecha_De_Ingreso instanceof Date) {
          formValues.Año_Ingreso = String(vehicleData.Fecha_De_Ingreso.getUTCFullYear());
        }
      }
      
      console.log("Valores del formulario preparados:", formValues);
      console.log("Configuración del formulario preparada:", editConfig);
      
      setEditingVehicle(vehicleData);
      setEditFormValues(formValues);
      setEditFormConfig(editConfig);
      console.log("Abriendo diálogo de edición");
      setIsEditDialogOpen(true);
      console.log("Estado isEditDialogOpen debería ser true ahora");
    } catch (error: any) {
      console.error("Error cargando vehículo:", error);
      console.error("Stack trace:", error.stack);
      toast.error(error.message || "Error al cargar el vehículo");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-20 max-w-7xl w-full">
        <div className="animate-pulse">Cargando...</div>
      </div>
    );
  }

  // Los mecánicos no pueden crear vehículos ni editar
  // Determinar si el usuario puede crear entidades
  // VENTAS no puede crear: vehiculos, colores, marca, modelo
  const canCreate = currentUser?.role && 
                    config.canCreate && 
                    config.canCreate.includes(currentUser.role) &&
                    currentUser.role !== 'MECANICO' &&
                    currentUser.role !== 'GESTOR' &&
                    !(currentUser.role === 'VENTAS' && (type === 'vehiculos' || type === 'colores' || type === 'marca' || type === 'modelo'));
  
  // Los mecánicos no pueden editar vehículos
  const canEdit = type === 'vehiculos' ? (currentUser?.role !== 'MECANICO' && currentUser?.role !== 'GESTOR') : true;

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
            columns={
              type === 'usuarios' 
                ? config.columns(undefined, undefined, refreshData, user?.id) 
                : type === 'vehiculos'
                ? config.columns(canEdit ? handleEditVehicle : undefined, currentUser?.role)
                : config.columns()
            } 
            data={data} 
            searchKey={config.searchKey}
          />
        )
      }

      {/* Diálogo de edición para vehículos */}
      {type === 'vehiculos' && (
        <>
          {console.log("Renderizando diálogo, type:", type, "isEditDialogOpen:", isEditDialogOpen)}
          <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
            console.log("Dialog onOpenChange llamado con:", open, "type:", type);
            setIsEditDialogOpen(open);
            if (!open) {
              setEditingVehicle(null);
              setEditFormValues(null);
              setEditFormConfig(null);
            }
          }}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Editar Vehículo</DialogTitle>
              </DialogHeader>
              {editFormValues && editFormConfig ? (
                <DynamicForm 
                  config={editFormConfig}
                  onSubmit={handleEditSubmit} 
                  columns={config?.formColumns || 2}
                  defaultValues={editFormValues}
                />
              ) : (
                <div className="p-4">
                  <p className="text-muted-foreground">
                    {!editFormValues && !editFormConfig 
                      ? "Cargando datos del vehículo..." 
                      : !editFormValues 
                      ? "Error: No se pudieron cargar los valores del formulario"
                      : "Error: No se pudo cargar la configuración del formulario"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Estado: isEditDialogOpen={String(isEditDialogOpen)}, 
                    editFormValues={String(!!editFormValues)}, 
                    editFormConfig={String(!!editFormConfig)}
                  </p>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
