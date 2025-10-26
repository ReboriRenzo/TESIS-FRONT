import { supabase } from "../supabaseClient";

export const insertarVenta = async (id_automotores: number, id_cliente: number, precio_venta: number, id_cita: number) => {
    try {
        const { data, error } = await supabase.from("Ventas").insert({
            ID_Automotores: id_automotores,
            ID_Clientes: id_cliente,
            Precio_Final: precio_venta,
            Fecha: new Date(),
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