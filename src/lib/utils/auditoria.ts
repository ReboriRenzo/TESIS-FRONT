import { insertarAuditoria } from "@/lib/funciones/auditoria";
import { obtenerUsuarioPorId } from "@/lib/funciones/users";

// Función helper para obtener la IP del cliente
function obtenerIpCliente(): string {
  // En el cliente, intentamos obtener la IP desde el navegador
  // Nota: Esto es limitado, para producción deberías obtener la IP del servidor
  if (typeof window !== "undefined") {
    // Intentar obtener desde headers si están disponibles
    return window.location.hostname || "N/A";
  }
  return "N/A";
}

// Función para convertir UUID a número (hash simple)
// Usa los primeros caracteres del UUID para crear un número más estable
// Exportada para uso en otros módulos
export function uuidToNumber(uuid: string): number {
  // Remover guiones del UUID
  const uuidSinGuiones = uuid.replace(/-/g, '');
  
  // Tomar los primeros 15 caracteres y convertirlos a número
  // Usar parseInt con base 16 (hexadecimal) para convertir
  const parte1 = parseInt(uuidSinGuiones.substring(0, 15), 16);
  const parte2 = parseInt(uuidSinGuiones.substring(15, 30) || '0', 16);
  
  // Combinar las partes de manera segura para evitar overflow
  // Usar módulo para mantener el número dentro de un rango razonable
  const numero = Math.abs((parte1 + parte2) % 2147483647); // Max int32
  
  return numero;
}

// Función helper para obtener el ID numérico del usuario
async function obtenerIdNumericoUsuario(uuid: string): Promise<number | null> {
  try {
    // Usar un hash del UUID para convertirlo a número
    // Esto es necesario porque la tabla auditoria usa INT8 pero users.id es UUID
    const idNumerico = uuidToNumber(uuid);
    console.log("🔵 [AUDITORIA] UUID convertido:", uuid, "→", idNumerico);
    return idNumerico;
  } catch (error) {
    console.error("❌ [AUDITORIA] Error obteniendo ID numérico del usuario:", error);
    return null;
  }
}

// Función helper para registrar acciones en auditoría
export async function registrarAccion(
  idUsuario: string | undefined,
  evento: string,
  ipTerminal?: string
): Promise<void> {
  console.log("🔵 [AUDITORIA] registrarAccion llamado:", { idUsuario, evento, ipTerminal });
  
  if (!idUsuario) {
    console.warn("⚠️ [AUDITORIA] No se puede registrar auditoría: usuario no identificado");
    return;
  }

  try {
    // Convertir UUID a número
    const idNumerico = await obtenerIdNumericoUsuario(idUsuario);
    
    if (idNumerico === null) {
      console.error("❌ [AUDITORIA] No se pudo obtener ID numérico del usuario");
      return;
    }

    // La columna Fecha_Hora es de tipo TIME, necesitamos enviar solo la hora
    const ahora = new Date();
    const hora = ahora.toTimeString().split(' ')[0]; // Formato: "23:18:26"
    
    const datosAuditoria = {
      ID_Usuario: idNumerico,
      Fecha_Hora: hora, // Solo la hora en formato HH:mm:ss
      Ip_Terminal: ipTerminal || obtenerIpCliente(),
      Evento: evento,
    };

    console.log("🔵 [AUDITORIA] Insertando datos:", datosAuditoria);
    
    await insertarAuditoria(datosAuditoria);
    
    console.log("✅ [AUDITORIA] Registro de auditoría completado exitosamente");
  } catch (error: any) {
    // No fallar la operación principal si falla el registro de auditoría
    console.error("❌ [AUDITORIA] Error registrando auditoría:", error);
    console.error("❌ [AUDITORIA] Stack:", error?.stack);
    // No lanzar el error para no romper el flujo principal
  }
}
