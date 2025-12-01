export interface Auditoria {
  ID: number;
  ID_Usuario: number | null;
  Fecha_Hora: string;
  Ip_Terminal: string | null;
  Evento: string;
  users?: {
    name: string;
    lastname: string;
    email: string;
    role?: string;
  };
  Usuario?: {
    name: string;
    lastname: string;
    email: string;
    role?: string;
  };
}

export interface AuditoriaCreate {
  ID_Usuario?: number;
  Fecha_Hora?: string;
  Ip_Terminal?: string;
  Evento: string;
}

