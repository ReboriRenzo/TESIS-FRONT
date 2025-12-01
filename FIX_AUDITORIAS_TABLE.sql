-- ============================================
-- FIX: Cambiar tipo de columna Fecha_Hora de TIME a TIMESTAMP
-- ============================================
-- IMPORTANTE: Ejecuta este script en Supabase Dashboard → SQL Editor

-- Verificar el tipo actual de la columna
SELECT 
    column_name, 
    data_type, 
    udt_name
FROM information_schema.columns 
WHERE table_name = 'Auditorias' 
AND column_name = 'Fecha_Hora';

-- Cambiar el tipo de columna de TIME a TIMESTAMP WITH TIME ZONE
-- Esto permitirá guardar fecha y hora completa
ALTER TABLE "Auditorias" 
ALTER COLUMN "Fecha_Hora" TYPE TIMESTAMP WITH TIME ZONE 
USING "Fecha_Hora"::timestamp with time zone;

-- Si la columna tiene un DEFAULT, asegurarse de que sea NOW()
ALTER TABLE "Auditorias" 
ALTER COLUMN "Fecha_Hora" SET DEFAULT NOW();

-- Verificar que el cambio se aplicó correctamente
SELECT 
    column_name, 
    data_type, 
    udt_name
FROM information_schema.columns 
WHERE table_name = 'Auditorias' 
AND column_name = 'Fecha_Hora';





