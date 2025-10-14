# Sistema de Validación de Roles

Este sistema centraliza la validación de permisos basada en roles para la aplicación.

## Hooks Disponibles

### `useRoleValidation(options)`
Hook base para validación de roles con opciones configurables.

```typescript
const { userRole, hasAccess, loading, isAdmin, isRRHH } = useRoleValidation({
  authorizedRoles: ["ADMIN", "RRHH"],
  rule: "any_of", // o "all_of"
  redirectTo: "/home",
  showError: true
});
```

### `usePageAccess(authorizedRoles, rule)`
Hook específico para validación de acceso a páginas.

```typescript
const { userRole, hasAccess, loading, canAccess } = usePageAccess(
  ["ADMIN", "RRHH"], 
  "any_of"
);
```

### `useNavigationAccess(authorizedRoles, rule)`
Hook específico para validación de elementos de navegación.

```typescript
const { shouldShow } = useNavigationAccess(
  ["ADMIN", "VENTAS"], 
  "any_of"
);
```

## Componente ProtectedRoute

Wrapper para proteger páginas completas.

```typescript
import ProtectedRoute from "@/components/ProtectedRoute";

export default function MiPagina() {
  return (
    <ProtectedRoute 
      authorizedRoles={["ADMIN", "RRHH"]}
      rule="any_of"
      fallbackMessage="Mensaje personalizado de error"
    >
      <ContenidoDeLaPagina />
    </ProtectedRoute>
  );
}
```

## Ejemplos de Uso

### 1. Proteger una página completa
```typescript
// pages/admin/page.tsx
export default function AdminPage() {
  return (
    <ProtectedRoute authorizedRoles={["ADMIN"]}>
      <AdminContent />
    </ProtectedRoute>
  );
}
```

### 2. Validación condicional en componentes
```typescript
function MiComponente() {
  const { isAdmin, isRRHH } = useRoleValidation({
    authorizedRoles: ["ADMIN", "RRHH"]
  });

  return (
    <div>
      {isAdmin && <AdminButton />}
      {isRRHH && <RRHHButton />}
    </div>
  );
}
```

### 3. Navegación condicional
```typescript
function NavigationItem({ authorizedRoles, children }) {
  const { shouldShow } = useNavigationAccess(authorizedRoles);
  
  if (!shouldShow) return null;
  
  return <>{children}</>;
}
```

## Reglas de Validación

- **`any_of`**: El usuario debe tener al menos uno de los roles especificados
- **`all_of`**: El usuario debe tener todos los roles especificados

## Roles Disponibles

- `ADMIN` - Administrador
- `RRHH` - Recursos Humanos  
- `VENTAS` - Vendedor
- `MECANICO` - Mecánico
- `GESTOR` - Gestor

## Estados del Hook

- `userRole`: Rol actual del usuario
- `hasAccess`: Si tiene acceso según la validación
- `loading`: Si está cargando la validación
- `canAccess`: Combinación de hasAccess && !loading
- `shouldShow`: Para elementos de navegación
- `isAdmin`, `isRRHH`, etc.: Helpers booleanos para roles específicos
