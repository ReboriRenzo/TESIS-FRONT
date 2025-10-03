export interface Citas {
    ID: number;
    ID_Cliente: number;
    ID_Automotores: number;
    Fecha_Cita: Date;
    ID_Estado_Cuenta: number;
    
}

export interface CitasCreate {
    ID_Cliente: number;
    ID_Automotores: number;
    Fecha_Cita: Date;
    ID_Estado_Cuenta: number;
}