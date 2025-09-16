-- Crear la tabla todo
CREATE TABLE IF NOT EXISTS todo (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear un trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_todo_updated_at 
    BEFORE UPDATE ON todo 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Habilitar RLS (Row Level Security)
ALTER TABLE todo ENABLE ROW LEVEL SECURITY;

-- Crear políticas de seguridad
-- Los usuarios solo pueden ver sus propios todos
CREATE POLICY "Users can view their own todos" ON todo
    FOR SELECT USING (auth.uid() = user_id);

-- Los usuarios solo pueden insertar todos para sí mismos
CREATE POLICY "Users can insert their own todos" ON todo
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Los usuarios solo pueden actualizar sus propios todos
CREATE POLICY "Users can update their own todos" ON todo
    FOR UPDATE USING (auth.uid() = user_id);

-- Los usuarios solo pueden eliminar sus propios todos
CREATE POLICY "Users can delete their own todos" ON todo
    FOR DELETE USING (auth.uid() = user_id);
