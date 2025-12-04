"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getDateById } from "@/lib/funciones/citas";
import { Citas, CitasCreate } from "@/lib/interfaces/Citas";
import {Card, CardHeader, CardTitle, CardContent, CardFooter} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Car, Check, Calendar, Palette, Building2, Clock, Trash, DollarSign, Edit } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {CarItem} from "@/components/CarItem";
import { Vehiculo } from "@/lib/interfaces/vehiculos";
import { obtenerVehiculo } from "@/lib/funciones/vehiculos";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { updateStatusDate, insertarCita } from "@/lib/funciones/citas";
import { supabase } from "@/lib/supabaseClient";
import { changeStateVehiculo } from "@/lib/funciones/vehiculos";
import { Input } from "@/components/ui/input";
import { DateTimePicker } from "@/components/DateTimePicker";
import Profit from "@/components/Profit";
import { insertarVenta } from "@/lib/funciones/ventas";
import { Toaster } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthProvider";
import { registrarAccion } from "@/lib/utils/auditoria";
const statusMap = {
    1: "Programada",
    2: "Cancelada",
    3: "Realizada",
    4: "Reservada",
}
export default function DatePage() {
    const { id } = useParams();
    const { user } = useAuth();
    const [date, setDate] = useState<Citas | null>(null);
    const [car, setCar] = useState<Vehiculo | null>(null);
    const [bookSale, setBookSale] = useState<boolean>(false);
    const [makeSale, setMakeSale] = useState<boolean>(false);
    const [finishAppointment, setFinishAppointment] = useState<boolean>(false);
    const [precioVenta, setPrecioVenta] = useState<string>("");
    const [motivoFinalizacion, setMotivoFinalizacion] = useState<string>("");

    const [booking, setBooking] = useState<Citas | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  

    const getDate = async () => {
        const res = await getDateById(Number(id));
        getCar(Number(res?.Automotores?.ID));
        setDate(res);
    }
    const getCar = async (id: number) => {
        console.log(date);
        const res = await obtenerVehiculo(Number(id));
        console.log(res);
        setCar(res);
    }
    useEffect(() => {
        getDate();
        
    }, [id]);

   
    const bookSaleView = () => {
        return (
            <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                <CardHeader>
                    <CardTitle className="flex flex-row items-center gap-2 dark:text-white text-gray-900"><Edit className="h-5 w-5 mr-2" /> Realizar reserva</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="space-y-2">
                        <DateTimePicker 
                            label="Fecha y hora de la venta" 
                            value={selectedDate || (date?.Fecha_Cita ? new Date(date.Fecha_Cita) : new Date())} 
                            onChange={(newDate: Date | undefined) => {
                                if (newDate) {
                                    setSelectedDate(new Date(newDate));
                                }
                            }} 
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <Label className="dark:text-gray-200 text-gray-700">Venta del vehiculo a:</Label>
                        <Input 
                            type="number" 
                            placeholder="Precio de venta negociado" 
                            value={precioVenta} 
                            onChange={(e) => setPrecioVenta(e.target.value)}
                            className="dark:bg-gray-700 bg-white dark:border-gray-600 border-gray-300 dark:text-white text-gray-900"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <Label className="dark:text-gray-200 text-gray-700">Cliente:</Label>
                        <div className="p-2 dark:bg-gray-700 bg-gray-100 rounded-md dark:text-gray-200 text-gray-900">
                            {date?.Clientes?.Nombre} {date?.Clientes?.Apellido}
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label className="dark:text-gray-200 text-gray-700">Vehículo:</Label>
                        <div className="p-2 dark:bg-gray-700 bg-gray-100 rounded-md dark:text-gray-200 text-gray-900">
                            {car?.Patente} - {car?.Aut_Modelo?.Aut_Marca?.Nombre} {car?.Aut_Modelo?.Nombre}
                        </div>
                    </div>
                    
                    <Button variant="default" size="sm" onClick={() => handleBookSale()}>Realizar reserva</Button>
                </CardContent>
            </Card>
        );
    }

    const makeSaleView = () => {
        return (
            <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                <CardHeader>
                    <CardTitle className="flex flex-row items-center gap-2 dark:text-white text-gray-900"><DollarSign className="h-5 w-5 mr-2" /> Concretar venta</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label className="dark:text-gray-200 text-gray-700">Venta del vehiculo a:</Label>
                        <div className="flex flex-row gap-2">
                            <Input 
                                type="number" 
                                placeholder="Precio de venta negociado" 
                                value={precioVenta} 
                                onChange={(e) => setPrecioVenta(e.target.value)}
                                className="dark:bg-gray-700 bg-white dark:border-gray-600 border-gray-300 dark:text-white text-gray-900"
                            />
                            {precioVenta && car?.Precio_De_Compra && (
                                <Profit precioCompra={car.Precio_De_Compra} precioVenta={Number(precioVenta)} />
                            )}
                        </div>
                        
                    </div>
                </CardContent>
                <CardFooter className="flex flex-row gap-2 justify-between">
                    <Button variant="destructive" size="sm" onClick={() => handleCancelSale()}><Trash className="h-3 w-3 mr-2" />Cancelar</Button>
                    <Button variant="default" size="sm" onClick={() => handleSale()}>Concretar venta</Button>
                </CardFooter>
            </Card>
        );
    }

    const finishAppointmentView = () => {
        return (
            <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                <CardHeader>
                    <CardTitle className="flex flex-row items-center gap-2 dark:text-white text-gray-900"><Check className="h-5 w-5 mr-2" /> Finalizar cita</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <div className="space-y-2">
                        <Label className="dark:text-gray-200 text-gray-700">Motivo de finalización:</Label>
                        <Select value={motivoFinalizacion} onValueChange={setMotivoFinalizacion}>
                            <SelectTrigger className="w-full dark:bg-gray-700 bg-white dark:border-gray-600 border-gray-300 dark:text-white text-gray-900">
                                <SelectValue placeholder="Seleccione el motivo de finalización" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">Precio elevado del vehículo</SelectItem>
                                <SelectItem value="2">No le gustó el vehículo</SelectItem>
                                <SelectItem value="3">Cliente indeciso</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    
                    <div className="space-y-2">
                        <Label className="dark:text-gray-200 text-gray-700">Cliente:</Label>
                        <div className="p-2 dark:bg-gray-700 bg-gray-100 rounded-md dark:text-gray-200 text-gray-900">
                            {date?.Clientes?.Nombre} {date?.Clientes?.Apellido}
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label className="dark:text-gray-200 text-gray-700">Vehículo:</Label>
                        <div className="p-2 dark:bg-gray-700 bg-gray-100 rounded-md dark:text-gray-200 text-gray-900">
                            {car?.Patente} - {car?.Aut_Modelo?.Aut_Marca?.Nombre} {car?.Aut_Modelo?.Nombre}
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-row gap-2 justify-between">
                    <Button variant="destructive" size="sm" onClick={() => {
                        setFinishAppointment(false);
                        setMotivoFinalizacion("");
                    }}>
                        <Trash className="h-3 w-3 mr-2" />
                        Cancelar
                    </Button>
                    <Button variant="default" size="sm" onClick={() => handleSubmitFinishAppointment()}>Finalizar cita</Button>
                </CardFooter>
            </Card>
        );
    }

    const handleBookSale = async () => {
        try {
            // Validar que todos los campos estén completos
            const fechaReserva = selectedDate || (date?.Fecha_Cita ? new Date(date.Fecha_Cita) : null);
            
            if (!date || !car || !precioVenta || !fechaReserva) {
                toast.error("Por favor, complete todos los campos");
                return;
            }

            // 1. Cambiar el estado del vehículo a "Reservado" (4)
            await changeStateVehiculo(car.ID, 4, user?.id);

            // 2. Actualizar la cita actual con el estado "Reservado" (4) y la nueva información
            const descripcion = `Reserva: Venta del vehiculo a: $${precioVenta}`;
            
            // Actualizar la cita con el nuevo estado, fecha y descripción
            const { data: updatedCita, error: updateError } = await supabase
                .from("Citas")
                .update({ 
                    Estado: 4, // Reservado
                    Fecha_Cita: fechaReserva.toISOString(),
                    Descripcion: descripcion
                })
                .eq("ID", Number(id))
                .select()
                .single();

            if (updateError) {
                throw new Error("Error actualizando la cita: " + updateError.message);
            }

            toast.success("Reserva realizada exitosamente");
            setBookSale(false);
            setPrecioVenta("");
            setSelectedDate(null);
            
            // Recargar los datos
            await getDate();
            await getCar(Number(car.ID));
        } catch (error: any) {
            console.error("Error al realizar la reserva:", error);
            toast.error(error.message || "Error al realizar la reserva");
        }
    };


    const handleSale = async () => {
        try {
            const res = await changeStateVehiculo(car?.ID || 0, 5, user?.id);
            console.log(res);
         
            if(res && precioVenta && car?.Precio_De_Compra && date?.ID_Cliente){
                try {
                    const newSale = await insertarVenta(car.ID, date?.ID_Cliente || 0, Number(precioVenta), Number(id));
                    console.log(newSale);
                    await updateStatusDate(Number(id), 3);
                    
                    toast.success("Venta concretada exitosamente");
                
                    getDate();
                } catch (error) {
                    console.error("Error al concretar la venta:", error);
                    toast.error("Error al concretar la venta");
                }
            }
        } catch (error) {
            console.error("Error al cambiar el estado del vehiculo:", error);
            toast.error("Error al cambiar el estado del vehiculo");
        }
    }

    const handleCancelSale = async () => {
        try {
            await changeStateVehiculo(car?.ID || 0, 3, user?.id); 
            await updateStatusDate(Number(id), 3);
            
            toast.success("Cita cancelada exitosamente");
            getDate();
        } catch (error) {
            console.error("Error al cancelar la cita:", error);
            toast.error("Error al cancelar la cita");
        }
    }

    const handleCancelCita = async () => {
        try {
            if (!date || !id) {
                toast.error("Error: No se pudo obtener la información de la cita");
                return;
            }

            // Si la cita está en estado "Reservada" (4), también cambiar el estado del vehículo de vuelta a "En venta" (3)
            if (date.Estado === 4 && car) {
                await changeStateVehiculo(car.ID, 3, user?.id);
            }

            // Actualizar el estado de la cita a "Cancelada" (2)
            await updateStatusDate(Number(id), 2);
            
            // Registrar en auditoría
            if (user?.id) {
                try {
                    await registrarAccion(
                        user.id,
                        `Canceló la cita ID ${id} del cliente ${date.Clientes?.Nombre || 'N/A'} ${date.Clientes?.Apellido || ''}`
                    );
                } catch (auditError) {
                    console.error("Error registrando en auditoría:", auditError);
                }
            }
            
            toast.success("Cita cancelada exitosamente");
            await getDate();
            await getCar(Number(car?.ID));
        } catch (error: any) {
            console.error("Error al cancelar la cita:", error);
            toast.error(error.message || "Error al cancelar la cita");
        }
    }

    const handleFinalizarCita = () => {
        // Abrir el formulario de finalización en lugar de finalizar directamente
        setFinishAppointment(true);
        setBookSale(false);
        setMakeSale(false);
    }

    const handleSubmitFinishAppointment = async () => {
        try {
            if (!date || !id) {
                toast.error("Error: No se pudo obtener la información de la cita");
                return;
            }

            if (!motivoFinalizacion) {
                toast.error("Por favor, seleccione el motivo de finalización");
                return;
            }

            // Mapear el motivo seleccionado a texto
            const motivosMap: { [key: string]: string } = {
                "1": "Precio elevado del vehículo",
                "2": "No le gustó el vehículo",
                "3": "Cliente indeciso"
            };

            const motivoTexto = motivosMap[motivoFinalizacion] || "Sin motivo especificado";
            const descripcion = `Finalizada - Motivo: ${motivoTexto}`;

            // Actualizar la cita con el estado "Realizada" (3) y la descripción con el motivo
            const { data: updatedCita, error: updateError } = await supabase
                .from("Citas")
                .update({ 
                    Estado: 3, // Realizada
                    Descripcion: descripcion
                })
                .eq("ID", Number(id))
                .select()
                .single();

            if (updateError) {
                throw new Error("Error actualizando la cita: " + updateError.message);
            }
            
            // Registrar en auditoría
            if (user?.id) {
                try {
                    await registrarAccion(
                        user.id,
                        `Finalizó la cita ID ${id} del cliente ${date.Clientes?.Nombre || 'N/A'} ${date.Clientes?.Apellido || ''} - Motivo: ${motivoTexto}`
                    );
                } catch (auditError) {
                    console.error("Error registrando en auditoría:", auditError);
                }
            }
            
            toast.success("Cita finalizada exitosamente");
            setFinishAppointment(false);
            setMotivoFinalizacion("");
            
            // Recargar los datos
            await getDate();
        } catch (error: any) {
            console.error("Error al finalizar la cita:", error);
            toast.error(error.message || "Error al finalizar la cita");
        }
    }
    
    return (
        <div className="flex flex-col gap-2 space-y-2 container mx-auto p-20 max-w-7xl w-6/7">

            <Card className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                <CardHeader className="flex flex-row justify-between items-center">
                    <CardTitle className="dark:text-white text-gray-900">{date?.Clientes?.Nombre} {date?.Clientes?.Apellido}</CardTitle>
                    <Badge variant={
                        date?.Estado === 1 ? "outline" : 
                        date?.Estado === 2 ? "destructive" : 
                        date?.Estado === 4 ? "secondary" : 
                        "default"
                    }>
                        {statusMap[date?.Estado as keyof typeof statusMap] || "Desconocido"}
                    </Badge>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-1 dark:bg-gray-700 bg-gray-100 p-4 rounded-3xl">
                            <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Información del vehículo</Label>
                      
                            <CarItem label="Vehículo" value={car?.Patente || "Sin patente"} icon={<Car className="h-3 w-3 mr-2" />} />
                            <CarItem label="Color" value={car?.Aut_Color?.Nombre || "Sin color"} icon={<Palette className="h-3 w-3 mr-2" />} />
                            <CarItem label="Modelo" value={car?.Aut_Modelo?.Nombre || "Sin modelo"} icon={<Building2 className="h-3 w-3 mr-2" />} />
                            <CarItem label="Marca" value={car?.Aut_Modelo?.Aut_Marca?.Nombre || "Sin marca"} icon={<Building2 className="h-3 w-3 mr-2" />} />
                            <CarItem label="Proveedor" value={car?.Proveedores?.Nombre || "Sin proveedor"} icon={<Building2 className="h-3 w-3 mr-2" />} />
                            
                            <CarItem label="Precio de compra" value={`$${car?.Precio_De_Compra.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}`} icon={<Building2 className="h-3 w-3 mr-2" />} />
                            <CarItem label="Precio de venta" value={`$${car?.Precio_De_Venta.toLocaleString('es-ES', { style: 'currency', currency: 'ARS' })}`} icon={<Building2 className="h-3 w-3 mr-2" />} />
                        </div>

                        <div className="col-span-1 dark:bg-gray-700 bg-gray-100 p-4 rounded-3xl space-y-2">
                            <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">Información de la cita</Label>
                            <div className="flex items-center gap-2 dark:text-gray-200 text-gray-700">
                                <Calendar className="h-3 w-3 mr-2" /> {date?.Fecha_Cita ? new Date(date.Fecha_Cita).toLocaleDateString() : '-'}
                                <Clock className="h-3 w-3 mr-2" /> {date?.Fecha_Cita ? new Date(date.Fecha_Cita).toLocaleTimeString() : '-'}
                            </div>
                            <div className="flex items-center gap-2 text-sm font-medium dark:text-gray-300 text-gray-600 dark:bg-gray-800 bg-white p-2 rounded-md">
                                 {date?.Descripcion || 'Sin descripción'}
                            </div>
                        </div>

                    </div>
                </CardContent>
                <CardFooter className="flex flex-row gap-2 justify-between">
                    <Button 
                        variant="destructive" 
                        size="sm" 
                        disabled={date?.Estado === 3 || date?.Estado === 2}
                        onClick={handleCancelCita}
                    >
                        <Trash className="h-3 w-3 mr-2" />
                        Cancelar cita
                    </Button>
                    <div className="flex flex-row gap-2">
                        <Button 
                            variant="default" 
                            size="sm" 
                            disabled={date?.Estado === 3 || date?.Estado === 2}
                            onClick={() => {
                                handleFinalizarCita();
                            }}
                        >
                            <Check className="h-3 w-3 mr-2" />
                            Finalizar cita
                        </Button>
                        <Button 
                            variant="default" 
                            size="sm" 
                            disabled={car?.ID_Estado === 4 || car?.ID_Estado === 5 || date?.Estado === 2 || date?.Estado === 3 || date?.Estado === 4}
                            onClick={() => {
                                setBookSale(true); 
                                setMakeSale(false);
                                setFinishAppointment(false);
                                // Inicializar la fecha seleccionada con la fecha de la cita actual
                                if (date?.Fecha_Cita) {
                                    setSelectedDate(new Date(date.Fecha_Cita));
                                }
                            }}
                        >
                            <Edit className="h-3 w-3 mr-2" /> Realizar reserva
                        </Button>
                        <Button 
                            variant="default" 
                            size="sm" 
                            disabled={car?.ID_Estado === 5 || date?.Estado === 2 || date?.Estado === 3}
                            onClick={() => {
                                setBookSale(false); 
                                setMakeSale(true);
                                setFinishAppointment(false);
                            }}
                        >
                            <DollarSign className="h-3 w-3 mr-2" /> Concretar venta
                        </Button>
                    </div>
                </CardFooter>
            </Card>

            {bookSale && (
                bookSaleView()
            )}

            {makeSale && (
                makeSaleView()
            )}

            {finishAppointment && (
                finishAppointmentView()
            )}
            <Toaster />

        </div>
    );
}