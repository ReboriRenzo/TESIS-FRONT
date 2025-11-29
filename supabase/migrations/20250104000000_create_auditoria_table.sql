-- Crear la tabla de auditoría
CREATE TABLE IF NOT EXISTS Auditoria (
  ID SERIAL PRIMARY KEY,
  ID_Usuario UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ID_Vehiculo INTEGER REFERENCES Automotores(ID) ON DELETE SET NULL,
  Accion TEXT NOT NULL,
  Detalles JSONB,
  Fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  Rol_Usuario TEXT
);

-- Crear índice para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha ON Auditoria(Fecha DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON Auditoria(ID_Usuario);
CREATE INDEX IF NOT EXISTS idx_auditoria_vehiculo ON Auditoria(ID_Vehiculo);
CREATE INDEX IF NOT EXISTS idx_auditoria_rol ON Auditoria(Rol_Usuario);

-- Habilitar RLS (Row Level Security)
ALTER TABLE Auditoria ENABLE ROW LEVEL SECURITY;

-- Política: Solo ADMIN puede ver todos los registros de auditoría
CREATE POLICY "Admin can view all audit logs" ON Auditoria
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() 
            AND role = 'ADMIN'
        )
    );

-- Política: Todos los usuarios autenticados pueden insertar registros de auditoría
CREATE POLICY "Authenticated users can insert audit logs" ON Auditoria
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

