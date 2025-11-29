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
export default function CarPage() {
  const { id } = useParams();
  const [car, setCar] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [tecAssessments, setTecAssessments] = useState<TecAssessment[]>([]);
  const [citas, setCitas] = useState<Citas[]>([]);
  const [openNewDate, setOpenNewDate] = useState(false);
  const [newDate, setNewDate] = useState<Citas | null>(null);

  useEffect(() => {
    const fetchCar = async () => {
      const car = await obtenerVehiculo(Number(id));
      console.log(car);
      setCar(car);
      const assessments = await getAllTecAssessments();
      setTecAssessments(assessments);
      /* getTecAssessmentsWithResults(); */
      getCitas(Number(id));
    };
    fetchCar();
  }, [id]);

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

      if(car.ID_Estado === 6) {
        toast.success("El vehículo ya esta en proceso de apartado legal");
        await changeStateVehiculo(Number(id), 1);
        setCar({...updatedCar, ID_Estado: 1});
        return;
      }

      if (updatedCar.ID_Estado === 1 && updatedCar.Titulo_Automotor !== null && 
        updatedCar.Cero_Ocho !== null && updatedCar.Cedula_Verde !== null && updatedCar.Informe_Automotor !== null) {
        toast.success("El vehículo ya esta en proceso de apartado legal");
        console.log("entra");
        await changeStateVehiculo(Number(id), 2);
        setCar({...updatedCar, ID_Estado: 2});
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
      await changeStateVehiculo(Number(id), 3);
      setCar({...car, ID_Estado: 3});
      toast.success("Vehículo aprobado correctamente");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al aprobar el vehículo");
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
      await insertarCita(data);
      toast.success("Cita creada exitosamente");
      setOpenNewDate(false);
      getCitas(Number(id));
    } catch (error: any) {
      console.error("Error al crear la cita:", error);
      toast.error(error.message || "Error al crear la cita");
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

  if (!car) return <div>Cargando...</div>;
  return (
    <div className="flex flex-col gap-2 space-y-2">
        <Card>
        <CardHeader className=" justify-baseline items-center gap-2 flex flex-row">
            <CardTitle>Vehículo {car.Patente} - {car.Aut_Modelo.Aut_Marca.Nombre} {car.Aut_Modelo.Nombre}</CardTitle>
            <StatusBadge status={car.ID_Estado} label={car.Aut_Estado?.Nombre} />
        </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2 space-y-5">
              <div className="space-y-2 bg-slate-100 p-4 rounded-3xl col-span-1">
                  <h1 className="text-2xl font-bold">Información del vehículo</h1>
                  <CarItem label="Vehículo" value={car.Patente} icon={<Car className="h-3 w-3 mr-2" />} />
                  <CarItem label="Color" value={car.Aut_Color.Nombre} icon={<Palette className="h-3 w-3 mr-2" />} />
                  <CarItem label="Modelo" value={car.Aut_Modelo.Nombre} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Marca" value={car.Aut_Modelo.Aut_Marca.Nombre} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Proveedor" value={car.Proveedores.Nombre} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Kilometraje" value={car.Kilometraje} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Precio de compra" value={`$${car.Precio_De_Compra.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}`} icon={<Building2 className="h-3 w-3 mr-2" />} />
                  <CarItem label="Precio de venta" value={`$${car.Precio_De_Venta.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}`} icon={<Building2 className="h-3 w-3 mr-2" />} />
              </div>

              <div className="space-y-2  p-4 rounded-xl col-span-1">
                  <h1 className="text-2xl font-bold">Evaluaciones legales</h1>
                  <div className="my-5">
                    {(() => {
                      const completed = assessmentsMap.filter(assessment => car[assessment.key]).length;
                      const total = assessmentsMap.length;
                      const percentage = Math.round((completed / total) * 100);
                      
                      return (
                        <>
                          <div className="flex items-center justify-between text-sm">
                            <Label className="text-muted-foreground">
                              Informes completados {completed}/{total}
                            </Label>
                            <span className="font-medium text-primary">
                              {percentage}%
                            </span>
                          </div>
                          <Progress value={percentage} className="w-full" />
                        </>
                      );
                    })()}
                  </div>
                  <ScrollArea className="h-[200px] mt-5">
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
                  </ScrollArea>
              </div>

              
              
          </CardContent>

          <CardContent>
          <div className="grid grid-cols-2 gap-2 col-span-2">
            <div className="space-y-2  p-4 rounded-xl col-span-1">
                    <h1 className="text-2xl font-bold">Evaluaciones técnicas</h1>
                    <div className="flex flex-col gap-2">
                      {
                        tecAssessments.map(tecAssessment => (
                          <TecAssessmentItem key={tecAssessment.ID} title={tecAssessment.Nombre} description={tecAssessment.Observaciones} id={id as string} idAssessment={tecAssessment.ID.toString()} />
                        ))
                      }
                    </div>
                    <Button variant="default" onClick={handleApproveVehicle}
                    disabled={car.ID_Estado !== 2}
                    >
                      <Check className="h-3 w-3 mr-2" />
                      Aprobar vehículo
                  </Button>
            </div>

            <div className="space-y-2  p-4 rounded-xl col-span-1">
              
              <div className="flex flex-row gap-2 justify-start items-center">
                <h1 className="text-2xl font-bold">Citas</h1>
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
                      <p className="text-muted-foreground">No hay citas para este vehículo</p>
                    </div>
                  )
                }
               
              </div>
          </div>
          </CardContent>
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
  )
}