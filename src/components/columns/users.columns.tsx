import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, MoreHorizontal, Mail, Shield, Calendar, UserCheck } from "lucide-react";
import { Eye, Pencil, Power, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toggleUsuarioActivo } from "@/lib/funciones/users";
import { toast } from "sonner";

export const columns = (
    userPermissions?: any[], 
    setSelectedUser?: (user: any) => void,
    onUserUpdate?: () => void,
    usuarioActualId?: string,
    onEdit?: (user: any) => void
): ColumnDef<any>[] => [
    {
        accessorKey: "Nombre",
        header: "Usuario",
        cell: ({ row }) => {
            const user = row.original;
            return (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <User className="h-5 w-5 mr-2" />
                    <span className="text-center">{user.Nombre || user.display_name || user.name}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "Email",
        header: "Email",
        cell: ({ row }) => {
            const user = row.original;
            return user.Email || user.email ? (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Mail className="h-5 w-5 mr-2" />
                    <span className="truncate max-w-[200px] text-center">
                        {user.Email || user.email}
                    </span>
                </div>
            ) : (
                <span className="text-muted-foreground text-base flex justify-center">Sin email</span>
            );
        },
    },
    {
        accessorKey: "Rol",
        header: "Rol",
        cell: ({ row }) => {
            const user = row.original;
            const role = user.Rol || user.role || user.ID_Rol;
            
            const getRoleVariant = (role: string | number) => {
                if (typeof role === 'string') {
                    const roleUpper = role.toUpperCase();
                    switch (roleUpper) {
                        case 'ADMIN':
                            return 'destructive'; // Rojo
                        case 'VENTAS':
                            return 'default'; // Azul (se personalizará con className)
                        case 'MECANICO':
                            return 'secondary'; // Gris (se personalizará con className)
                        case 'GESTOR':
                            return 'outline'; // Borde (se personalizará con className)
                        case 'RRHH':
                            return 'outline'; // Borde (se personalizará con className)
                        default:
                            return 'outline';
                    }
                }
                return 'outline';
            };

            const getRoleClassName = (role: string | number) => {
                if (typeof role === 'string') {
                    const roleUpper = role.toUpperCase();
                    switch (roleUpper) {
                        case 'ADMIN':
                            return 'bg-red-200 text-red-800 hover:bg-red-300 border-red-300 dark:bg-red-600 dark:text-white dark:hover:bg-red-700 dark:border-red-500'; // Rojo suave en claro, rojo intenso en oscuro
                        case 'VENTAS':
                            return 'bg-blue-200 text-blue-800 hover:bg-blue-300 border-blue-300 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-700 dark:border-blue-500'; // Azul suave en claro, azul intenso en oscuro
                        case 'MECANICO':
                            return 'bg-orange-200 text-orange-800 hover:bg-orange-300 border-orange-300 dark:bg-orange-600 dark:text-white dark:hover:bg-orange-700 dark:border-orange-500'; // Naranja suave en claro, naranja intenso en oscuro
                        case 'GESTOR':
                            return 'bg-green-200 text-green-800 hover:bg-green-300 border-green-300 dark:bg-green-600 dark:text-white dark:hover:bg-green-700 dark:border-green-500'; // Verde suave en claro, verde intenso en oscuro
                        case 'RRHH':
                            return 'bg-purple-200 text-purple-800 hover:bg-purple-300 border-purple-300 dark:bg-purple-600 dark:text-white dark:hover:bg-purple-700 dark:border-purple-500'; // Púrpura suave en claro, púrpura intenso en oscuro
                        default:
                            return '';
                    }
                }
                return '';
            };

            const getRoleLabel = (role: string | number) => {
                if (typeof role === 'string') {
                    const roleLabels: Record<string, string> = {
                        'ADMIN': 'Administrador',
                        'VENTAS': 'Vendedor/Comprador',
                        'MECANICO': 'Mecánico',
                        'GESTOR': 'Gestor',
                        'RRHH': 'Recursos Humanos',
                    };
                    return roleLabels[role.toUpperCase()] || role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
                }
                return `Rol ${role}`;
            };

            return role ? (
                <Badge 
                    variant={getRoleVariant(role)} 
                    className={getRoleClassName(role)}
                >
                    <Shield className="h-5 w-5 mr-1" />
                    {getRoleLabel(role)}
                </Badge>
            ) : (
                <span className="text-muted-foreground">Sin rol</span>
            );
        },
    },
    {
        accessorKey: "Estado",
        header: "Estado",
        cell: ({ row }) => {
            const user = row.original;
            const isActive = user.isActive ?? user.activo ?? user.is_active ?? true;
            
            return (
                <Badge 
                    variant={isActive ? "default" : "secondary"}
                    className={isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
                >
                    <UserCheck className="h-5 w-5 mr-1" />
                    {isActive ? "Activo" : "Inactivo"}
                </Badge>
            );
        },
    },
    {
        accessorKey: "Fecha_Creacion",
        header: "Fecha de creación",
        cell: ({ row }) => {
            const user = row.original;
            const fecha = user.Fecha_Creacion || user.created_at || user.fecha_creacion;
            
            return fecha ? (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Calendar className="h-5 w-5 mr-2" />
                    <span className="text-center">{new Date(fecha).toLocaleDateString('es-ES', { 
                        day: '2-digit', 
                        month: '2-digit', 
                        year: 'numeric' 
                    })}</span>
                </div>
            ) : (
                <span className="text-muted-foreground text-base flex justify-center">Sin fecha</span>
            );
        },
    },
    {
        accessorKey: "Ultimo_Acceso",
        header: "Último acceso",
        cell: ({ row }) => {
            const user = row.original;
            const ultimoAcceso = user.Ultimo_Acceso || user.last_sign_in_at || user.ultimo_acceso;
            
            return ultimoAcceso ? (
                <div className="flex items-center justify-center space-x-1 text-base">
                    <Calendar className="h-5 w-5 mr-2" />
                    <span className="text-center">{new Date(ultimoAcceso).toLocaleDateString('es-ES', { 
                        day: '2-digit', 
                        month: '2-digit', 
                        year: 'numeric' 
                    })}</span>
                </div>
            ) : (
                <span className="text-muted-foreground text-base flex justify-center">Nunca</span>
            );
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const user = row.original;
            const isActive = user.isActive ?? user.activo ?? user.is_active ?? true;

            const handleToggleActive = async () => {
                try {
                    const userId = user.ID || user.id;
                    const newStatus = !isActive;
                    
                    await toggleUsuarioActivo(userId, newStatus, usuarioActualId);
                    
                    toast.success(
                        `Usuario ${newStatus ? "activado" : "desactivado"} correctamente`
                    );
                    
                    // Actualizar la tabla si se proporciona la función de callback
                    if (onUserUpdate) {
                        onUserUpdate();
                    }
                } catch (error) {
                    console.error("Error actualizando estado del usuario:", error);
                    toast.error("Error actualizando estado del usuario");
                }
            };

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-5 w-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/profile/${user.ID || user.id}`} className="flex items-center">
                                <Eye className="h-5 w-5 mr-2" />
                                Ver usuario
                            </Link>
                        </DropdownMenuItem>
                        {onEdit && (
                            <DropdownMenuItem 
                                onClick={() => onEdit(user)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-5 w-5 mr-2" />
                                Editar
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                            onClick={handleToggleActive}
                            className="flex items-center"
                        >
                            <Power className="h-5 w-5 mr-2" />
                            {isActive ? "Desactivar" : "Activar"}
                        </DropdownMenuItem>
                        
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
