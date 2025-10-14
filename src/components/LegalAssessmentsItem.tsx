"use client";

import { FileIcon, CircleCheck, CircleX, Upload, Trash } from "lucide-react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemHeader, ItemMedia, ItemTitle } from "./ui/item";
import { Assessment } from "@/lib/interfaces/Assessment";
import { Button } from "./ui/button";
import { User } from "@/lib/interfaces/user";

export const LegalAssessmentsItem = ({ assessment, variant, onClick, onDelete, userProfile }: { assessment: Assessment, variant: "outline" | "muted", onClick?: (key: string) => void, onDelete?: (key: string) => void, userProfile?: User }) => {
    const canDeleteOrUpload = userProfile?.role === "ADMIN" || userProfile?.role === "GESTOR";
    return (
        <Item variant={variant}>
            
            <ItemHeader>
                <ItemTitle>{assessment.title}</ItemTitle>
            </ItemHeader>
            <ItemContent className="flex items-center flex-row gap-2 justify-between">
                <div className="flex items-center gap-2">
                    <ItemMedia variant="icon" className="bg-neutral-100">
                        {
                            assessment.link ? <CircleCheck stroke="green" /> : <CircleX stroke="red" />
                        }
                    </ItemMedia>
                    <ItemDescription>
                        {assessment.link ?(
                            <div className="flex items-center gap-2 justify-between">
                                <Button variant="link" onClick={()=>{window.open(assessment.link, '_blank')}}>
                                    <FileIcon className="h-3 w-3 mr-2" /> Ver archivo
                                </Button>
                               
                            </div>
                            )
                        :
                        "No tiene"
                    }
                    </ItemDescription>
                </div>
                {
                    !assessment.link && onClick ?(
                        <ItemActions>
                            <Button variant="outline" onClick={()=>onClick(assessment.key)}
                            disabled={canDeleteOrUpload}
                            >
                                <Upload className="h-3 w-3 " />
                                Subir archivo
                            </Button>
                        </ItemActions>
                    ) : (
                        <ItemActions>
                            <Button variant="destructive" onClick={()=>onDelete?.(assessment.key)} 
                            disabled={canDeleteOrUpload}
                            size="icon" className="items-center justify-center">
                                <Trash className="h-3 w-3 " />
                            </Button>
                        </ItemActions>
                    )
                }
                
            </ItemContent>
        </Item>
    )
}