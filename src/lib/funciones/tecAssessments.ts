import { supabase } from "../supabaseClient";
import { TecAssessment, TecAssessmentResult, TecAssessmentResultInsert } from "../interfaces/Assessment";

export const getAllTecAssessments = async (): Promise<TecAssessment[]> => {
    const { data, error } = await supabase.from("Evaluaciones").select("*");
    if (error) {
        throw new Error("Error obteniendo evaluaciones: " + error.message);
    }
    return data || [];
}



export const inserResultTecAssessment = async (result: TecAssessmentResultInsert): Promise<TecAssessmentResult> => {
    console.log("Intentando guardar evaluación:", result);
    
    // Asegurar que Contenido sea un objeto válido
    let contenido: any = result.Contenido;
    if (typeof contenido === 'string') {
        try {
            contenido = JSON.parse(contenido);
        } catch (e) {
            console.error("Error parseando Contenido:", e);
            throw new Error("El formato de Contenido no es válido");
        }
    }
    
    // Si es un array, tomar el primer elemento o convertir a objeto
    if (Array.isArray(contenido)) {
        contenido = contenido.length > 0 ? contenido[0] : {};
    }
    
    // Asegurar que sea un objeto
    if (typeof contenido !== 'object' || contenido === null) {
        contenido = {};
    }
    
    const dataToSave = {
        ID_Evaluacion: result.ID_Evaluacion,
        ID_VEHICULO: result.ID_VEHICULO,
        Contenido: contenido
    };
    
    console.log("Datos a guardar:", JSON.stringify(dataToSave, null, 2));
    
    // Primero verificar si ya existe un registro para esta evaluación y vehículo
    const { data: existingData, error: checkError } = await supabase
        .from("Respuestas")
        .select("ID")
        .eq("ID_VEHICULO", result.ID_VEHICULO)
        .eq("ID_Evaluacion", result.ID_Evaluacion)
        .maybeSingle();

    console.log("Datos existentes:", existingData);
    if (checkError && checkError.code !== 'PGRST116') {
        console.error("Error verificando:", checkError);
        throw new Error("Error verificando resultado de evaluación: " + checkError.message);
    }

    let data, error;
    
    if (existingData) {
        // Si existe, actualizar usando UPSERT
        console.log("Actualizando registro existente ID:", existingData.ID);
        const { data: updateData, error: updateError } = await supabase
            .from("Respuestas")
            .update({ Contenido: contenido })
            .eq("ID", existingData.ID)
            .select()
            .single();
        data = updateData;
        error = updateError;
        if (error) {
            console.error("Error en actualización:", error);
        } else {
            console.log("Actualización exitosa:", data);
        }
    } else {
        // Si no existe, insertar
        console.log("Insertando nuevo registro");
        const { data: insertData, error: insertError } = await supabase
            .from("Respuestas")
            .insert([dataToSave])
            .select()
            .single();
        data = insertData;
        error = insertError;
        if (error) {
            console.error("Error en inserción:", error);
        } else {
            console.log("Inserción exitosa:", data);
        }
    }

    if (error) {
        console.error("Error completo:", {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint
        });
        throw new Error(`Error guardando resultado de evaluación: ${error.message}${error.code ? ` (Código: ${error.code})` : ''}${error.details ? ` - ${error.details}` : ''}`);
    }
    
    if (!data) {
        throw new Error("No se recibieron datos después de guardar");
    }
    
    console.log("Evaluación guardada exitosamente:", data);
    return data as TecAssessmentResult;
}