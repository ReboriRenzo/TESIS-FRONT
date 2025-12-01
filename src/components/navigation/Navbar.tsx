"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Menu, X, Home, Settings, Car, Users, Calendar, CheckSquare, ChevronDown, Palette, Building2, User, LogOut, Users2, Logs, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigationAccess } from "@/hooks/useRoleValidation";

const navigationItems = [
  {
    name: "Vehículos",
    href: "#",
    icon: Car,
    authorizedRoles: ["ADMIN", "VENTAS", "GESTOR"],
    rule: "any_of",
    subItems: [
      {
        name: "Vehículos",
        href: "/entidades/vehiculos",
        icon: Car,
        authorizedRoles: ["ADMIN", "VENTAS", "GESTOR"],
        rule: "any_of",
      },
      {
        name: "Marcas",
        href: "/entidades/marca",
        icon: Building2,
        authorizedRoles: ["ADMIN"],
        rule: "any_of",
      },
      {
        name: "Modelos",
        href: "/entidades/modelo",
        icon: Car,
        authorizedRoles: ["ADMIN"],
        rule: "any_of",
      },
      {
        name: "Colores",
        href: "/entidades/colores",
        icon: Palette,
        authorizedRoles: ["ADMIN"],
        rule: "any_of",
      }
    ]
  },
  {
    name: "Proveedores",
    href: "/entidades/proveedores",
    icon: Users,
    authorizedRoles: ["ADMIN", "VENTAS"],
    rule: "any_of",
  },
  {
    name: "Clientes",
    href: "/entidades/cliente",
    icon: Users,
  },
  {
    name: "Usuarios",
    href: "#",
    icon: Users2,
    authorizedRoles: ["ADMIN", "RRHH"],
    rule: "any_of",
    subItems: [
      {
        name: "Usuarios",
        href: "/entidades/usuarios",
        icon: Users2,
        authorizedRoles: ["ADMIN", "RRHH"],
        rule: "any_of",
      },
      {
        name: "Auditoria",
        href: "/entidades/auditoria",
        icon: Logs,
        authorizedRoles: ["ADMIN", "RRHH"],
        rule: "any_of",
      }
    ],
  },
  {
    name: "Citas",
    href: "/dates",
    icon: Calendar,
    authorizedRoles: ["ADMIN", "VENTAS"],
    rule: "any_of",
  },
  {
    name: "Clientes",
    href: "/entidades/cliente",
    icon: Users,
    authorizedRoles: ["ADMIN", "VENTAS"],
    rule: "any_of",
  },
  {
    name: "Informes",
    href: "/entidades/informes",
    icon: BarChart3,
    authorizedRoles: ["ADMIN"],
    rule: "any_of",
  },
  {
    name: "Vehículos",
    href: "/entidades/vehiculos",
    icon: Car,
    authorizedRoles: ["MECANICO"],
    rule: "any_of",
  }
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  // Pre-validar todos los items de navegación
  const validatedNavigationItems = navigationItems.map(item => {
    const { shouldShow: canShowMainItem } = useNavigationAccess(
      item.authorizedRoles || [], 
      (item.rule as "any_of" | "all_of") || "any_of"
    );

    const validatedSubItems = item.subItems?.map(subItem => {
      const { shouldShow: canShowSubItem } = useNavigationAccess(
        subItem.authorizedRoles || [], 
        (subItem.rule as "any_of" | "all_of") || "any_of"
      );

      return {
        ...subItem,
        canShow: canShowSubItem
      };
    }).filter(subItem => subItem.canShow) || [];

    return {
      ...item,
      canShow: canShowMainItem,
      subItems: validatedSubItems
    };
  }).filter(item => item.canShow);

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/home" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Car className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">AutoManager</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {validatedNavigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || 
                (item.subItems && item.subItems.some(subItem => pathname === subItem.href));
              
              // Si tiene subItems, renderizar dropdown
              if (item.subItems && item.subItems.length > 0) {
                return (
                  <DropdownMenu key={item.name}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className={cn(
                          "flex items-center space-x-2 p-2 rounded-xl text-xs font-medium transition-colors gap-2",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                        <ChevronDown className="w-3 h-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48">
                      {item.subItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = pathname === subItem.href;
                        
                        return (
                          <DropdownMenuItem key={subItem.name} asChild>
                            <Link
                              href={subItem.href}
                              className={cn(
                                "flex items-center space-x-2 w-full",
                                isSubActive && "bg-accent"
                              )}
                            >
                              <SubIcon className="w-4 h-4" />
                              <span>{subItem.name}</span>
                            </Link>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              }
              
              // Si no tiene subItems, renderizar link normal
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center space-x-2 p-2 rounded-xl text-xs font-medium transition-colors gap-2",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* User Avatar */}
          <div className="flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.user_metadata?.avatar_url} alt="Usuario" />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user?.user_metadata?.full_name 
                        ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()
                        : user?.email 
                        ? user.email.substring(0, 2).toUpperCase()
                        : <User className="h-4 w-4" />
                      }
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">
                      {user?.user_metadata?.full_name || user?.email || "Usuario"}
                    </p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {user?.email || "usuario@ejemplo.com"}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/account" className="flex items-center">
                    <User className="mr-2 h-4 w-4" />
                    <span>Perfil</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-red-600 focus:text-red-600 cursor-pointer"
                  onClick={() => signOut()}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Cerrar sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}

