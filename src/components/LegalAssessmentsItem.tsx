"use client";

import { FileIcon, CircleCheck, CircleX, Upload, Trash } from "lucide-react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemHeader, ItemMedia, ItemTitle } from "./ui/item";
import { Assessment } from "@/lib/interfaces/Assessment";
import { Button } from "./ui/button";
import { useRoleValidation } from "@/hooks/useRoleValidation";

export const LegalAssessmentsItem = ({ assessment, variant, onClick, onDelete }: { assessment: Assessment, variant: "outline" | "muted", onClick?: (key: string) => void, onDelete?: (key: string) => void }) => {
   
    const { userRole } = useRoleValidation({ authorizedRoles: ["ADMIN", "GESTOR"], rule: "any_of" });
    const canDeleteOrUpload = userRole === "ADMIN" || userRole === "GESTOR";
    
    return (
        <Item variant={variant}>
            <ItemHeader>
                <ItemTitle className="dark:text-white text-gray-900">{assessment.title}</ItemTitle>
            </ItemHeader>
            <ItemContent className="flex items-center flex-row gap-2 justify-between">
                <div className="flex items-center gap-2">
                    <ItemMedia variant="icon" className="dark:bg-gray-700 bg-gray-100">
                        {
                            assessment.link ? <CircleCheck stroke="green" /> : <CircleX stroke="red" />
                        }
                    </ItemMedia>
                    <ItemDescription className="dark:text-gray-300 text-gray-600">
                        {assessment.link ? (
                            // 🟢 CORRECCIÓN: Usamos 'span' en lugar de 'div' para evitar error de hidratación (div dentro de p)
                            <span className="flex items-center gap-2 justify-between w-full">
                                <Button variant="link" className="p-0 h-auto font-normal dark:text-gray-200 text-gray-700 dark:hover:text-white hover:text-gray-900" onClick={()=>{window.open(assessment.link, '_blank')}}>
                                    <FileIcon className="h-3 w-3 mr-2" /> Ver archivo
                                </Button>
                            </span>
                        ) : (
                            "No tiene"
                        )}
                    </ItemDescription>
                </div>
                {
                    canDeleteOrUpload && (
                    !assessment.link && onClick ? (
                        <ItemActions>
                            <Button variant="outline" onClick={()=>onClick(assessment.key)}
                            disabled={false}
                            >
                                <Upload className="h-3 w-3 " />
                                Subir archivo
                            </Button>
                        </ItemActions>
                    ) : (
                        <ItemActions>
                            <Button variant="destructive" onClick={()=>onDelete?.(assessment.key)} 
                            disabled={!canDeleteOrUpload} // Corregí disabled={canDeleteOrUpload} porque parecía invertido en tu lógica original, verifica si querías deshabilitarlo si TIENE permiso
                            size="icon" className="items-center justify-center">
                                <Trash className="h-3 w-3 " />
                            </Button>
                        </ItemActions>
                    ))
                }
                
            </ItemContent>
        </Item>
    )
}