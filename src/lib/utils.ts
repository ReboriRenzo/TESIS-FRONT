import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function log(message: string | any) {
  if(process.env.DRYRUN) {
    if (typeof message === 'object' && message !== null) {
      console.log(JSON.stringify(message, null, 2));
    } else {
      console.log(message);
    }
  }
}

/**
 *
 * @param text - El texto a convertir
 * @returns El texto en mayúsculas
 */
export function convertirAMayusculas(text: string | null | undefined): string {
  if (!text) return '';
  return text.toString().toUpperCase().trim();
}
export { convertirAMayusculas as toUpperCase };


/**
 * Convierte un año (número) a formato de fecha válido para la base de datos
 * @param año - El año como número (ej: 2023)
 * @returns El año como fecha en formato ISO (ej: "2023-01-01")
 */
export function convertirAñoAFecha(año: number): string {
  if (!año || año < 1900 || año > 2100) {
    throw new Error('Año inválido. Debe estar entre 1900 y 2100');
  }
  return `${año}-01-01`;
}

/**
 * @param obj - El objeto a procesar
 * @returns El objeto con las propiedades de texto convertidas a mayúsculas
 */
export function convertirCamposDeTextoAMayusculas<T extends Record<string, any>>(obj: T): T {
  const result = { ...obj };
  
  for (const key in result) {
    if (typeof result[key] === 'string') {
      result[key] = convertirAMayusculas(result[key]) as T[typeof key];
    }
  }
  return result;
}
export { convertirCamposDeTextoAMayusculas as toUpperCaseObject };
 

