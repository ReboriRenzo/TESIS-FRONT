"use client";
import { useParams } from "next/navigation";
import { obtenerVehiculo } from "@/lib/funciones/vehiculos";
import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Building2, Calendar, Car, Check, Link, Palette, X } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { ScrollArea } from "@/components/ui/scroll-area"
import { LegalAssessmentsItem } from "@/components/LegalAssessmentsItem";
import {FileUpload} from "@/components/ui/file-upload";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { actualizarCampoVehiculo } from "@/lib/funciones/vehiculos";
import { uploadFileToStorage, deleteFileFromStorage, extractFilePathFromUrl } from "@/lib/storage";
import { toast } from "sonner";
import { changeStateVehiculo } from "@/lib/funciones/vehiculos";
import { getAllTecAssessments } from "@/lib/funciones/tecAssessments";
import { TecAssessment } from "@/lib/interfaces/Assessment";
import TecAssessmentItem from "@/components/TecAssessmentItem";
import { Citas } from "@/lib/interfaces/Citas";
import { getDateByCarId } from "@/lib/funciones/citas";
import { DateItem } from "@/components/DateItem";
import DynamicForm from "@/components/DynamicForm";
import { citasConfig, obtenerOpcionesClientes } from "@/lib/forms/citas.form";
import { insertarCita } from "@/lib/funciones/citas";
import { CarItem } from "@/components/CarItem";
import { useAuth } from "@/context/AuthProvider";
import { obtenerUsuarioPorId } from "@/lib/funciones/users";
import { useRoleValidation } from "@/hooks/useRoleValidation";
import { getResultTecAssessmentByCarAndAssessment } from "@/lib/funciones/vehiculos";
import { registrarAccion } from "@/lib/utils/auditoria";

export default function CarPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [car, setCar] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [allTecAssessmentsCompleted, setAllTecAssessmentsCompleted] = useState(false);
  
  // Verificar si el usuario es mecánico o gestor
  const { isMecanico, isGestor } = useRoleValidation({
    authorizedRoles: ["MECANICO", "GESTOR"],
    rule: "any_of"
  });
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [tecAssessments, setTecAssessments] = useState<TecAssessment[]>([]);
  const [citas, setCitas] = useState<Citas[]>([]);
  const [openNewDate, setOpenNewDate] = useState(false);
  const [newDate, setNewDate] = useState<Citas | null>(null);

  // Función para verificar si todas las evaluaciones técnicas están completas
  const checkAllTecAssessmentsCompleted = async () => {
    if (!car || tecAssessments.length === 0) return false;
    
    try {
      const results = await Promise.all(
        tecAssessments.map(assessment => 
          getResultTecAssessmentByCarAndAssessment(Number(id), assessment.ID)
        )
      );
      
      // Verificar que todas las evaluaciones tengan resultados
      const allCompleted = results.every(result => result !== null && result.Contenido !== null);
      setAllTecAssessmentsCompleted(allCompleted);
      return allCompleted;
    } catch (error) {
      console.error("Error verificando evaluaciones técnicas:", error);
      return false;
    }
  };

  // Función para verificar si todas las evaluaciones legales están completas
  const checkAllLegalAssessmentsCompleted = () => {
    if (!car) return false;
    const allCompleted = assessmentsMap.every(assessment => car[assessment.key] !== null && car[assessment.key] !== undefined);
    return allCompleted;
  };

  useEffect(() => {
    const fetchCar = async () => {
      // Obtener datos del usuario actual
      if (user?.id) {
        try {
          const userData = await obtenerUsuarioPorId(user.id);
          setCurrentUser(userData);
        } catch (error) {
          console.error("Error obteniendo usuario:", error);
        }
      }
      
      const car = await obtenerVehiculo(Number(id));
      console.log(car);
      setCar(car);
      const assessments = await getAllTecAssessments();
      setTecAssessments(assessments);
      /* getTecAssessmentsWithResults(); */
      getCitas(Number(id));
    };
    fetchCar();
  }, [id, user?.id]);
  
  // Recargar datos cuando la página se vuelve a enfocar (cuando se vuelve de otra página)
  useEffect(() => {
    const handleFocus = async () => {
      if (id && car) {
        // Recargar el vehículo y evaluaciones técnicas
        const updatedCar = await obtenerVehiculo(Number(id));
        setCar(updatedCar);
        const assessments = await getAllTecAssessments();
        setTecAssessments(assessments);
      }
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Verificar evaluaciones cuando cambien los datos
  useEffect(() => {
    if (car && tecAssessments.length > 0) {
      checkAllTecAssessmentsCompleted();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [car, tecAssessments, id]);

  const getCitas = async (id: number) => {
    try {
      const citas = await getDateByCarId(id);
      setCitas(citas);
    } catch (error) {
      toast.error("Error al cargar las citas");
      console.error("Error al cargar las citas:", error);
    }
  }
  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error("No hay archivos seleccionados");
      return;
    }

    if (!key) {
      toast.error("No se ha seleccionado un campo para actualizar");
      return;
    }

    setIsUploading(true);

    try {
      
      const file = selectedFiles[0];
      
      // Subir archivo a Supabase Storage
      const uploadResult = await uploadFileToStorage(
        file, 
        'assessments', 
        `vehiculo-${id}/${key}`
      );

      if (!uploadResult.success || !uploadResult.url) {
        throw new Error(uploadResult.error || "Error subiendo archivo");
      }

      // Actualizar el campo del vehículo con la URL del archivo
      const updatedCar = await actualizarCampoVehiculo(
        Number(id), 
        key, 
        uploadResult.url
      );

      setCar(updatedCar);
      console.log(updatedCar);
      setSelectedFiles([]);
      setOpen(false);
      setKey("");
      toast.success("Archivo subido correctamente");

      // Si el vehículo está en estado "Iniciado" (6), cambiar a "Apartado Legal" (1)
      if(updatedCar.ID_Estado === 6) {
        await changeStateVehiculo(Number(id), 1, user?.id);
        setCar({...updatedCar, ID_Estado: 1});
        toast.success("El vehículo ahora está en proceso de apartado legal");
        return;
      }

      // Verificar que todas las 4 evaluaciones legales estén completas antes de pasar a "Apartado Técnico" (2)
      const todasEvaluacionesLegalesCompletas = 
        updatedCar.Titulo_Automotor !== null && 
        updatedCar.Cero_Ocho !== null && 
        updatedCar.Cedula_Verde !== null && 
        updatedCar.Informe_Automotor !== null;

      // Solo cambiar a estado 2 (Apartado Técnico) si:
      // 1. El vehículo está en estado 1 (Apartado Legal)
      // 2. TODAS las 4 evaluaciones legales están completas
      if (updatedCar.ID_Estado === 1 && todasEvaluacionesLegalesCompletas) {
        await changeStateVehiculo(Number(id), 2, user?.id);
        setCar({...updatedCar, ID_Estado: 2});
        toast.success("Todas las evaluaciones legales completadas. El vehículo ahora está en evaluación técnica");
        return;
      }

    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al subir el archivo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFilesSelected = (files: File[]) => {
    setSelectedFiles(files);
  };

  const handleFileRemove = (file: File) => {
    setSelectedFiles(prev => prev.filter(f => f !== file));
  };

  const handleDelete = async (key: string) => {
    if (!car || !car[key]) {
      toast.error("No hay archivo para eliminar");
      return;
    }

    try {
      const filePath = extractFilePathFromUrl(car[key]);
      
      if (!filePath) {
        throw new Error("No se pudo extraer la ruta del archivo");
      }

      const deleteResult = await deleteFileFromStorage(filePath, 'assessments');

      if (!deleteResult.success) {
        throw new Error(deleteResult.error || "Error eliminando archivo del storage");
      }
      const updatedCar = await actualizarCampoVehiculo(
        Number(id), 
        key, 
        null
      );

      setCar(updatedCar);
      toast.success("Archivo eliminado correctamente");

    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al eliminar el archivo");
    }
  };

  const handleApproveVehicle = async () => {
    try {
      // Verificar que todas las evaluaciones técnicas estén completas
      const allCompleted = await checkAllTecAssessmentsCompleted();
      
      if (!allCompleted) {
        toast.error("Debe completar todas las evaluaciones técnicas antes de aprobar el vehículo");
        return;
      }

      await changeStateVehiculo(Number(id), 3, user?.id);
      setCar({...car, ID_Estado: 3});
      toast.success("Vehículo aprobado correctamente");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al aprobar el vehículo");
    }
  };

  // Función para aprobar evaluación técnica (solo para mecánicos)
  const handleApproveTecAssessment = async () => {
    try {
      // Verificar que todas las evaluaciones técnicas estén completas
      const allCompleted = await checkAllTecAssessmentsCompleted();
      
      if (!allCompleted) {
        toast.error("Debe completar todas las evaluaciones técnicas antes de aprobar");
        return;
      }

      // Cambiar el estado a "Venta" (3)
      await changeStateVehiculo(Number(id), 3, user?.id);
      setCar({...car, ID_Estado: 3});
      
      toast.success("Evaluación técnica aprobada. El vehículo ahora está en estado de Venta");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al aprobar la evaluación técnica");
    }
  };

  // Función para iniciar evaluación legal (solo para gestores) - cambiar de INICIADO (6) a EVALUACION LEGAL (1)
  const handleStartLegalAssessment = async () => {
    try {
      if (car.ID_Estado !== 6) {
        toast.error("Solo se pueden iniciar evaluaciones legales para vehículos en estado INICIADO");
        return;
      }

      // Cambiar el estado a "Apartado Legal" (1)
      await changeStateVehiculo(Number(id), 1, user?.id);
      setCar({...car, ID_Estado: 1});
      
      toast.success("Evaluación legal iniciada. El vehículo ahora está en estado de Evaluación Legal");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al iniciar la evaluación legal");
    }
  };

  // Función para aprobar evaluación legal (solo para gestores)
  const handleApproveLegalAssessment = async () => {
    try {
      // Verificar que todas las evaluaciones legales estén completas
      const allCompleted = checkAllLegalAssessmentsCompleted();
      
      if (!allCompleted) {
        toast.error("Debe completar todas las evaluaciones legales antes de aprobar");
        return;
      }

      // Cambiar el estado a "Apartado Técnico" (2) automáticamente
      await changeStateVehiculo(Number(id), 2, user?.id);
      setCar({...car, ID_Estado: 2});
      
      toast.success("Evaluación legal completada. El vehículo ahora está en estado de Evaluación Técnica");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al aprobar la evaluación legal");
    }
  };

  const getCitasConfig = async () => {
    const config = { ...citasConfig };
    
    // Usar los datos del vehículo que ya están en el estado car
    const vehiculosOptions = car ? [{
      value: car.ID.toString(),
      label: `${car.Aut_Modelo?.Aut_Marca?.Nombre || 'Sin marca'} ${car.Aut_Modelo?.Nombre || 'Sin modelo'} - ${car.Patente || 'Sin patente'}`
    }] : [];
    
    const clientesOptions = await obtenerOpcionesClientes();
    
    // Actualizar las opciones del campo de vehículo (solo el vehículo actual)
    const vehiculoField = config.fields.find(field => field.name === "ID_Automotores");
    if (vehiculoField) {
      vehiculoField.options = vehiculosOptions;
    }
    
    // Actualizar las opciones del campo de cliente
    const clienteField = config.fields.find(field => field.name === "ID_Cliente");
    if (clienteField) {
      clienteField.options = clientesOptions;
    }
    
    return config;
  };

  const handleSubmitNewDate = async (data: any) => {
    try {
      // Validar que el vehículo no esté reservado o vendido
      if (car?.ID_Estado === 4 || car?.ID_Estado === 5) {
        toast.error("No se pueden crear citas para vehículos reservados o vendidos");
        return;
      }
      const nuevaCita = await insertarCita(data);
      
      // Registrar en auditoría (no bloquea si falla)
      await registrarAccion(
        user?.id,
        `Creó cita para vehículo ${car?.Patente || `ID ${id}`} - Cliente ID: ${data.ID_Cliente}`
      );
      
      toast.success("Cita creada exitosamente");
      setOpenNewDate(false);
      getCitas(Number(id));
    } catch (error: any) {
      console.error("Error al crear la cita:", error);
      // Solo mostrar error si no es de auditoría
      if (!error.message?.includes("auditoría")) {
        toast.error(error.message || "Error al crear la cita");
      } else {
        toast.success("Cita creada exitosamente");
        setOpenNewDate(false);
        getCitas(Number(id));
      }
    }
  }
  const assessmentsMap  = [
    {
        title: "Titulo Automotor",
        key: "Titulo_Automotor"
    },
    {
        title: "Formulario 08",
        key: "Cero_Ocho"
    },
    {
        title: "Cedula Verde",
        key: "Cedula_Verde"
    },
    {
        title: "Informe Automotor",
        key: "Informe_Automotor"
    }
]

  if (!car) return <div className="flex items-center justify-center min-h-screen dark:text-gray-300 text-gray-600">Cargando...</div>;
  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-col gap-4">
        <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
        <CardHeader className="justify-baseline items-center gap-2 flex flex-row">
            <CardTitle className="dark:text-white text-gray-900">Vehículo {car.Patente} - {car.Aut_Modelo.Aut_Marca.Nombre} {car.Aut_Modelo.Nombre}</CardTitle>
            <StatusBadge status={car.ID_Estado} label={car.Aut_Estado?.Nombre} />
        </CardHeader>
          <CardContent className={`grid gap-4 ${(isMecanico || isGestor) ? 'grid-cols-1 max-w-3xl mx-auto' : 'grid-cols-1 md:grid-cols-2'}`}>
              <div className="space-y-2 dark:bg-gray-700 bg-gray-100 p-4 rounded-3xl">
                  <h1 className="text-2xl font-bold dark:text-white text-gray-900">Información del vehículo</h1>
                  <CarItem label="Vehículo" value={car.Patente} icon={<Car className="h-3 w-3 mr-2" />} />
                  <CarItem label="Color" value={car.Aut_Color.Nombre} icon={<Palette className="h-3 w-3 mr-2" />} />
                  <CarItem label="Modelo" value={car.Aut_Modelo.Nombre} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Marca" value={car.Aut_Modelo.Aut_Marca.Nombre} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Proveedor" value={car.Proveedores.Nombre} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Kilometraje" value={car.Kilometraje} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Precio de compra" value={`$${car.Precio_De_Compra.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}`} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Precio de venta" value={`$${car.Precio_De_Venta.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}`} icon={<Building2 className="h-3 w-3 mr-2" />} />
              </div>

              {/* Mostrar evaluaciones legales para gestores y otros roles (ocultar para mecánicos) */}
              {!isMecanico && (
              <div className="space-y-2 p-4 rounded-xl">
                  <h1 className="text-2xl font-bold dark:text-white text-gray-900">Evaluaciones legales</h1>
                  {/* Botón para iniciar evaluación legal (solo para gestores, cuando el vehículo está en estado INICIADO) */}
                  {isGestor && car.ID_Estado === 6 && (
                    <Button 
                      variant="default" 
                      onClick={handleStartLegalAssessment}
                      className="w-full mb-4"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Iniciar Evaluación Legal
                    </Button>
                  )}
                  <div className="my-5">
                    {(() => {
                      const completed = assessmentsMap.filter(assessment => car[assessment.key]).length;
                      const total = assessmentsMap.length;
                      const percentage = Math.round((completed / total) * 100);
                      
                      return (
                        <>
                          <div className="flex items-center justify-between text-sm">
                            <Label className="dark:text-gray-300 text-gray-600">
                              Informes completados {completed}/{total}
                            </Label>
                            <span className="font-medium dark:text-red-600 text-gray-900">
                              {percentage}%
                            </span>
                          </div>
                          <Progress value={percentage} className="w-full" />
                        </>
                      );
                    })()}
                  </div>
                  <div className="mt-5 space-y-2">
                      {
                          assessmentsMap.map(assessment => (
                              <div key={assessment.key} className="mb-2 ">

                                  <LegalAssessmentsItem key={assessment.key} assessment={{
                                      title: assessment.title,
                                      link: car[assessment.key],
                                      key: assessment.key
                                  }} 
                                  variant={!car[assessment.key] ? "outline" : "muted"} 
                                  onClick={(key) => {
                                      setOpen(true);
                                      setKey(key);
                                  }}
                                  onDelete={handleDelete} />
                              </div>
                          ))
                      }
                  </div>
                  {/* Botón para iniciar evaluación legal (solo para gestores, vehículos en estado INICIADO) */}
                  {isGestor && car.ID_Estado === 6 && (
                    <Button 
                      variant="default" 
                      onClick={handleStartLegalAssessment}
                      className="w-full mt-4"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Iniciar Evaluación Legal
                    </Button>
                  )}
                  {/* Botón para finalizar evaluación legal (solo para gestores, vehículos en estado EVALUACION LEGAL) */}
                  {isGestor && car.ID_Estado === 1 && (
                    <Button 
                      variant="default" 
                      onClick={handleApproveLegalAssessment}
                      disabled={!checkAllLegalAssessmentsCompleted()}
                      className="w-full mt-4"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Finalizar Evaluación Legal
                    </Button>
                  )}
              </div>
              )}
              
              
          </CardContent>

          {/* Ocultar evaluaciones técnicas para gestores */}
          {!isGestor && (
          <CardContent>
          <div className={`grid gap-4 ${isMecanico ? 'grid-cols-1 max-w-4xl mx-auto' : 'grid-cols-1 md:grid-cols-2'}`}>
            <div className="space-y-2 p-4 rounded-xl">
                    <h1 className="text-2xl font-bold dark:text-white text-gray-900">Evaluaciones técnicas</h1>
                    <div className="flex flex-col gap-2">
                      {
                        tecAssessments.map(tecAssessment => (
                          <TecAssessmentItem key={tecAssessment.ID} title={tecAssessment.Nombre} description={tecAssessment.Observaciones} id={id as string} idAssessment={tecAssessment.ID.toString()} />
                        ))
                      }
                    </div>
                    {/* Botón para aprobar evaluación técnica (solo para mecánicos) */}
                    {isMecanico && (
                      <Button 
                        variant="default" 
                        onClick={handleApproveTecAssessment}
                        disabled={!allTecAssessmentsCompleted || car.ID_Estado !== 2}
                        className="w-full"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Aprobar Evaluación Técnica
                      </Button>
                    )}
                    {/* Botón para aprobar vehículo (para otros roles, excepto gestores) */}
                    {!isMecanico && !isGestor && (
                    <Button variant="default" onClick={handleApproveVehicle}
                    disabled={!allTecAssessmentsCompleted || car.ID_Estado !== 2}
                    >
                      <Check className="h-3 w-3 mr-2" />
                      Aprobar vehículo
                  </Button>
                    )}
            </div>
          </div>
          </CardContent>
          )}

          {/* Ocultar citas para mecánicos y gestores */}
          {!isMecanico && !isGestor && (
          <CardContent>
            <div className="space-y-2 p-4 rounded-xl">
              
              <div className="flex flex-row gap-2 justify-start items-center">
                <h1 className="text-2xl font-bold dark:text-white text-gray-900">Citas</h1>
                <Button 
                  variant="default" 
                  size="icon" 
                  disabled={car?.ID_Estado === 4 || car?.ID_Estado === 5}
                  onClick={() => {
                    setOpenNewDate(true);
                  }}
                  title={car?.ID_Estado === 4 || car?.ID_Estado === 5 ? "No se pueden crear citas para vehículos reservados o vendidos" : "Crear nueva cita"}
                >
                  <Calendar className="h-3 w-3" /> 
                </Button>
              </div>
                
               
                {
                  citas.length > 0 ? (
                    <ScrollArea className="h-[355px] mt-5">
                      <div className="flex flex-col gap-2">
                        {
                          citas.map((cita: Citas) => (
                            <DateItem key={cita.ID} date={cita} />
                          ))
                        }
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <p className="dark:text-gray-300 text-gray-600">No hay citas para este vehículo</p>
                    </div>
                  )
                }
               
            </div>
          </CardContent>
          )}
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Subir archivos de "{assessmentsMap.find(assessment => assessment.key === key)?.title}"</DialogTitle>
                </DialogHeader>
                <FileUpload
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                  maxSize={10}
                  multiple={false}
                  onFilesSelected={handleFilesSelected}
                  onFileRemove={handleFileRemove}
                  placeholder="Selecciona un archivo para subir"
                  description="Formatos permitidos: PDF, DOC, DOCX, JPG, PNG, GIF (máx. 10MB)"
                />

                <DialogFooter className="flex flex-row gap-2 justify-around items-center">
                    <Button 
                      variant="destructive" 
                      onClick={() => {
                        setOpen(false);
                        setKey("");
                        setSelectedFiles([]);
                      }}
                      disabled={isUploading}
                    >
                        Cancelar
                    </Button>
                    <Button 
                      variant="default" 
                      onClick={handleUpload}
                      disabled={isUploading || selectedFiles.length === 0}
                    >
                        {isUploading ? "Subiendo..." : "Subir"}
                    </Button>
                  
                </DialogFooter>
            </DialogContent>
        </Dialog>

        <Dialog open={openNewDate} onOpenChange={setOpenNewDate}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Nueva cita
              </DialogTitle>
            </DialogHeader>
            <DynamicForm config={getCitasConfig} onSubmit={handleSubmitNewDate} />
            
          </DialogContent>
        </Dialog>

        
        {/* <DynamicForm config={mecanicaFluidosConfig} onSubmit={()=>{}} /> */}
      </div>
    </div>
  )
}