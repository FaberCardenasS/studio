
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Calendar as CalendarIcon, Stethoscope, MessageSquare, ClipboardList, Loader2, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { collection, addDoc, Timestamp, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { DoctorData } from "@/components/dashboards/patient-dashboard";

const appointmentSchema = z.object({
  appointmentType: z.string({ required_error: "Debes seleccionar un tipo de cita." }),
  date: z.date({ required_error: "Debes seleccionar una fecha." }),
  time: z.string({ required_error: "Debes seleccionar una hora." }),
  doctorId: z.string({ required_error: "Debes seleccionar un doctor." }),
  reason: z.string().min(10, { message: "El motivo debe tener al menos 10 caracteres." }),
});

type RequestAppointmentFormValues = z.infer<typeof appointmentSchema>;

type RequestAppointmentFormProps = {
  doctors: DoctorData[];
  onSuccess: () => void;
};

const timeSlots = [
  "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
];

export function RequestAppointmentForm({ doctors, onSuccess }: RequestAppointmentFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [availableDoctors, setAvailableDoctors] = useState<DoctorData[]>([]);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

  const form = useForm<RequestAppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      reason: "",
    },
  });

  const selectedDate = form.watch("date");

  useEffect(() => {
    const checkAvailability = async (date: Date) => {
        setIsCheckingAvailability(true);
        form.resetField("doctorId"); // Reset doctor field when date changes

        try {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            
            const appointmentsQuery = query(
                collection(db, "appointments"),
                where("date", ">=", Timestamp.fromDate(startOfDay)),
                where("date", "<=", Timestamp.fromDate(endOfDay))
            );
            
            const appointmentsSnapshot = await getDocs(appointmentsQuery);
            const doctorAppointmentCounts = new Map<string, number>();

            // Initialize all available doctors with 0 appointments
            doctors.forEach(doctor => {
                doctorAppointmentCounts.set(doctor.id, 0);
            });

            // Count existing appointments for each doctor on the selected day
            appointmentsSnapshot.docs.forEach(doc => {
                const doctorId = doc.data().doctorId;
                doctorAppointmentCounts.set(doctorId, (doctorAppointmentCounts.get(doctorId) || 0) + 1);
            });
            
            // Filter doctors who have fewer appointments than available time slots
            const trulyAvailableDoctors = doctors.filter(doctor => {
                const count = doctorAppointmentCounts.get(doctor.id) || 0;
                return count < timeSlots.length; 
            });

            setAvailableDoctors(trulyAvailableDoctors);

        } catch (error: any) {
            console.error("Error checking availability: ", error);
            toast({
                title: "Error de Disponibilidad",
                description: "No se pudo verificar la disponibilidad de los doctores.",
                variant: "destructive",
            });
            setAvailableDoctors([]); 
        } finally {
            setIsCheckingAvailability(false);
        }
    };

    if (selectedDate) {
        checkAvailability(selectedDate);
    } else {
        setAvailableDoctors([]);
    }
  }, [selectedDate, doctors, toast, form]);


  async function onSubmit(data: RequestAppointmentFormValues) {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      toast({ title: "Error de autenticación", description: "Debes iniciar sesión para solicitar una cita.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      await addDoc(collection(db, "appointments"), {
        patientId: currentUser.uid,
        doctorId: data.doctorId,
        appointmentType: data.appointmentType,
        date: Timestamp.fromDate(data.date),
        time: data.time, 
        reason: data.reason,
        status: "programada",
        createdAt: Timestamp.now(),
      });

      toast({
        title: "Solicitud Enviada",
        description: "Tu solicitud de cita ha sido enviada. Recibirás una notificación cuando se confirme.",
      });
      onSuccess();

    } catch (error) {
      console.error("Error creating appointment: ", error);
      toast({
        title: "Error al Enviar",
        description: "No se pudo enviar tu solicitud. Inténtalo de nuevo más tarde.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 py-4">
        <FormField
          control={form.control}
          name="appointmentType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Cita</FormLabel>
              <div className="relative">
                <ClipboardList className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="pl-10">
                      <SelectValue placeholder="Selecciona el tipo de cita" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Consulta General">Consulta General</SelectItem>
                    <SelectItem value="Control">Control</SelectItem>
                    <SelectItem value="Examenes">Exámenes</SelectItem>
                    <SelectItem value="Lectura de resultados">Lectura de resultados</SelectItem>
                    <SelectItem value="Procedimiento Menor">Procedimiento Menor</SelectItem>
                    <SelectItem value="Vacunación">Vacunación</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Fecha Deseada</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP", { locale: es })
                      ) : (
                        <span>Selecciona una fecha</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="time"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hora</FormLabel>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!selectedDate}>
                  <FormControl>
                    <SelectTrigger className="pl-10">
                      <SelectValue placeholder={!selectedDate ? "Selecciona una fecha primero" : "Selecciona una hora"} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {timeSlots.map(slot => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="doctorId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Doctor</FormLabel>
               <div className="relative">
                <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                {isCheckingAvailability && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />
                )}
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={!selectedDate || isCheckingAvailability}
                >
                  <FormControl>
                    <SelectTrigger className="pl-10">
                      <SelectValue placeholder={
                        !selectedDate 
                          ? "Selecciona una fecha primero" 
                          : isCheckingAvailability
                          ? "Verificando doctores..."
                          : availableDoctors.length > 0
                          ? "Selecciona un doctor"
                          : "No hay doctores disponibles"
                      } />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {availableDoctors.map(doctor => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motivo de la Consulta</FormLabel>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <FormControl>
                  <Textarea
                    placeholder="Describe brevemente el motivo de tu visita..."
                    className="pl-10"
                    {...field}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading || !form.formState.isValid}>
          {isLoading ? "Enviando Solicitud..." : "Enviar Solicitud"}
        </Button>
      </form>
    </Form>
  );
}
