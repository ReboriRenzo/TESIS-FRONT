"use client";

import { colorConfig } from "@/lib/forms/color.form";
import DynamicForm from "@/components/DynamicForm";

export default function ColorPage() {
    return (
        <div className="container mx-auto p-6">
            <DynamicForm config={colorConfig} />
        </div>
    );
}