export interface Marca {
    id: number;
    nombre: string;
    descripcion: string;
    created_at: Date;
    updated_at: Date;
  }
  
  
  export interface CreateMarca {
      nombre: string;
      descripcion: string;
  }