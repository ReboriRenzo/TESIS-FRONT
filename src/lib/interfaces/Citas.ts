import { Clientes } from "./cliente";
import { Vehiculo } from "./vehiculos";

export interface Citas {
    ID: number;
    ID_Cliente: number;
    ID_Automotores: number;
    Fecha_Cita: Date;
    Estado: number;
    Descripcion: string;
    Clientes?: Clientes;
    Automotores?: Vehiculo;
}

export interface CitasCreate {
    ID_Cliente: number;
    ID_Automotores: number;
    Fecha_Cita: Date;
    Estado: number;
    Descripcion: string;
}