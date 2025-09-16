# Configuración de la Tabla TODO

## Pasos para crear la tabla TODO en Supabase:

### 1. Acceder al Dashboard de Supabase
- Ve a https://supabase.com/dashboard
- Selecciona tu proyecto

### 2. Ejecutar el SQL
- Ve a **SQL Editor** en el menú lateral
- Copia y pega el contenido del archivo `create_todos_table.sql`
- Haz clic en **Run** para ejecutar el script

### 3. Verificar la tabla
- Ve a **Table Editor** en el menú lateral
- Deberías ver la tabla `todos` con las siguientes columnas:
  - `id` (UUID, Primary Key)
  - `content` (Text)
  - `user_id` (UUID, Foreign Key a auth.users)
  - `created_at` (Timestamp)
  - `updated_at` (Timestamp)

### 4. Verificar las políticas RLS
- Ve a **Authentication** → **Policies**
- Deberías ver las políticas para la tabla `todos`:
  - Users can view their own todos
  - Users can insert their own todos
  - Users can update their own todos
  - Users can delete their own todos

## Estructura de la tabla:

```sql
todos:
├── id (UUID, Primary Key, Auto-generated)
├── content (TEXT, NOT NULL)
├── user_id (UUID, Foreign Key → auth.users.id)
├── created_at (TIMESTAMP, Auto-generated)
└── updated_at (TIMESTAMP, Auto-updated)
```

## Funcionalidades implementadas:

✅ **SELECT**: Obtener todos los TODOs del usuario autenticado
✅ **INSERT**: Crear nuevos TODOs
✅ **DELETE**: Eliminar TODOs
✅ **RLS**: Seguridad a nivel de fila (cada usuario solo ve sus TODOs)
✅ **Triggers**: Actualización automática de `updated_at`

## Uso en la aplicación:

1. **Página**: `/private/todo`
2. **Funciones API**: `src/lib/api/todos.ts`
3. **Componente**: `src/app/(private)/todo/page.tsx`

La aplicación cargará automáticamente los TODOs del usuario autenticado y permitirá crear/eliminar tareas.
