import { supabase } from "../supabaseClient";
import { Citas, CitasCreate } from "../interfaces/Citas";

// Obtener todas las citas
export async function obtenerTodasLasCitas(): Promise<Citas[]> {
    const { data, error } = await supabase
    .from("Citas")
    .select("*, Clientes ( Nombre, Apellido ), Automotores ( Patente )");
    if (error) {
        throw new Error("Error obteniendo citas: " + error.message);
    }
    return data as Citas[];
}

export async function getDatesByDate(date: Date): Promise<Citas[]> {
    // Crear el inicio del día (00:00:00)
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    // Crear el final del día (23:59:59.999)
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const { data, error } = await supabase
    .from("Citas")
    .select("*, Clientes ( Nombre, Apellido ), Automotores ( Patente )")
    .gte("Fecha_Cita", startOfDay.toISOString())
    .lte("Fecha_Cita", endOfDay.toISOString());
    
    if (error) {
        throw new Error("Error obteniendo citas: " + error.message);
    }
    return data as Citas[];
}

// Función robusta para filtrar citas por rango de fechas y estados
export async function getDatesByFilters(filtros: {
    fechaInicio?: Date;
    fechaFin?: Date;
    estados?: number[];
    clienteId?: number;
    vehiculoId?: number;
}): Promise<Citas[]> {
    let query = supabase
        .from("Citas")
        .select("*, Clientes ( * ), Automotores ( * )");

    // Filtrar por rango de fechas (ignorando la hora)
    if (filtros.fechaInicio) {
        const startOfDay = new Date(filtros.fechaInicio);
        startOfDay.setHours(0, 0, 0, 0);
        query = query.gte("Fecha_Cita", startOfDay.toISOString());
    }

    if (filtros.fechaFin) {
        const endOfDay = new Date(filtros.fechaFin);
        endOfDay.setHours(23, 59, 59, 999);
        query = query.lte("Fecha_Cita", endOfDay.toISOString());
    }

    if (filtros.estados && filtros.estados.length > 0) {
        query = query.in("Estado", filtros.estados);
    }

    if (filtros.clienteId) {
        query = query.eq("ID_Cliente", filtros.clienteId);
    }

    if (filtros.vehiculoId) {
        query = query.eq("ID_Automotores", filtros.vehiculoId);
    }

    query = query.order("Fecha_Cita", { ascending: true });

    const { data, error } = await query;

    if (error) {
        throw new Error("Error obteniendo citas filtradas: " + error.message);
    }

    return data as Citas[];
}

export async function insertarCita(cita: CitasCreate): Promise<Citas> {
    console.log(cita);
    
    // Validar que el vehículo no esté reservado o vendido
    const { data: vehiculo, error: vehiculoError } = await supabase
        .from("Automotores")
        .select("ID_Estado")
        .eq("ID", cita.ID_Automotores)
        .single();
    
    if (vehiculoError) {
        throw new Error("Error verificando estado del vehículo: " + vehiculoError.message);
    }
    
    if (vehiculo.ID_Estado === 4 || vehiculo.ID_Estado === 5) {
        throw new Error("No se pueden crear citas para vehículos reservados o vendidos");
    }
    
    cita.Estado = 1;
    const { data, error } = await supabase
    .from("Citas")
    .insert([cita])
    .select()
    .single();
    if (error) {
        throw new Error("Error insertando cita: " + error.message);
    }
    return data as Citas;
}

export async function updateStatusDate(id: number, estado: number): Promise<Citas> {
    const { data, error } = await supabase
    .from("Citas")
    .update({ Estado: estado })
    .eq("ID", id)
    .select()
    .single();    if (error) {
        throw new Error("Error actualizando estado de cita: " + error.message);
    }
    return data as Citas
}

export const getDateByCarId = async (id: number): Promise<Citas[]> => {
    const { data, error } = await supabase
    .from("Citas")
    .select("*, Clientes ( * ), Automotores ( * )")
    .eq("ID_Automotores", id)
    .order("Fecha_Cita", { ascending: true });
    if (error) {
        throw new Error("Error obteniendo citas: " + error.message);
    }
    return data as Citas[];
}

export async function getDateById(id: number): Promise<Citas> {
    const { data, error } = await supabase
    .from("Citas")
    .select("*, Clientes ( * ), Automotores ( * )")
    .eq("ID", id)
    .single();
    if (error) {
        throw new Error("Error obteniendo cita: " + error.message);
    }
    return data as Citas;
}