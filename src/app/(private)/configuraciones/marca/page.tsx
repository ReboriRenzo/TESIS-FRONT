"use client";

import DynamicForm from "@/components/DynamicForm";
import { marcaConfig } from "@/lib/forms/marca.form";


export default function MarcaPage() {
    return (
        <div className="container mx-auto p-6">
            <DynamicForm config={marcaConfig} />
        </div>
    );
}