export interface Citas {
    ID: number;
    ID_Cliente: number;
    ID_Automotores: number;
    Fecha_Cita: Date;
    ID_Estado_Cuenta: number;
    
}

export interface CitasCreate {
    Nombre: string;
    Apellido: string;
    DNI: string;
    Telefono: string;
    Email: string;
    Direccion: string;
}