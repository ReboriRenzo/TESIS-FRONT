export interface Evaluacion {
    ID: number;
    ID_Automotor: number;
    Tipo: boolean;
    Resultado: boolean;
    Fecha: Date;
    Observaciones: Text;
}


export interface CreateEvaluacion {
    ID_Automotor: number;
    Tipo: boolean;
    Resultado: boolean;
    Fecha: Date;
    Observaciones: Text;
}