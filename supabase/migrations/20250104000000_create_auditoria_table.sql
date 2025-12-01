-- ============================================
-- MIGRACIÓN: Crear tabla de auditoría
-- ============================================
-- IMPORTANTE: Ejecuta este script completo en Supabase Dashboard → SQL Editor

-- Paso 1: Eliminar la tabla si existe (solo si quieres empezar de cero)
-- Descomenta la siguiente línea si quieres eliminar la tabla existente:
-- DROP TABLE IF EXISTS auditoria CASCADE;

-- Paso 2: Crear la tabla de auditoría
CREATE TABLE IF NOT EXISTS auditoria (
  ID BIGSERIAL PRIMARY KEY,
  ID_Usuario INT8,
  Fecha_Hora TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  Ip_Terminal VARCHAR(255),
  Evento TEXT NOT NULL
);

-- Paso 3: Crear índices para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha_hora ON auditoria(Fecha_Hora DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON auditoria(ID_Usuario);

-- Paso 4: Habilitar RLS (Row Level Security)
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;

-- Paso 5: Eliminar políticas existentes si las hay (para evitar conflictos)
DROP POLICY IF EXISTS "Admin can view all audit logs" ON auditoria;
DROP POLICY IF EXISTS "Users can view their own audit logs" ON auditoria;
DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON auditoria;

-- Paso 6: Crear política para que solo ADMIN pueda ver todos los registros
CREATE POLICY "Admin can view all audit logs" ON auditoria
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id::text = auth.uid()::text
            AND role = 'ADMIN'
        )
    );

-- Paso 7: Crear política para que todos los usuarios autenticados puedan insertar
CREATE POLICY "Authenticated users can insert audit logs" ON auditoria
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Paso 8: Verificar que la tabla se creó correctamente
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'auditoria') THEN
        RAISE NOTICE '✅ Tabla auditoria creada exitosamente';
    ELSE
        RAISE EXCEPTION '❌ Error: La tabla auditoria no se pudo crear';
    END IF;
END $$;
