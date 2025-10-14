"use client";

import { Item, ItemContent, ItemDescription, ItemHeader, ItemMedia, ItemTitle } from "@/components/ui/item";
import { CircleCheck, CircleX, AlertCircle } from "lucide-react";
import { Badge } from "./ui/badge";
import Link from "next/link";
import { TecAssessmentResult } from "@/lib/interfaces/Assessment";
import { useEffect, useState } from "react";
import { getResultTecAssessmentByCarAndAssessment } from "@/lib/funciones/vehiculos";


export default function TecAssessmentItem({ 
  title, 
  description, 
  id, 
  idAssessment, 

}: { 
  title: string, 
  description: string, 
  id: string, 
  idAssessment: string, 
}) {
    const [result, setResult] = useState<TecAssessmentResult | null>(null);
    const getResult = async () => {
        try {
            const res = await getResultTecAssessmentByCarAndAssessment(Number(id), Number(idAssessment));
            console.log(res);
            setResult(res as unknown as TecAssessmentResult);
        } catch (error) {
            console.log("No hay resultado para este assessment:", error);
            setResult(null);
        }
    }
    useEffect(() => {
        getResult();
    }, []);
   
    const getResultContent = () => {
        if (!result?.Contenido || typeof result.Contenido !== 'object') {
            return "0/0";
        }
        
        // Contar respuestas true y false en el objeto Contenido
        const contenido = result.Contenido;
        let correctAnswers = 0;
        let totalAnswers = 0;
        
        // Iterar sobre las propiedades del objeto
        Object.values(contenido).forEach((value: any) => {
            if (typeof value === 'boolean') {
                totalAnswers++;
                if (value === true) {
                    correctAnswers++;
                }
            }
        });
        
        return `${correctAnswers}/${totalAnswers}`;
    }



 

    return (
    <Link href={`/car/${id}/assessments/${idAssessment.toString()}`}>
        <Item variant="outline" className="col-span-1 hover:bg-accent/50 transition-colors duration-100 cursor-pointer" >
        <ItemHeader>
            <ItemTitle>{title}</ItemTitle>
            <Badge variant={result ? "default" : "destructive"}>
                {result ? "Evaluado" : "No evaluado"}
            </Badge>
        </ItemHeader>
        <ItemContent>
            <ItemDescription>
            {description}
            </ItemDescription>
            {result?.Contenido && (
                <ItemDescription>
                   <span className="text-md font-bold">Respuestas correctas: {getResultContent()}</span>
                </ItemDescription>
            )}
        </ItemContent>
       
        </Item>
    </Link>
  );
}