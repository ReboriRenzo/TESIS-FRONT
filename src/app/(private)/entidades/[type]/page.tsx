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
import { insertarColor, obtenerTodosLosColores, actualizarColor, eliminarColor, obtenerColor } from "@/lib/funciones/color";
import { insertarMarca, obtenerTodasLasMarcas, actualizarMarca, eliminarMarca, obtenerMarca } from "@/lib/funciones/marca";
import { crearModelo, obtenerTodosLosModelos, obtenerModelo, actualizarModelo } from "@/lib/funciones/modelo";
import { insertarProveedores, obtenerTodosLosProveedores, actualizarProveedor, eliminarProveedor, obtenerProveedor } from "@/lib/funciones/proveedores";
import { proveedorConfig } from "@/lib/forms/proveedores.from";
import { insertarClientes, obtenerTodosLosClientes, obtenerCliente, actualizarCliente, eliminarCliente } from "@/lib/funciones/clientes";
import { crearVehiculo, obtenerTodosLosVehiculos, actualizarVehiculo, obtenerVehiculo } from "@/lib/funciones/vehiculos";
import { DataTable } from "@/components/DataTable";
import { columns as colorColumns } from "@/components/columns/color.columns";
import { columns as providerColumns } from "@/components/columns/provider.columns";
import { columns as brandColumns } from "@/components/columns/brand.columns";
import { columns as clientColumns } from "@/components/columns/client.columns";
import { columns as carColumns } from "@/components/columns/car.columns";
import { columns as modelColumns } from "@/components/columns/model.columns";
import { columns as userColumns } from "@/components/columns/users.columns";
import { insertarUsuarios, obtenerTodosLosUsuarios, probarLoginUsuario, obtenerUsuarioPorId, actualizarUsuario } from "@/lib/funciones/users";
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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import AlvearLogo from "@/components/AlvearLogo";


export default function ConfiguracionesPage() {
  const { type } = useParams<{ type: 'colores' | 'marca' | 'modelo' | 'proveedores' | 'cliente' | 'vehiculos' | 'usuarios' }>();
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [editingColor, setEditingColor] = useState<any>(null);
  const [editingModel, setEditingModel] = useState<any>(null);
  const [editingBrand, setEditingBrand] = useState<any>(null);
  const [editingProvider, setEditingProvider] = useState<any>(null);
  const [editingCliente, setEditingCliente] = useState<any>(null);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [viewingModel, setViewingModel] = useState<any>(null);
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
        <div className="text-center dark:text-gray-300 text-gray-600">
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

  // Handlers para colores
  const handleEditColor = async (color: any) => {
    try {
      if (!color || !color.ID) {
        throw new Error("Datos del color inválidos");
      }
      
      const colorData = await obtenerColor(Number(color.ID));
      
      // colorConfig es un objeto, no una función
      const baseConfig = colorConfig;
      const editConfig = {
        ...baseConfig,
        title: "Editar Color",
        submitText: "Actualizar Color",
      };
      
      const formValues = {
        Nombre: colorData.Nombre,
      };
      
      setEditingColor(colorData);
      setEditFormValues(formValues);
      setEditFormConfig(editConfig);
      setIsEditDialogOpen(true);
    } catch (error: any) {
      console.error("Error cargando color:", error);
      toast.error(error.message || "Error al cargar el color");
    }
  };

  const handleEditColorSubmit = async (formData: any) => {
    if (!editingColor) return;
    
    try {
      await actualizarColor(Number(editingColor.ID), { Nombre: formData.Nombre });
      toast.success("Color actualizado correctamente");
      setIsEditDialogOpen(false);
      setEditingColor(null);
      setEditFormValues(null);
      setEditFormConfig(null);
      await refreshData();
    } catch (error: any) {
      console.error("Error actualizando color:", error);
      toast.error(error.message || "Error al actualizar el color");
    }
  };

  const handleDeleteColor = async (color: any) => {
    if (!color || !color.ID) {
      toast.error("Datos del color inválidos");
      return;
    }

    if (!confirm(`¿Estás seguro de que deseas eliminar el color "${color.Nombre}"?`)) {
      return;
    }

    try {
      await eliminarColor(Number(color.ID));
      toast.success("Color eliminado correctamente");
      await refreshData();
    } catch (error: any) {
      console.error("Error eliminando color:", error);
      
      // Manejar error de foreign key constraint
      if (error.message?.includes("foreign key constraint") || 
          error.message?.includes("violates foreign key")) {
        toast.error(`No se puede eliminar el color "${color.Nombre}" porque está siendo utilizado por uno o más vehículos.`);
      } else {
        toast.error(error.message || "Error al eliminar el color");
      }
    }
  };

  // Handlers para marcas
  const handleEditBrand = async (brand: any) => {
    try {
      if (!brand || !brand.ID) {
        throw new Error("Datos de la marca inválidos");
      }
      
      const brandData = await obtenerMarca(Number(brand.ID));
      
      const baseConfig = await marcaConfig();
      const editConfig = {
        ...baseConfig,
        title: "Editar Marca",
        submitText: "Actualizar Marca",
      };
      
      const formValues = {
        Nombre: brandData.Nombre,
      };
      
      setEditingBrand(brandData);
      setEditFormValues(formValues);
      setEditFormConfig(editConfig);
      setIsEditDialogOpen(true);
    } catch (error: any) {
      console.error("Error cargando marca:", error);
      toast.error(error.message || "Error al cargar la marca");
    }
  };

  const handleEditBrandSubmit = async (formData: any) => {
    if (!editingBrand) return;
    
    try {
      await actualizarMarca(Number(editingBrand.ID), { Nombre: formData.Nombre });
      toast.success("Marca actualizada correctamente");
      setIsEditDialogOpen(false);
      setEditingBrand(null);
      setEditFormValues(null);
      setEditFormConfig(null);
      await refreshData();
    } catch (error: any) {
      console.error("Error actualizando marca:", error);
      toast.error(error.message || "Error al actualizar la marca");
    }
  };

  const handleDeleteBrand = async (brand: any) => {
    if (!brand || !brand.ID) {
      toast.error("Datos de la marca inválidos");
      return;
    }

    if (!confirm(`¿Estás seguro de que deseas eliminar la marca "${brand.Nombre}"?`)) {
      return;
    }

    try {
      await eliminarMarca(Number(brand.ID));
      toast.success("Marca eliminada correctamente");
      await refreshData();
    } catch (error: any) {
      console.error("Error eliminando marca:", error);
      
      // Manejar error de foreign key constraint
      if (error.message?.includes("foreign key constraint") || 
          error.message?.includes("violates foreign key")) {
        toast.error(`No se puede eliminar la marca "${brand.Nombre}" porque está siendo utilizada por uno o más modelos.`);
      } else {
        toast.error(error.message || "Error al eliminar la marca");
      }
    }
  };

  // Handlers para proveedores
  const handleEditProvider = async (provider: any) => {
    try {
      if (!provider || !provider.ID) {
        throw new Error("Datos del proveedor inválidos");
      }
      
      const providerData = await obtenerProveedor(Number(provider.ID));
      
      const baseConfig = proveedorConfig;
      const editConfig = {
        ...baseConfig,
        title: "Editar Proveedor",
        submitText: "Actualizar Proveedor",
      };
      
      const formValues = {
        Nombre: providerData.Nombre,
        Telefono: providerData.Telefono,
        Direccion: providerData.Direccion,
        Email: providerData.Email,
      };
      
      setEditingProvider(providerData);
      setEditFormValues(formValues);
      setEditFormConfig(editConfig);
      setIsEditDialogOpen(true);
    } catch (error: any) {
      console.error("Error cargando proveedor:", error);
      toast.error(error.message || "Error al cargar el proveedor");
    }
  };

  const handleEditProviderSubmit = async (formData: any) => {
    if (!editingProvider) return;
    
    try {
      await actualizarProveedor(Number(editingProvider.ID), {
        Nombre: formData.Nombre,
        Telefono: formData.Telefono,
        Direccion: formData.Direccion,
        Email: formData.Email,
      });
      toast.success("Proveedor actualizado correctamente");
      setIsEditDialogOpen(false);
      setEditingProvider(null);
      setEditFormValues(null);
      setEditFormConfig(null);
      await refreshData();
    } catch (error: any) {
      console.error("Error actualizando proveedor:", error);
      toast.error(error.message || "Error al actualizar el proveedor");
    }
  };

  // Handlers para usuarios
  const handleEditUser = async (userToEdit: any) => {
    try {
      if (!userToEdit || !userToEdit.id) {
        throw new Error("Datos del usuario inválidos");
      }
      
      const userData = await obtenerUsuarioPorId(userToEdit.id);
      
      const baseConfig = userConfig;
      const editConfig = {
        ...baseConfig,
        title: "Editar Usuario",
        submitText: "Actualizar Usuario",
        // Remover el campo de contraseña en edición
        fields: baseConfig.fields.filter((field: any) => field.name !== "password"),
        schema: baseConfig.schema.omit({ password: true }),
      };
      
      const formValues = {
        name: userData.name,
        lastname: userData.lastname,
        email: userData.email,
        role: userData.role,
      };
      
      setEditingUser(userData);
      setEditFormValues(formValues);
      setEditFormConfig(editConfig);
      setIsEditDialogOpen(true);
    } catch (error: any) {
      console.error("Error cargando usuario:", error);
      toast.error(error.message || "Error al cargar el usuario");
    }
  };

  const handleEditUserSubmit = async (formData: any) => {
    if (!editingUser) return;
    
    try {
      await actualizarUsuario(
        editingUser.id,
        {
          name: formData.name,
          lastname: formData.lastname,
          email: formData.email,
          role: formData.role,
        },
        user?.id
      );
      toast.success("Usuario actualizado correctamente");
      setIsEditDialogOpen(false);
      setEditingUser(null);
      setEditFormValues(null);
      setEditFormConfig(null);
      await refreshData();
    } catch (error: any) {
      console.error("Error actualizando usuario:", error);
      toast.error(error.message || "Error al actualizar el usuario");
    }
  };

  const handleDeleteProvider = async (provider: any) => {
    if (!provider || !provider.ID) {
      toast.error("Datos del proveedor inválidos");
      return;
    }

    if (!confirm(`¿Estás seguro de que deseas eliminar el proveedor "${provider.Nombre}"?`)) {
      return;
    }

    try {
      await eliminarProveedor(Number(provider.ID));
      toast.success("Proveedor eliminado correctamente");
      await refreshData();
    } catch (error: any) {
      console.error("Error eliminando proveedor:", error);
      
      // Manejar error de foreign key constraint
      if (error.message?.includes("foreign key constraint") || 
          error.message?.includes("violates foreign key")) {
        toast.error(`No se puede eliminar el proveedor "${provider.Nombre}" porque está siendo utilizado por uno o más vehículos.`);
      } else {
        toast.error(error.message || "Error al eliminar el proveedor");
      }
    }
  };

  // Handlers para clientes
  const handleEditCliente = async (cliente: any) => {
    try {
      if (!cliente || !cliente.ID) {
        throw new Error("Datos del cliente inválidos");
      }
      
      const clienteData = await obtenerCliente(Number(cliente.ID));
      
      const baseConfig = clienteConfig;
      const editConfig = {
        ...baseConfig,
        title: "Editar Cliente",
        submitText: "Actualizar Cliente",
      };
      
      const formValues = {
        Nombre: clienteData.Nombre,
        Apellido: clienteData.Apellido,
        DNI: clienteData.DNI,
        Telefono: clienteData.Telefono,
        Direccion: clienteData.Direccion,
        Email: clienteData.Email,
      };
      
      setEditingCliente(clienteData);
      setEditFormValues(formValues);
      setEditFormConfig(editConfig);
      setIsEditDialogOpen(true);
    } catch (error: any) {
      console.error("Error cargando cliente:", error);
      toast.error(error.message || "Error al cargar el cliente");
    }
  };

  const handleEditClienteSubmit = async (formData: any) => {
    if (!editingCliente) return;
    
    try {
      await actualizarCliente(Number(editingCliente.ID), {
        Nombre: formData.Nombre,
        Apellido: formData.Apellido,
        DNI: formData.DNI,
        Telefono: formData.Telefono,
        Direccion: formData.Direccion,
        Email: formData.Email,
      });
      toast.success("Cliente actualizado correctamente");
      setIsEditDialogOpen(false);
      setEditingCliente(null);
      setEditFormValues(null);
      setEditFormConfig(null);
      await refreshData();
    } catch (error: any) {
      console.error("Error actualizando cliente:", error);
      toast.error(error.message || "Error al actualizar el cliente");
    }
  };

  const handleDeleteCliente = async (cliente: any) => {
    if (!cliente || !cliente.ID) {
      toast.error("Datos del cliente inválidos");
      return;
    }

    try {
      await eliminarCliente(Number(cliente.ID));
      toast.success("Cliente eliminado correctamente");
      await refreshData();
    } catch (error: any) {
      console.error("Error eliminando cliente:", error);
      
      // Manejar error de foreign key constraint
      if (error.message?.includes("foreign key constraint") || 
          error.message?.includes("violates foreign key") ||
          error.message?.includes("siendo utilizado")) {
        toast.error(error.message || `No se puede eliminar el cliente "${cliente.Nombre} ${cliente.Apellido}" porque está siendo utilizado en una o más citas o ventas.`);
      } else {
        toast.error(error.message || "Error al eliminar el cliente");
      }
    }
  };

  // Handlers para modelos
  const handleViewModel = async (model: any) => {
    try {
      if (!model || !model.ID) {
        throw new Error("Datos del modelo inválidos");
      }
      
      const modelData = await obtenerModelo(Number(model.ID));
      setViewingModel(modelData);
      setIsViewDialogOpen(true);
    } catch (error: any) {
      console.error("Error cargando modelo:", error);
      toast.error(error.message || "Error al cargar el modelo");
    }
  };

  const handleEditModel = async (model: any) => {
    try {
      if (!model || !model.ID) {
        throw new Error("Datos del modelo inválidos");
      }
      
      const modelData = await obtenerModelo(Number(model.ID));
      
      // Obtener el año de forma segura
      let año: number;
      if (typeof modelData.Año === 'string') {
        const fecha = new Date(modelData.Año);
        año = fecha.getUTCFullYear();
      } else if (modelData.Año instanceof Date) {
        año = modelData.Año.getUTCFullYear();
      } else {
        const fecha = new Date(modelData.Año);
        año = fecha.getUTCFullYear();
      }
      
      const baseConfig = await modeloConfig();
      const editConfig = {
        ...baseConfig,
        title: "Editar Modelo",
        submitText: "Actualizar Modelo",
      };
      
      const formValues = {
        Nombre: modelData.Nombre,
        Año: String(año),
        ID_Marca: String(modelData.ID_Marca),
        Transmision: modelData.Transmision ? "true" : "false",
        Tipo_Motor: modelData.Tipo_Motor ? "true" : "false",
        Cilindrada: modelData.Cilindrada,
        Frenos_Delanteros: modelData.Frenos_Delanteros ? "true" : "false",
        Frenos_Traseros: modelData.Frenos_Traseros ? "true" : "false",
        Suspencion_Delantera: modelData.Suspencion_Delantera ? "true" : "false",
        Suspencion_Trasera: modelData.Suspencion_Trasera ? "true" : "false",
        Capacidad_Tanque_Litros: modelData.Capacidad_Tanque_Litros,
        Cantidad_Puertas: modelData.Cantidad_Puertas,
        Traccion: modelData.Traccion ? "true" : "false",
      };
      
      setEditingModel(modelData);
      setEditFormValues(formValues);
      setEditFormConfig(editConfig);
      setIsEditDialogOpen(true);
    } catch (error: any) {
      console.error("Error cargando modelo:", error);
      toast.error(error.message || "Error al cargar el modelo");
    }
  };

  const handleEditModelSubmit = async (formData: any) => {
    if (!editingModel) return;
    
    try {
      const modelToUpdate: any = {
        ID: editingModel.ID,
        Nombre: formData.Nombre,
        Año: formData.Año, // Ya viene como Date del schema
        ID_Marca: Number(formData.ID_Marca),
        Transmision: formData.Transmision,
        Tipo_Motor: formData.Tipo_Motor,
        Cilindrada: formData.Cilindrada,
        Frenos_Delanteros: formData.Frenos_Delanteros,
        Frenos_Traseros: formData.Frenos_Traseros,
        Suspencion_Delantera: formData.Suspencion_Delantera,
        Suspencion_Trasera: formData.Suspencion_Trasera,
        Capacidad_Tanque_Litros: formData.Capacidad_Tanque_Litros,
        Cantidad_Puertas: formData.Cantidad_Puertas,
        Traccion: formData.Traccion,
      };
      
      await actualizarModelo(modelToUpdate);
      toast.success("Modelo actualizado correctamente");
      setIsEditDialogOpen(false);
      setEditingModel(null);
      setEditFormValues(null);
      setEditFormConfig(null);
      await refreshData();
    } catch (error: any) {
      console.error("Error actualizando modelo:", error);
      toast.error(error.message || "Error al actualizar el modelo");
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
  const canCreate = currentUser?.role && 
                    config.canCreate && 
                    config.canCreate.includes(currentUser.role) &&
                    currentUser.role !== 'MECANICO' &&
                    currentUser.role !== 'GESTOR';
  
  // Los mecánicos no pueden editar vehículos
  const canEdit = type === 'vehiculos' ? (currentUser?.role !== 'MECANICO' && currentUser?.role !== 'GESTOR') : true;

  // Títulos amigables para cada tipo
  const typeTitles: Record<string, string> = {
    colores: "Colores",
    marca: "Marcas",
    modelo: "Modelos",
    proveedores: "Proveedores",
    cliente: "Clientes",
    vehiculos: "Vehículos",
    usuarios: "Usuarios",
  };

  const pageTitle = typeTitles[type] || type;

  // Calcular stock de vehículos (excluyendo vendidos - estado 5)
  const stockVehiculos = type === 'vehiculos' ? data.filter((v: any) => v.ID_Estado !== 5).length : null;
  const totalVehiculos = type === 'vehiculos' ? data.length : null;

  // Títulos personalizados con "de Alvear"
  const titlesWithAlvear: Record<string, string> = {
    colores: "Colores de Alvear",
    marca: "Marcas de Alvear",
    modelo: "Modelos de Alvear",
    proveedores: "Proveedores de Alvear",
    cliente: "Clientes de Alvear",
    vehiculos: "Vehículos de Alvear",
    usuarios: "Usuarios de Alvear",
  };

  const displayTitle = titlesWithAlvear[type] || `Formulario de ${pageTitle}`;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="w-full space-y-6">
        {/* Header de la página */}
        <div className="flex flex-col gap-6 pb-6 border-b dark:border-gray-700 border-gray-200">
        {/* Logo y título */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center">
              <AlvearLogo className="scale-125" />
            </div>
            <div>
              <h1 className="text-3xl font-bold dark:text-white text-gray-900">{displayTitle}</h1>
              <p className="text-sm dark:text-gray-400 text-gray-600 mt-1">
                {canCreate 
                  ? type === 'vehiculos' 
                    ? "Crea y gestiona el inventario de vehículos"
                    : `Crea y gestiona los registros de ${pageTitle.toLowerCase()}`
                  : type === 'vehiculos'
                    ? "Visualiza el inventario de vehículos"
                    : `Visualiza los registros de ${pageTitle.toLowerCase()}`
                }
              </p>
            </div>
          </div>
          {/* Información de stock solo para vehículos */}
          {type === 'vehiculos' && stockVehiculos !== null && totalVehiculos !== null && (
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold dark:text-white text-gray-900">{stockVehiculos}</div>
                <div className="text-xs dark:text-gray-400 text-gray-600">En Stock</div>
              </div>
              <div className="h-12 w-px dark:bg-gray-700 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-2xl font-bold dark:text-white text-gray-900">{totalVehiculos}</div>
                <div className="text-xs dark:text-gray-400 text-gray-600">Total Vehículos</div>
              </div>
            </div>
          )}
          {/* Contador de registros para otros tipos */}
          {type !== 'vehiculos' && data.length > 0 && (
            <div className="text-center">
              <div className="text-2xl font-bold dark:text-white text-gray-900">{data.length}</div>
              <div className="text-xs dark:text-gray-400 text-gray-600">Total {pageTitle}</div>
            </div>
          )}
        </div>
      </div>

      {/* Formulario de creación */}
      {
        canCreate && (
          <div className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200 rounded-lg shadow-sm border">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1" className="border-0">
                <AccordionTrigger className="px-6 py-4 hover:no-underline dark:hover:bg-gray-700/50 hover:bg-gray-50 rounded-t-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg dark:bg-red-600 bg-gray-900 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">+</span>
                    </div>
                    <div className="text-left">
                      <h2 className="text-lg font-semibold dark:text-white text-gray-900">
                        Crear nuevo {type === 'colores' ? 'color' : type === 'marca' ? 'marca' : type === 'modelo' ? 'modelo' : type === 'proveedores' ? 'proveedor' : type === 'cliente' ? 'cliente' : type === 'vehiculos' ? 'vehículo' : 'usuario'}
                      </h2>
                      <p className="text-xs dark:text-gray-400 text-gray-600">
                        Completa el formulario para agregar un nuevo registro
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-4">
                  <div className="dark:bg-gray-700/30 bg-gray-50 rounded-lg p-6 border dark:border-gray-600 border-gray-200">
                    <DynamicForm 
                      config={config.form} 
                      onSubmit={handleSubmit} 
                      columns={config.formColumns}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        )
      }
      
      {/* Tabla de datos */}
      <div className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200 rounded-lg shadow-sm border overflow-hidden">
        {config.columns && data.length > 0 ? (
          <DataTable 
            columns={
              type === 'usuarios' 
                ? config.columns(undefined, undefined, refreshData, user?.id, handleEditUser) 
                : type === 'vehiculos'
                ? config.columns(canEdit ? handleEditVehicle : undefined, currentUser?.role)
                : type === 'colores'
                ? config.columns(handleEditColor, handleDeleteColor)
                : type === 'modelo'
                ? config.columns(handleEditModel, handleViewModel)
                : type === 'marca'
                ? config.columns(handleEditBrand, handleDeleteBrand)
                : type === 'proveedores'
                ? config.columns(handleEditProvider, handleDeleteProvider)
                : type === 'cliente'
                ? config.columns(handleEditCliente, handleDeleteCliente)
                : config.columns()
            } 
            data={data} 
            searchKey={config.searchKey}
          />
        ) : (
          <div className="p-12 text-center">
            <div className="dark:text-gray-400 text-gray-500">
              <p className="text-lg font-medium mb-2">No hay registros disponibles</p>
              <p className="text-sm">
                {canCreate 
                  ? `Comienza creando tu primer ${type === 'colores' ? 'color' : type === 'marca' ? 'marca' : type === 'modelo' ? 'modelo' : type === 'proveedores' ? 'proveedor' : type === 'cliente' ? 'cliente' : type === 'vehiculos' ? 'vehículo' : 'usuario'}`
                  : "No hay datos para mostrar en este momento"
                }
              </p>
            </div>
          </div>
        )}
      </div>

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
                <p className="dark:text-gray-300 text-gray-600">
                  {!editFormValues && !editFormConfig 
                    ? "Cargando datos del vehículo..." 
                    : !editFormValues 
                    ? "Error: No se pudieron cargar los valores del formulario"
                    : "Error: No se pudo cargar la configuración del formulario"}
                </p>
                <p className="text-xs dark:text-gray-400 text-gray-500 mt-2">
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

      {/* Diálogo de edición para colores */}
      {type === 'colores' && (
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setEditingColor(null);
            setEditFormValues(null);
            setEditFormConfig(null);
          }
        }}>
          <DialogContent className="max-w-lg dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
            <DialogHeader className="pb-4 border-b dark:border-gray-700 border-gray-200">
              <DialogTitle className="text-2xl font-bold dark:text-white text-gray-900">Editar Color</DialogTitle>
              <p className="text-sm dark:text-gray-400 text-gray-600 mt-1">Modifica los datos del color seleccionado</p>
            </DialogHeader>
            <div className="pt-4">
              {editFormValues && editFormConfig ? (
                <div className="dark:bg-gray-700/30 bg-gray-50 rounded-lg p-4 border dark:border-gray-600 border-gray-200">
                  <DynamicForm 
                    config={editFormConfig}
                    onSubmit={handleEditColorSubmit} 
                    columns={config?.formColumns || 1}
                    defaultValues={editFormValues}
                  />
                </div>
              ) : (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="dark:text-gray-300 text-gray-600">Cargando datos del color...</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Diálogo de edición para marcas */}
      {type === 'marca' && (
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setEditingBrand(null);
            setEditFormValues(null);
            setEditFormConfig(null);
          }
        }}>
          <DialogContent className="max-w-lg dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
            <DialogHeader className="pb-4 border-b dark:border-gray-700 border-gray-200">
              <DialogTitle className="text-2xl font-bold dark:text-white text-gray-900">Editar Marca</DialogTitle>
              <p className="text-sm dark:text-gray-400 text-gray-600 mt-1">Modifica los datos de la marca seleccionada</p>
            </DialogHeader>
            <div className="pt-4">
              {editFormValues && editFormConfig ? (
                <div className="dark:bg-gray-700/30 bg-gray-50 rounded-lg p-4 border dark:border-gray-600 border-gray-200">
                  <DynamicForm 
                    config={editFormConfig}
                    onSubmit={handleEditBrandSubmit} 
                    columns={config?.formColumns || 1}
                    defaultValues={editFormValues}
                  />
                </div>
              ) : (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="dark:text-gray-300 text-gray-600">Cargando datos de la marca...</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Diálogo de edición para usuarios */}
      {type === 'usuarios' && (
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setEditingUser(null);
            setEditFormValues(null);
            setEditFormConfig(null);
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Usuario</DialogTitle>
            </DialogHeader>
            {editFormValues && editFormConfig ? (
              <DynamicForm 
                config={editFormConfig}
                onSubmit={handleEditUserSubmit} 
                columns={config?.formColumns || 2}
                defaultValues={editFormValues}
              />
            ) : (
              <div className="p-4">
                <p className="dark:text-gray-300 text-gray-600">Cargando datos del usuario...</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Diálogo de edición para proveedores */}
      {type === 'proveedores' && (
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setEditingProvider(null);
            setEditFormValues(null);
            setEditFormConfig(null);
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Proveedor</DialogTitle>
            </DialogHeader>
            {editFormValues && editFormConfig ? (
              <DynamicForm 
                config={editFormConfig}
                onSubmit={handleEditProviderSubmit} 
                columns={config?.formColumns || 2}
                defaultValues={editFormValues}
              />
            ) : (
              <div className="p-4">
                <p className="dark:text-gray-300 text-gray-600">Cargando datos del proveedor...</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Diálogo de edición para clientes */}
      {type === 'cliente' && (
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setEditingCliente(null);
            setEditFormValues(null);
            setEditFormConfig(null);
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Cliente</DialogTitle>
            </DialogHeader>
            {editFormValues && editFormConfig ? (
              <DynamicForm 
                config={editFormConfig}
                onSubmit={handleEditClienteSubmit} 
                columns={config?.formColumns || 2}
                defaultValues={editFormValues}
              />
            ) : (
              <div className="p-4">
                <p className="dark:text-gray-300 text-gray-600">Cargando datos del cliente...</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Diálogo de visualización para modelos */}
      {type === 'modelo' && (
        <Dialog open={isViewDialogOpen} onOpenChange={(open) => {
          setIsViewDialogOpen(open);
          if (!open) {
            setViewingModel(null);
          }
        }}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detalles del Modelo</DialogTitle>
            </DialogHeader>
            {viewingModel ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Nombre</Label>
                    <p className="text-base font-semibold dark:text-white text-gray-900">{viewingModel.Nombre}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Año</Label>
                    <p className="text-base dark:text-white text-gray-900">
                      {viewingModel.Año ? (() => {
                        let año: number;
                        if (typeof viewingModel.Año === 'string') {
                          const fecha = new Date(viewingModel.Año);
                          año = fecha.getUTCFullYear();
                        } else if (viewingModel.Año instanceof Date) {
                          año = viewingModel.Año.getUTCFullYear();
                        } else {
                          const fecha = new Date(viewingModel.Año);
                          año = fecha.getUTCFullYear();
                        }
                        return año;
                      })() : 'Sin año'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Marca</Label>
                    <p className="text-base dark:text-white text-gray-900">
                      {viewingModel.Aut_Marca?.Nombre || 'Sin marca'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Cilindrada</Label>
                    <p className="text-base dark:text-white text-gray-900">{viewingModel.Cilindrada ? `${viewingModel.Cilindrada}cc` : 'Sin cilindrada'}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Transmisión</Label>
                    <Badge variant={viewingModel.Transmision ? "default" : "secondary"}>
                      {viewingModel.Transmision ? "Automática" : "Manual"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Tipo de Motor</Label>
                    <Badge variant={viewingModel.Tipo_Motor ? "default" : "secondary"}>
                      {viewingModel.Tipo_Motor ? "Diésel" : "Nafta"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Cantidad de Puertas</Label>
                    <p className="text-base dark:text-white text-gray-900">{viewingModel.Cantidad_Puertas || 'Sin datos'}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Capacidad del Tanque</Label>
                    <p className="text-base dark:text-white text-gray-900">{viewingModel.Capacidad_Tanque_Litros ? `${viewingModel.Capacidad_Tanque_Litros}L` : 'Sin datos'}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Tracción</Label>
                    <Badge variant={viewingModel.Traccion ? "default" : "secondary"}>
                      {viewingModel.Traccion ? "4WD" : "2WD"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Frenos</Label>
                    <p className="text-base dark:text-white text-gray-900">
                      {viewingModel.Frenos_Delanteros ? "Disco" : "Tambor"} / {viewingModel.Frenos_Traseros ? "Disco" : "Tambor"}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Suspensión Delantera</Label>
                    <Badge variant={viewingModel.Suspencion_Delantera ? "default" : "secondary"}>
                      {viewingModel.Suspencion_Delantera ? "Independiente" : "Dependiente"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Suspensión Trasera</Label>
                    <Badge variant={viewingModel.Suspencion_Trasera ? "default" : "secondary"}>
                      {viewingModel.Suspencion_Trasera ? "Independiente" : "Dependiente"}
                    </Badge>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4">
                <p className="dark:text-gray-300 text-gray-600">Cargando datos del modelo...</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Diálogo de edición para modelos */}
      {type === 'modelo' && (
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setEditingModel(null);
            setEditFormValues(null);
            setEditFormConfig(null);
          }
        }}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Modelo</DialogTitle>
            </DialogHeader>
            {editFormValues && editFormConfig ? (
              <DynamicForm 
                config={editFormConfig}
                onSubmit={handleEditModelSubmit} 
                columns={config?.formColumns || 3}
                defaultValues={editFormValues}
              />
            ) : (
              <div className="p-4">
                <p className="dark:text-gray-300 text-gray-600">Cargando datos del modelo...</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
      </div>
    </div>
  );
}
