'use client';

import { modeloConfig } from "@/lib/forms/modelo.form";
import DynamicForm from "@/components/DynamicForm";

export default function ModeloPage() {
    return (
        <div className="container mx-auto p-6">
            <DynamicForm config={modeloConfig} />
        </div>
    );
}
