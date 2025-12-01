'use client';

import * as React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Option {
    label: string;
    value: string;
}

interface MultiSelectProps {
    options: Option[];
    selected: Option[];
    onChange: (selected: Option[]) => void;
    placeholder?: string;
    className?: string;
}

export function MultiSelect({
    options,
    selected,
    onChange,
    placeholder = "Seleccionar...",
    className
}: MultiSelectProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [inputValue, setInputValue] = React.useState("");
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleUnselect = (option: Option) => {
        onChange(selected.filter((s) => s.value !== option.value));
    };

    const handleSelect = (option: Option) => {
        if (!selected.find((s) => s.value === option.value)) {
            onChange([...selected, option]);
        }
        setInputValue("");
        setIsOpen(false);
    };

    const selectables = options.filter((option) => {
        return !selected.find((selected) => selected.value === option.value);
    });

    const filteredOptions = selectables.filter((option) =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
    );

    return (
        <div className={`relative ${className}`}>
            <div className="min-h-[38px] w-full rounded-md border dark:border-gray-600 border-gray-300 dark:bg-gray-700 bg-white px-3 py-2 text-sm dark:text-white text-gray-900 ring-offset-background focus-within:ring-2 focus-within:ring-red-600 focus-within:ring-offset-2">
                <div className="flex flex-wrap gap-1">
                    {selected.map((option) => (
                        <Badge key={option.value} variant="secondary" className="bg-red-600 text-white hover:bg-red-700">
                            {option.label}
                            <button
                                className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
                                onClick={() => handleUnselect(option)}
                            >
                                <X className="h-3 w-3 text-white hover:text-gray-200" />
                            </button>
                        </Badge>
                    ))}
                    <input
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => {
                            setInputValue(e.target.value);
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                        placeholder={selected.length === 0 ? placeholder : undefined}
                        className="flex-1 bg-transparent outline-none dark:text-white text-gray-900 dark:placeholder:text-gray-400 placeholder:text-gray-500"
                    />
                </div>
            </div>
            {isOpen && filteredOptions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 rounded-md border dark:border-gray-700 border-gray-200 dark:bg-gray-800 bg-white dark:text-gray-200 text-gray-900 shadow-md">
                    <div className="max-h-[200px] overflow-auto p-1">
                        {filteredOptions.map((option) => (
                            <div
                                key={option.value}
                                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none dark:hover:bg-gray-700 hover:bg-gray-100 dark:hover:text-white hover:text-gray-900"
                                onClick={() => handleSelect(option)}
                            >
                                {option.label}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
} 