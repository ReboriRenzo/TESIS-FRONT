"use client";
import DynamicForm from "@/components/DynamicForm";
import { mecanicaFluidosConfig } from "@/lib/forms/TecAss/mecanica_fluidos.form";
import { FormConfig } from "@/lib/forms/types";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { seguridadSuspensionConfig } from "@/lib/forms/TecAss/seg_suspencion.form";
import { estructuralCarroceriaConfig    } from "@/lib/forms/TecAss/estructura_carroceria.form";
import { inserResultTecAssessment } from "@/lib/funciones/tecAssessments";
import { getResultTecAssessmentByCarAndAssessment } from "@/lib/funciones/vehiculos";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { registrarAccion } from "@/lib/utils/auditoria";


export default function AssessmentPage() {
  const { id, assessment } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [existingData, setExistingData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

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
        if (result && result.Contenido) {
          setExistingData(result.Contenido);
          console.log("Datos existentes cargados:", result.Contenido);
        } else {
          setExistingData(null);
        }
      } catch (error) {
        console.error("Error cargando datos existentes:", error);
        setExistingData(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadExistingData();
  }, [id, assessment]);

  const handleSubmit = async (data: any) => {
    console.log("handleSubmit llamado con datos:", data);
    console.log("Datos recibidos del formulario:", JSON.stringify(data, null, 2));
    
    // Validar que los datos no estén vacíos
    if (!data || Object.keys(data).length === 0) {
      toast.error("El formulario está vacío. Por favor, complete todos los campos.");
      return;
    }
    
    setIsSaving(true);
    try {
      console.log("Guardando evaluación técnica...");
      console.log("ID_Evaluacion:", Number(assessment));
      console.log("ID_VEHICULO:", Number(id));
      console.log("Contenido:", data);
      
      const result = await inserResultTecAssessment({
        ID_Evaluacion: Number(assessment),
        Contenido: data,
        ID_VEHICULO: Number(id)
      });
      
      console.log("Evaluación guardada exitosamente:", result);
      
      // Verificar que se guardó correctamente
      if (!result || !result.ID) {
        throw new Error("No se recibió confirmación de que la evaluación se guardó");
      }
      
      // Registrar en auditoría
      const assessmentNames: Record<number, string> = {
        1: "Mecánica y Fluidos",
        2: "Seguridad y Suspensión",
        3: "Estructura y Carrocería"
      };
      
      await registrarAccion(
        user?.id,
        `Guardó evaluación técnica: ${assessmentNames[Number(assessment)] || `Evaluación ${assessment}`}`,
        Number(id),
        { evaluacion_id: Number(assessment), evaluacion_nombre: assessmentNames[Number(assessment)] }
      );
      
      // Notificar a otros componentes que la evaluación se actualizó
      if (typeof window !== 'undefined') {
        localStorage.setItem('assessment_updated', Date.now().toString());
        // Disparar un evento personalizado
        window.dispatchEvent(new Event('assessment_updated'));
      }
      
      // Mostrar mensaje de éxito más visible
      toast.success("¡Guardado con éxito!", {
        description: "La evaluación técnica ha sido guardada correctamente",
        duration: 2000,
      });
      
      // Esperar un momento para que el usuario vea el mensaje y luego redirigir
      setTimeout(() => {
        // Usar window.location para forzar una recarga completa de la página
        window.location.href = `/car/${id}`;
      }, 1500);
    } catch (error: any) {
      console.error("Error al guardar la evaluación:", error);
      console.error("Detalles del error:", {
        message: error.message,
        stack: error.stack,
        error: error
      });
      toast.error(error.message || "Error al guardar la evaluación");
      setIsSaving(false);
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
            isLoading={isSaving}
          />
        )
      }
    </div>
  );
}