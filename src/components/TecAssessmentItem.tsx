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
    const [isLoading, setIsLoading] = useState(true);
    
    const getResult = async () => {
        try {
            setIsLoading(true);
            const res = await getResultTecAssessmentByCarAndAssessment(Number(id), Number(idAssessment));
            console.log(`TecAssessmentItem [${idAssessment}] - Resultado obtenido:`, res);
            setResult(res);
        } catch (error) {
            console.error(`TecAssessmentItem [${idAssessment}] - Error obteniendo resultado:`, error);
            setResult(null);
        } finally {
            setIsLoading(false);
        }
    }
    
    useEffect(() => {
        console.log(`TecAssessmentItem [${idAssessment}] - Montando componente, cargando datos...`);
        getResult();
    }, [id, idAssessment]);
    
    // Recargar cuando la página se vuelve a enfocar o cuando se detecta un cambio en la URL
    useEffect(() => {
        const handleFocus = () => {
            console.log(`TecAssessmentItem [${idAssessment}] - Página enfocada, recargando datos...`);
            getResult();
        };
        
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                console.log(`TecAssessmentItem [${idAssessment}] - Página visible, recargando datos...`);
                getResult();
            }
        };
        
        // Recargar cuando se detecta que la página se recargó (usando storage event)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'assessment_updated' && e.newValue) {
                console.log(`TecAssessmentItem [${idAssessment}] - Evaluación actualizada detectada, recargando...`);
                getResult();
                localStorage.removeItem('assessment_updated');
            }
        };
        
        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('storage', handleStorageChange);
        
        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [id, idAssessment]);
   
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
        <Item variant="outline" className="col-span-1 dark:hover:bg-gray-700 hover:bg-gray-100 transition-colors duration-100 cursor-pointer" >
        <ItemHeader>
            <ItemTitle className="dark:text-white text-gray-900">{title}</ItemTitle>
            <Badge variant={result && result.Contenido ? "default" : "destructive"}>
                {result && result.Contenido ? "Evaluado" : "No evaluado"}
            </Badge>
        </ItemHeader>
        <ItemContent>
            <ItemDescription className="dark:text-gray-300 text-gray-600">
            {description}
            </ItemDescription>
            {result?.Contenido && (
                <ItemDescription className="dark:text-gray-300 text-gray-600">
                   <span className="text-md font-bold dark:text-white text-gray-900">Respuestas correctas: {getResultContent()}</span>
                </ItemDescription>
            )}
        </ItemContent>
       
        </Item>
    </Link>
  );
}