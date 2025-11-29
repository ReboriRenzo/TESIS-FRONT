import { insertarAuditoria } from "@/lib/funciones/auditoria";
import { obtenerUsuarioPorId } from "@/lib/funciones/users";

// Función helper para registrar acciones en auditoría
export async function registrarAccion(
  userId: string | undefined,
  accion: string,
  idVehiculo?: number,
  detalles?: any
): Promise<void> {
  if (!userId) {
    console.warn("No se puede registrar auditoría: usuario no identificado");
    return;
  }

  try {
    // Obtener el rol del usuario
    const usuario = await obtenerUsuarioPorId(userId);
    
    await insertarAuditoria({
      ID_Usuario: userId,
      ID_Vehiculo: idVehiculo,
      Accion: accion,
      Detalles: detalles || {},
      Rol_Usuario: usuario.role,
    });
  } catch (error) {
    // No fallar la operación principal si falla el registro de auditoría
    console.error("Error registrando auditoría:", error);
  }
}
