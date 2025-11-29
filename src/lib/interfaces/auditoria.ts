export interface Auditoria {
  ID: number;
  ID_Usuario: string | null;
  ID_Vehiculo: number | null;
  Accion: string;
  Detalles: any;
  Fecha: string;
  Rol_Usuario: string | null;
  users?: {
    name: string;
    lastname: string;
    email: string;
  };
  Usuario?: {
    name: string;
    lastname: string;
    email: string;
  };
  Vehiculo?: {
    Patente: string;
    ID: number;
  };
}

export interface AuditoriaCreate {
  ID_Usuario?: string;
  ID_Vehiculo?: number;
  Accion: string;
  Detalles?: any;
  Rol_Usuario?: string;
}

