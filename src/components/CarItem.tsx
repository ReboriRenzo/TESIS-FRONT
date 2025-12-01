import { Label } from "@/components/ui/label";

// Función para obtener el código hexadecimal de un color por su nombre
function obtenerHexColor(nombreColor: string): string {
    if (!nombreColor) return "#808080"; // Gris por defecto
    
    const colorNormalizado = nombreColor.toUpperCase().trim();
    
    // Mapeo de colores comunes
    const coloresMap: Record<string, string> = {
        "VERDE": "#22c55e",
        "GREEN": "#22c55e",
        "BLANCO": "#ffffff",
        "WHITE": "#ffffff",
        "NEGRO": "#000000",
        "BLACK": "#000000",
        "ROJO": "#ef4444",
        "RED": "#ef4444",
        "AZUL": "#3b82f6",
        "BLUE": "#3b82f6",
        "AMARILLO": "#eab308",
        "YELLOW": "#eab308",
        "GRIS": "#6b7280",
        "GRAY": "#6b7280",
        "GREY": "#6b7280",
        "PLATA": "#94a3b8",
        "SILVER": "#94a3b8",
        "NARANJA": "#f97316",
        "ORANGE": "#f97316",
        "MARRÓN": "#92400e",
        "BROWN": "#92400e",
        "MARRON": "#92400e",
    };
    
    return coloresMap[colorNormalizado] || "#808080"; // Si no se encuentra, usar gris
}

export const CarItem = ({ label, value, icon }: { label: string, value: string, icon?: React.ReactNode }) => {
    // Si es el campo Color, mostrar un círculo en lugar del texto
    const isColor = label.toLowerCase() === "color";
    const hexColor = isColor ? obtenerHexColor(value) : null;
    
    return (
      <div className="flex items-center gap-3 ">
        <div className="flex items-center gap-1">
            {icon}
            <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">{label}:</Label>
        </div>
        {isColor && hexColor ? (
            <div
                className="w-6 h-6 rounded-full border-2 dark:border-gray-600 border-gray-300 shadow-sm"
                style={{
                    backgroundColor: hexColor,
                }}
                title={value}
            />
        ) : (
            <Label className="text-sm font-medium dark:text-white text-gray-900">{value}</Label>
        )}
      </div>
    )
  }