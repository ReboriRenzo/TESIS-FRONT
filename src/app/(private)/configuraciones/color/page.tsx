"use client";
import { useState, useEffect} from "react";
import { colorConfig } from "@/lib/forms/color.form";
import DynamicForm from "@/components/DynamicForm";
import { insertarColor, obtenerTodosLosColores } from "@/lib/funciones/color";
import { CreateColor, Color } from "@/lib/interfaces/color";
export default function ColorPage() {
    const [colors, setColors] = useState<Color[]>([]);

    useEffect(() => {
        const fetchColors = async () => {
            const colors = await obtenerTodosLosColores();
            setColors(colors);
        };
        fetchColors();
    }, []);
    
    const handleSubmit = async (data: CreateColor) => {
        console.log(data);
        const new_color = await insertarColor(data);
        setColors([...colors, new_color]);
    };
    return (
        <div className="container mx-auto p-6 flex flex-col gap-4">
            <DynamicForm config={colorConfig} onSubmit={handleSubmit} />

            <div className="mt-4 border-2 bg-neutral-200 p-4 rounded-md">
                <ul>
                    {
                        colors.length > 0 ? colors.map((color: Color) => (
                            <li key={color.ID}>{color.ID} - {color.Nombre}</li>
                        )) : <li>No hay colores</li>
                    }
                </ul>
            </div>
        </div>
    );  
}