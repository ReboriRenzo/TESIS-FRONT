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
}
