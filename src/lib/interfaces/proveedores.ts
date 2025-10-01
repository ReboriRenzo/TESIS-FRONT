export interface Proveedores {
  ID: number;
  Nombre: string;
  Telefono: number;
  Direccion: string;
  Email: string;
}

export interface CreateProveedores {
  Nombre: string;
  Telefono: number;
  Direccion: string;
  Email: string;
}
