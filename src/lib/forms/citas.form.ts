"use client";

import { z } from "zod";
import { FormConfig } from "./types";
import { obtenerVehiculoEstado } from "../funciones/vehiculos";
import { obtenerTodosLosClientes } from "../funciones/clientes";

// Función para obtener las opciones de vehículos en venta (excluyendo reservados y vendidos)
export const obtenerOpcionesVehiculosEnVenta = async () => {
    try {
        const { obtenerTodosLosVehiculos } = await import("../funciones/vehiculos");
        const todosLosVehiculos = await obtenerTodosLosVehiculos();
        // Filtrar solo vehículos en estado 3 (Venta), excluyendo 4 (Reservado) y 5 (Vendido)
        const vehiculosEnVenta = todosLosVehiculos.filter(vehiculo => 
            vehiculo.ID_Estado === 3
        );
        return vehiculosEnVenta.map(vehiculo => ({
            value: vehiculo.ID.toString(),
            label: `${vehiculo.Aut_Modelo?.Aut_Marca?.Nombre || 'Sin marca'} ${vehiculo.Aut_Modelo?.Nombre || 'Sin modelo'} - ${vehiculo.Patente || 'Sin patente'}`
        }));
    } catch (error) {
        console.error("Error obteniendo vehículos en venta:", error);
        return [];
    }
};

// Función para obtener las opciones de un vehículo específico
export const obtenerOpcionesVehiculoEspecifico = async (vehiculoId: number) => {
    try {
        const { obtenerVehiculo } = await import("../funciones/vehiculos");
        const vehiculo = await obtenerVehiculo(vehiculoId);
        return [{
            value: vehiculo.ID.toString(),
            label: `${vehiculo.Aut_Modelo?.Aut_Marca?.Nombre || 'Sin marca'} ${vehiculo.Aut_Modelo?.Nombre || 'Sin modelo'} - ${vehiculo.Patente || 'Sin patente'}`
        }];
    } catch (error) {
        console.error("Error obteniendo vehículo específico:", error);
        return [];
    }
};

// Función para obtener las opciones de clientes
export const obtenerOpcionesClientes = async () => {
    try {
        const clientes = await obtenerTodosLosClientes();
        return clientes.map(cliente => ({
            value: cliente.ID.toString(),
            label: `${cliente.DNI} - ${cliente.Nombre} ${cliente.Apellido}`
        }));
    } catch (error) {
        console.error("Error obteniendo clientes:", error);
        return [];
    }
};

export const citasConfig: FormConfig = {
    title: "Crear Cita",
    description: "Complete los datos de la cita",
    submitText: "Guardar Cita",
    schema: z.object({
        ID_Cliente: z.string().min(1, "El cliente es obligatorio").transform((val) => parseInt(val, 10)),
        ID_Automotores: z.string().min(1, "El vehiculo es obligatorio").transform((val) => parseInt(val, 10)),
        Fecha_Cita: z.string().min(1, "La fecha de cita es obligatoria"),
        Hora_Cita: z.string().min(1, "La hora de cita es obligatoria"),
        Descripcion: z.string().min(1, "El motivo es obligatorio").max(60, "El motivo no puede tener más de 60 caracteres"),
    }).transform((data) => {
        // Combinar fecha y hora preservando la hora exacta sin conversión de zona horaria
        const [year, month, day] = data.Fecha_Cita.split('-');
        const [hours, minutes, seconds] = data.Hora_Cita.split(':');
        
        // Crear fecha con hora específica sin conversión de zona horaria
        const fechaHora = new Date(
            parseInt(year),
            parseInt(month) - 1, // Los meses en JavaScript van de 0-11
            parseInt(day),
            parseInt(hours),
            parseInt(minutes),
            parseInt(seconds || '0')
        );
        
        return {
            ID_Cliente: data.ID_Cliente,
            ID_Automotores: data.ID_Automotores,
            Fecha_Cita: fechaHora,
            Descripcion: data.Descripcion,
        };
    }),
    fields: [
        { name: "ID_Cliente", label: "Cliente", type: "select", options: [], required: true },
        { 
            name: "ID_Automotores", 
            label: "Vehículo (Solo en Venta)", 
            type: "select", 
            required: true,
            options: [] // Se llenará dinámicamente
        },
        { name: "Fecha_Cita", label: "Fecha de Cita", type: "date", required: true },
        { name: "Hora_Cita", label: "Hora de Cita", type: "time", required: true },
        { name: "Descripcion", label: "Motivo", type: "text", required: true },
    ]
};