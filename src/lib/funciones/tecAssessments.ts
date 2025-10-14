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
    const { data, error } = await supabase.from("Respuestas").insert(result).select().single();
    if (error) {
        throw new Error("Error insertando resultado de evaluación: " + error.message);
    }
    return data as TecAssessmentResult;
}