export interface CreateModelo {
    Nombre: string;
    Año: Date; 
    Transmision: boolean;
    Tipo_Motor: boolean;
    Cilindrada: number;
    Frenos_Delanteros: boolean;
    Frenos_Traseros: boolean;
    Suspencion_Delantera: boolean;
    Suspencion_Trasera: boolean;
    Capacidad_Tanque_Litros: number;
    Cantidad_Puertas: number;
    Traccion: boolean;
    ID_Marca: number; // FK
}

export interface Modelo {
    ID: number; // PK autoincremental
    Nombre: string;
    Año: Date; 
    Transmision: boolean;
    Tipo_Motor: boolean;
    Cilindrada: number;
    Frenos_Delanteros: boolean;
    Frenos_Traseros: boolean;
    Suspencion_Delantera: boolean;
    Suspencion_Trasera: boolean;
    Capacidad_Tanque_Litros: number;
    Cantidad_Puertas: number;
    Traccion: boolean;
    ID_Marca: number; // FK
}


