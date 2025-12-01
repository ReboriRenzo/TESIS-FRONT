import { supabase } from "../supabaseClient";
import type { Vehiculo, CreateVehiculo } from "../interfaces/vehiculos";
import { convertirCamposDeTextoAMayusculas } from "../utils";
import { TecAssessmentResult } from "../interfaces/Assessment";
import { obtenerTodosLosEstados } from "./estados";

// Obtener todos los vehículos con los nombres de Marca, Modelo, Color, Proveedor y Estado
export async function obtenerTodosLosVehiculos(): Promise<Vehiculo[]> {
  const { data: automotores, error } = await supabase
  .from('Automotores')
  .select(`
    *,
    Aut_Color ( Nombre ),
    Aut_Modelo ( 
      Nombre,
      Aut_Marca ( Nombre )
    ),
    Proveedores ( Nombre ),
    Aut_Estado!ID_Estado ( Nombre )
  `);

  if (error) {
    throw new Error("Error obteniendo vehículos: " + error.message);
  }

  return (automotores ?? []) as Vehiculo[];
}

// Obtener un vehículo por ID
export async function obtenerVehiculo(id: number): Promise<Vehiculo> {
  const { data, error } = await supabase
  .from("Automotores")
  .select(`
    *,
    Aut_Color ( Nombre ),
    Aut_Modelo ( 
      Nombre,
      Aut_Marca ( ID, Nombre )
    ),
    Proveedores ( Nombre ),
    Aut_Estado!ID_Estado ( Nombre )
  `)
  .eq("ID", id)
  .single(); 
  if (error) {
    throw new Error("Error obteniendo vehículo: " + error.message);
  }

  return data as Vehiculo;
}
// Actualizar vehículo
export async function actualizarVehiculo(vehiculo: Vehiculo): Promise<Vehiculo> {
  const { data, error } = await supabase
    .from("Automotores")
    .update(vehiculo)
    .eq("ID", vehiculo.ID)
    .select()
    .single();

  if (error) {
    throw new Error("Error actualizando vehículo: " + error.message);
  }

  return data as Vehiculo;
}

// Actualizar un campo específico del vehículo
export async function actualizarCampoVehiculo(
  id: number, 
  campo: string, 
  valor: string | null
): Promise<Vehiculo> {
  const { data, error } = await supabase
    .from("Automotores")
    .update({ [campo]: valor })
    .eq("ID", id)
    .select(`
      *,
      Aut_Color ( Nombre ),
      Aut_Modelo ( 
        Nombre,
        Aut_Marca ( Nombre )
      ),
      Proveedores ( Nombre ),
      Aut_Estado!ID_Estado ( Nombre )
    `)
    .single();

  if (error) {
    throw new Error("Error actualizando campo del vehículo: " + error.message);
  }

  return data as Vehiculo;
}
// Crear vehículo
export async function crearVehiculo(
  vehiculo: CreateVehiculo,
  userId?: string
): Promise<Vehiculo> {
  // Convertir todos los campos de texto a mayúsculas antes de insertar
  const vehiculoData = convertirCamposDeTextoAMayusculas(vehiculo);
  
  // Verificar si la patente ya existe antes de intentar insertar
  if (vehiculoData.Patente) {
    const { data: vehiculoExistente, error: errorBusqueda } = await supabase
      .from("Automotores")
      .select("ID, Patente")
      .eq("Patente", vehiculoData.Patente)
      .maybeSingle();

    if (errorBusqueda) {
      console.error("Error al verificar patente existente:", errorBusqueda.message);
      // Continuar con la inserción si hay un error en la búsqueda
    } else if (vehiculoExistente) {
      throw new Error(`Ya existe un vehículo con la patente "${vehiculoData.Patente}". Por favor, ingrese una patente diferente.`);
    }
  }
  
  const { data, error } = await supabase
    .from("Automotores")
    .insert([vehiculoData])
    .select(`
      *,
      Aut_Modelo ( Nombre ),
      Aut_Color ( Nombre )
    `)
    .single();

  if (error) {
    // Detectar error de patente duplicada por código de error de PostgreSQL
    if (error.code === '23505' || 
        error.message?.includes('duplicate key') || 
        error.message?.includes('unique constraint') ||
        error.message?.includes('Automotores_Patente_key')) {
      throw new Error(`Ya existe un vehículo con la patente "${vehiculoData.Patente}". Por favor, ingrese una patente diferente.`);
    }
    throw new Error("Error creando vehículo: " + error.message);
  }

  const vehiculoCreado = data as Vehiculo;

  // Registrar en auditoría si se proporciona el userId
  if (userId) {
    try {
      const { registrarAccion } = await import("@/lib/utils/auditoria");
      const { obtenerTodosLosEstados } = await import("./estados");
      
      // Obtener el nombre del estado inicial
      let nombreEstado = `Estado ${vehiculoCreado.ID_Estado}`;
      try {
        const estados = await obtenerTodosLosEstados();
        const estadoObj = estados.find(e => Number(e.ID) === vehiculoCreado.ID_Estado);
        if (estadoObj) nombreEstado = estadoObj.Nombre;
      } catch (error) {
        console.warn("No se pudo obtener el nombre del estado:", error);
      }

      await registrarAccion(
        userId,
        `Creó nuevo vehículo ${vehiculoCreado.Patente || `ID ${vehiculoCreado.ID}`} - Estado: ${nombreEstado}`
      );
    } catch (auditError) {
      // No fallar la operación principal si falla el registro de auditoría
      console.error("Error registrando en auditoría:", auditError);
    }
  }

  return vehiculoCreado;
}

export async function obtenerVehiculoEstado(estado: number): Promise<Vehiculo[]> {
  const { data, error } = await supabase
    .from("Automotores")
    .select(`
      *,
      Aut_Color ( Nombre ),
      Aut_Modelo ( 
        Nombre,
        Aut_Marca ( Nombre )
      ),
      Proveedores ( Nombre ),
      Aut_Estado!ID_Estado ( Nombre )
    `)
    .eq("ID_Estado", estado.toString())
    .order("Fecha_De_Ingreso", { ascending: false });

  if (error) {
    throw new Error("Error obteniendo vehículos: " + error.message);
  }

  return (data ?? []) as Vehiculo[];
}


export const changeStateVehiculo = async (
  id: number, 
  state: number, 
  userId?: string
) => {
  // Obtener el vehículo actual para conocer el estado anterior
  const vehiculoActual = await obtenerVehiculo(id);
  const estadoAnterior = vehiculoActual.ID_Estado;

  // Si el estado no cambió, no hacer nada
  if (estadoAnterior === state) {
    return vehiculoActual;
  }

  // Obtener los nombres de los estados
  let nombreEstadoAnterior = `Estado ${estadoAnterior}`;
  let nombreEstadoNuevo = `Estado ${state}`;
  
  try {
    const estados = await obtenerTodosLosEstados();
    // Los IDs de estados son números, no strings
    const estadoAnteriorObj = estados.find(e => Number(e.ID) === estadoAnterior);
    const estadoNuevoObj = estados.find(e => Number(e.ID) === state);
    
    if (estadoAnteriorObj) nombreEstadoAnterior = estadoAnteriorObj.Nombre;
    if (estadoNuevoObj) nombreEstadoNuevo = estadoNuevoObj.Nombre;
    
    console.log("🔵 [AUDITORIA] Estados encontrados:", {
      anterior: { id: estadoAnterior, nombre: nombreEstadoAnterior },
      nuevo: { id: state, nombre: nombreEstadoNuevo }
    });
  } catch (error) {
    console.warn("No se pudieron obtener los nombres de los estados:", error);
  }

  // Actualizar el estado del vehículo
  const { data, error } = await supabase
    .from("Automotores")
    .update({ ID_Estado: state })
    .eq("ID", id)
    .select(`
      *,
      Aut_Estado!ID_Estado ( Nombre ),
      Aut_Modelo ( Nombre )
    `)
    .single();

  if (error) {
    throw new Error("Error cambiando estado del vehículo: " + error.message);
  }

  // Registrar en auditoría si se proporciona el userId
  if (userId) {
    try {
      const { registrarAccion } = await import("@/lib/utils/auditoria");
      const vehiculo = data as Vehiculo;
      
      await registrarAccion(
        userId,
        `Cambió vehículo ${vehiculo.Patente || `ID ${id}`} de estado ${nombreEstadoAnterior} a ${nombreEstadoNuevo}`
      );
    } catch (auditError) {
      // No fallar la operación principal si falla el registro de auditoría
      console.error("Error registrando en auditoría:", auditError);
    }
  }

  return data as Vehiculo;
}


export const getCarTecAssessmentResults = async (id: number) => {
  const { data, error } = await supabase
    .from("Respuestas")
    .select("*")
    .eq("ID_VEHICULO", id);

  if (error) {
    throw new Error("Error obteniendo resultados de evaluaciones: " + error.message);
  }

  return data as TecAssessmentResult[] | null;
}

export const getResultTecAssessmentByCarAndAssessment = async (idCar: number, idAssessment: number): Promise<TecAssessmentResult | null> => {
  const { data, error } = await supabase
    .from("Respuestas")
    .select("*")
    .eq("ID_VEHICULO", idCar)
    .eq("ID_Evaluacion", idAssessment)
    .maybeSingle();
  
  if (error) {
      // Si el error es "no rows returned" (PGRST116), es normal cuando no hay datos
      if (error.code === 'PGRST116') {
          return null;
      }
      throw new Error("Error obteniendo resultado de evaluación: " + error.message);
  }
  
  return data as TecAssessmentResult | null;
}
