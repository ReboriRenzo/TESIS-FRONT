export interface Clientes {
    ID: string;
    Nombre: string;
    Apellido: string;
    DNI: string;
    Telefono: string;
    Email: string;
    Direccion: string;
    
}

export interface ClientesCreate {
    Nombre: string;
    Apellido: string;
    DNI: string;
    Telefono: string;
    Email: string;
    Direccion: string;
}
