"use client";
import DynamicForm from "@/components/DynamicForm";
import { mecanicaFluidosConfig } from "@/lib/forms/TecAss/mecanica_fluidos.form";
import { FormConfig } from "@/lib/forms/types";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { seguridadSuspensionConfig } from "@/lib/forms/TecAss/seg_suspencion.form";
import { estructuralCarroceriaConfig    } from "@/lib/forms/TecAss/estructura_carroceria.form";
import { inserResultTecAssessment } from "@/lib/funciones/tecAssessments";
import { getResultTecAssessmentByCarAndAssessment } from "@/lib/funciones/vehiculos";
import { toast } from "sonner";
import { useEffect, useState } from "react";


export default function AssessmentPage() {
  const { id, assessment } = useParams();
  const [existingData, setExistingData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const assessmentMap = [
    {
      id: 1,
      form: mecanicaFluidosConfig
    },
    {
      id: 2,
      form: seguridadSuspensionConfig
    },
    {
      id: 3,
      form: estructuralCarroceriaConfig
    }
  ]

  // Cargar datos existentes si los hay
  useEffect(() => {
    const loadExistingData = async () => {
      if (!id || !assessment) return;
      
      try {
        const result = await getResultTecAssessmentByCarAndAssessment(Number(id), Number(assessment));
        setExistingData(result.Contenido);
        console.log("Datos existentes cargados:", result.Contenido);
      } catch (error) {
        console.log("No hay datos existentes para esta evaluación");
        setExistingData(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadExistingData();
  }, [id, assessment]);

  const handleSubmit = async (data: any) => {
    const result = await inserResultTecAssessment({
      ID_Evaluacion: Number(assessment),
      Contenido: data,
      ID_VEHICULO: Number(id)
    });
    console.log(result);
    if(result) {
      toast.success("Evaluación guardada correctamente");
    } else {
      toast.error("Error al guardar la evaluación");
    }
  }
  return (
    <div className="container mx-auto p-6 space-y-6">
        <Link href={`/car/${id}`} className="flex items-center gap-2">
            <Button variant="link">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
            </Button>
        </Link>
      {
        isLoading ? (
          <div className="flex justify-center items-center p-8">
            <div className="text-muted-foreground">Cargando formulario...</div>
          </div>
        ) : assessment && id && (
          <DynamicForm 
            config={assessmentMap.find(e => e.id.toString() === assessment)?.form as FormConfig} 
            onSubmit={handleSubmit}
            defaultValues={existingData}
          />
        )
      }
    </div>
  );
}