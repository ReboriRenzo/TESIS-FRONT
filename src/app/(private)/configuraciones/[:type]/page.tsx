"use client";

import { useParams } from "next/navigation";
import { colorConfig } from "@/lib/forms/color.form";
import { modeloConfig } from "@/lib/forms/modelo.form";
import { marcaConfig } from "@/lib/forms/marca.form";
import DynamicForm from "@/components/DynamicForm";
import { insertarColor, obtenerTodosLosColores } from "@/lib/funciones/color";

export default function ConfiguracionesPage() {
    const { type } = useParams<{type: 'colores' | 'marca' | 'modelo'}>();
    const config = {
        colores: {
            form: colorConfig,
            submit: insertarColor,
            getData: obtenerTodosLosColores

        },
            marca: {
                form: marcaConfig,
            submit: insertarColor,
            getData: obtenerTodosLosColores
        },
        modelo: {
            form: modeloConfig,
            submit: insertarColor,
            getData: obtenerTodosLosColores
        }
    }[type];
    const handleSubmit = async (data: any) => {
        const result = await config.submit(data);
        console.log(result);
    };
    return (
        <div className="container mx-auto p-6">
            <DynamicForm config={config.form} onSubmit={handleSubmit} />
        </div>
    );
}