export interface CreateVehiculo {
  ID_Modelo: number;
  ID_Color: number;
  Kilometraje: number;
  Precio_De_Compra: number;
  Precio_De_Venta: number;
  ID_Estado: number;
  Fecha_De_Ingreso: string;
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
  Fecha_De_Ingreso: string;
  ID_Proveedor: number;
}
