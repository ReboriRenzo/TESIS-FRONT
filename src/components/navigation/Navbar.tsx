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
import { Menu, X, Home, Settings, Car, Users, Calendar, CheckSquare, ChevronDown, Palette, Building2, User, LogOut, Users2, Logs, BarChart3, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigationAccess } from "@/hooks/useRoleValidation";
import AlvearLogo from "@/components/AlvearLogo";
import { useTheme } from "@/context/ThemeProvider";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/home",
    icon: Home,
    authorizedRoles: ["ADMIN", "VENTAS", "GESTOR", "MECANICO"],
    rule: "any_of",
  },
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
        authorizedRoles: ["ADMIN", "VENTAS"],
        rule: "any_of",
      },
      {
        name: "Modelos",
        href: "/entidades/modelo",
        icon: Car,
        authorizedRoles: ["ADMIN", "VENTAS"],
        rule: "any_of",
      },
      {
        name: "Colores",
        href: "/entidades/colores",
        icon: Palette,
        authorizedRoles: ["ADMIN", "VENTAS"],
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
  const { theme, toggleTheme } = useTheme();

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
    <nav className="border-b dark:border-gray-700 border-gray-200 dark:bg-gray-900 bg-white backdrop-blur supports-[backdrop-filter]:dark:bg-gray-900 supports-[backdrop-filter]:bg-white">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo - Izquierda (pegado a la izquierda) */}
          <div className="flex items-center flex-shrink-0">
            <Link href="/home" className="flex items-center gap-2">
              <AlvearLogo />
              <span className="font-bold text-xl dark:text-white text-gray-900 whitespace-nowrap">Alvear Automotores</span>
            </Link>
          </div>

          {/* Desktop Navigation - Centro */}
          <div className="hidden md:flex items-center justify-center flex-1 gap-12">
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
                          "flex items-center space-x-2 px-6 py-2 rounded-lg text-sm font-medium transition-colors gap-2",
                          isActive
                            ? "dark:bg-red-600 bg-gray-900 text-white dark:hover:bg-red-700 hover:bg-gray-800"
                            : "dark:text-gray-200 text-gray-700 dark:hover:text-white hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-100"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                        <ChevronDown className="w-3 h-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48 dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                      {item.subItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = pathname === subItem.href;
                        
                        return (
                          <DropdownMenuItem 
                            key={subItem.name} 
                            asChild
                            className={cn(
                              "dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100 dark:hover:text-white hover:text-gray-900",
                              isSubActive && "dark:bg-red-600 bg-gray-900 text-white"
                            )}
                          >
                            <Link
                              href={subItem.href}
                              className="flex items-center space-x-2 w-full"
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
                    "flex items-center space-x-2 px-6 py-2 rounded-lg text-sm font-medium transition-colors gap-2",
                    isActive
                      ? "dark:bg-red-600 bg-gray-900 text-white dark:hover:bg-red-700 hover:bg-gray-800"
                      : "dark:text-gray-200 text-gray-700 dark:hover:text-white hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-100"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* User Avatar y Theme Toggle - Derecha (pegado a la derecha) */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Botón de cambio de tema */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="dark:text-gray-200 text-gray-700 dark:hover:text-white hover:text-gray-900 dark:hover:bg-gray-800 hover:bg-gray-100"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
            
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
              <DropdownMenuContent className="w-56 dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium dark:text-white text-gray-900">
                      {user?.user_metadata?.full_name || user?.email || "Usuario"}
                    </p>
                    <p className="w-[200px] truncate text-sm dark:text-gray-400 text-gray-600">
                      {user?.email || "usuario@ejemplo.com"}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator className="dark:bg-gray-700 bg-gray-200" />
                <DropdownMenuItem asChild className="dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100 dark:hover:text-white hover:text-gray-900">
                  <Link href="/account" className="flex items-center">
                    <User className="mr-2 h-4 w-4" />
                    <span>Perfil</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="dark:bg-gray-700 bg-gray-200" />
                <DropdownMenuItem 
                  className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 dark:hover:bg-gray-700 hover:bg-gray-100 cursor-pointer"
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

