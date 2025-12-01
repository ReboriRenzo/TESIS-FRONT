import { supabase } from "../supabaseClient";

export const insertarVenta = async (id_automotores: number, id_cliente: number, precio_venta: number, id_cita: number) => {
    try {
        // Usar la fecha actual - Supabase manejará la conversión de zona horaria
        // Pero necesitamos asegurarnos de que el mes se preserve correctamente
        const ahora = new Date();
        // Formatear la fecha como string ISO pero preservando la fecha local
        // Usar toISOString() que Supabase espera, pero luego al leer usaremos UTC para obtener el mes correcto
        const fechaISO = ahora.toISOString();
        
        const { data, error } = await supabase.from("Ventas").insert({
            ID_Automotores: id_automotores,
            ID_Clientes: id_cliente,
            Precio_Final: precio_venta,
            Fecha: fechaISO,
            ID_Cita: id_cita
        }).select().single();
        if (error) {
            throw new Error("Error al insertar la venta: " + error.message);
        }
        return data;
    } catch (error) {
        console.error("Error al insertar la venta:", error);
        return null;
    }
}