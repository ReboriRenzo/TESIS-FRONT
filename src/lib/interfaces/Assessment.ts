export interface Assessment {
    title: string;
    link: string;
    key: string;
}

export interface TecAssessment {
    ID: number;
    Nombre: string;
    Observaciones: string;
}

export interface TecAssessmentResult {
    ID: number;
    ID_Evaluacion: number;
    Contenido: {
        [key: string]: any;
    }[];
    Observaciones: string;
}

export interface TecAssessmentResultInsert {
    ID_Evaluacion: number;
    Contenido: {
        [key: string]: any;
    }[];
    ID_VEHICULO: number;
}

export interface TecAssessmentWithResult extends TecAssessment {
    result?: TecAssessmentResult;
    status: "No evaluado" | "Evaluado";
    approved: boolean;
    approvalStatus: "approved" | "partial" | "failed" | "not_evaluated";
    correctAnswers: number;
    totalQuestions: number;
}