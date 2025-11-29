import { string } from "zod";

export interface CreateVehiculo {
  ID_Modelo: number;
  ID_Color: number;
  Kilometraje: number;
  Precio_De_Compra: number;
  Precio_De_Venta: number;
  ID_Estado: number;
  Fecha_De_Ingreso: Date;
  ID_Proveedor: number;
}

export interface Aut_Color {
  Nombre: string;
}

export interface Aut_Marca {
  ID: number;
  Nombre: string;
}

export interface Aut_Modelo {
  Nombre: string;
  Aut_Marca?: Aut_Marca;
}

export interface Proveedores {
  Nombre: string;
}

export interface Aut_Estado {
  Nombre: string;
}

export interface Vehiculo {
  ID: number;
  ID_Modelo: number;
  ID_Color: number;
  Kilometraje: number;
  Precio_De_Compra: number;
  Precio_De_Venta: number;
  ID_Estado: number;
  Fecha_De_Ingreso: Date;
  ID_Proveedor: number;
  Patente: string;
  Titulo_Automotor: string;
  Cero_Ocho: string;
  Cedula_Verde: string;
  Informe_Automotor: string;
  // Relaciones
  Aut_Color?: Aut_Color;
  Aut_Modelo?: Aut_Modelo;
  Proveedores?: Proveedores;
  Aut_Estado?: Aut_Estado;
}
