export interface usuario {
    ID: number;
    Nombre: Text;
    Contraseña: Text;
    Email: Text;
    ID_Rol: number;
}


export interface CreateUsuario {
    Nombre: Text;
    Contraseña: Text;
    Email: Text;
    ID_Rol: number;
}