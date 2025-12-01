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
                <div className="flex items-center space-x-1">
                    <User className="h-3 w-3 mr-2" />
                    {user.Nombre || user.display_name || user.name}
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
                <div className="flex items-center space-x-1">
                    <Mail className="h-3 w-3 mr-2" />
                    <span className="truncate max-w-[200px]">
                        {user.Email || user.email}
                    </span>
                </div>
            ) : (
                <span className="text-muted-foreground">Sin email</span>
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
                    switch (role.toLowerCase()) {
                        case 'admin':
                        case 'administrador':
                            return 'destructive';
                        case 'user':
                        case 'usuario':
                            return 'default';
                        case 'manager':
                        case 'gerente':
                            return 'secondary';
                        default:
                            return 'outline';
                    }
                }
                return 'outline';
            };

            const getRoleLabel = (role: string | number) => {
                if (typeof role === 'string') {
                    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
                }
                return `Rol ${role}`;
            };

            return role ? (
                <Badge variant={getRoleVariant(role)}>
                    <Shield className="h-3 w-3 mr-1" />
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
                    <UserCheck className="h-3 w-3 mr-1" />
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
                <div className="flex items-center space-x-1">
                    <Calendar className="h-3 w-3 mr-2" />
                    {new Date(fecha).toLocaleDateString('es-ES', { 
                        day: '2-digit', 
                        month: '2-digit', 
                        year: 'numeric' 
                    })}
                </div>
            ) : (
                <span className="text-muted-foreground">Sin fecha</span>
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
                <div className="flex items-center space-x-1">
                    <Calendar className="h-3 w-3 mr-2" />
                    {new Date(ultimoAcceso).toLocaleDateString('es-ES', { 
                        day: '2-digit', 
                        month: '2-digit', 
                        year: 'numeric' 
                    })}
                </div>
            ) : (
                <span className="text-muted-foreground">Nunca</span>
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
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/profile/${user.ID || user.id}`} className="flex items-center">
                                <Eye className="h-4 w-4 mr-2" />
                                Ver usuario
                            </Link>
                        </DropdownMenuItem>
                        {onEdit && (
                            <DropdownMenuItem 
                                onClick={() => onEdit(user)}
                                className="flex items-center cursor-pointer"
                            >
                                <Pencil className="h-4 w-4 mr-2" />
                                Editar
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                            onClick={handleToggleActive}
                            className="flex items-center"
                        >
                            <Power className="h-4 w-4 mr-2" />
                            {isActive ? "Desactivar" : "Activar"}
                        </DropdownMenuItem>
                        
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
