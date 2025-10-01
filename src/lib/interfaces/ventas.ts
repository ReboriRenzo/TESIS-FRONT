export interface Ventas {
    ID: number;
    ID_Automotores: number;
    ID_Cliente: number;
    ID_Usuario: number;
    Fecha: Date;
    Precio_Final: number;
    ID_Cita: Date;
    
}

export interface VentasCreate {
    ID_Automotores: number;
    ID_Cliente: number;
    ID_Usuario: number;
    Fecha: Date;
    Precio_Final: number;
    ID_Cita: Date;
}