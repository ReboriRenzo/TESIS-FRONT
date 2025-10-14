import { supabase } from './supabaseClient';

// Función para obtener el nombre del bucket desde las variables de entorno
export function getStorageBucket(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || 'assessments';
}


// Función para verificar si el bucket existe
export async function checkBucketExists(bucketName: string = getStorageBucket()): Promise<boolean> {
  try {
    const { data, error } = await supabase.storage.getBucket(bucketName);
    if (error) {
      return false;
    }
    return true;
  } catch (error) {
    return false;
  }
}

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Sube un archivo a Supabase Storage
 * @param file - El archivo a subir
 * @param bucket - El bucket de Supabase Storage
 * @param path - La ruta donde guardar el archivo (opcional)
 * @returns Promise con el resultado de la subida
 */
export async function uploadFileToStorage(
  file: File,
  bucket: string = getStorageBucket(),
  path?: string
): Promise<UploadResult> {
  try {
    // Generar nombre único para el archivo
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = path ? `${path}/${fileName}` : fileName;

    // Subir archivo a Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      return {
        success: false,
        error: error.message
      };
    }

    // Obtener URL pública del archivo
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return {
      success: true,
      url: urlData.publicUrl
    };

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido'
    };
  }
}

/**
 * Elimina un archivo de Supabase Storage
 * @param filePath - La ruta del archivo a eliminar
 * @param bucket - El bucket de Supabase Storage
 * @returns Promise con el resultado de la eliminación
 */
export async function deleteFileFromStorage(
  filePath: string,
  bucket: string = getStorageBucket()
): Promise<UploadResult> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) {
      console.error('Error eliminando archivo:', error);
      return {
        success: false,
        error: error.message
      };
    }

    return {
      success: true
    };

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido'
    };
  }
}

/**
 * Extrae la ruta del archivo desde una URL de Supabase Storage
 * @param url - URL completa del archivo
 * @returns La ruta del archivo o null si no es válida
 */
export function extractFilePathFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const pathMatch = urlObj.pathname.match(/\/storage\/v1\/object\/public\/[^\/]+\/(.+)/);
    return pathMatch ? pathMatch[1] : null;
  } catch {
    return null;
  }
}
