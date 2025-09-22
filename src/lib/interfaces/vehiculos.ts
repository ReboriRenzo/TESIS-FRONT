export interface CreateVehiculo {
    nombre: string;
    descripcion: string;
    tipo: string;
}


export interface Vehiculo {
  ID: number;
  ID_Marca: number;
  ID_Modelo: number;
  ID_Color: number;
  Kilometraje: number;
  Precio_De_Compra: number;
  Precio_De_Venta: number;
  ID_Estado: number;
  Fecha_De_Ingreso: Date; 
  ID_Proveedor: number;
  Tipo_De_Combustible: boolean;
}
