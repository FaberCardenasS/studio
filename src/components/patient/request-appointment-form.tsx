"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { CalendarIcon, Stethoscope, MessageSquare, ClipboardList } from "lucide-react";
import { useState } from "react";
import { collection, addDoc, Timestamp } from "firebase/firestore";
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
  doctorId: z.string({ required_error: "Debes seleccionar un doctor." }),
  date: z.date({ required_error: "Debes seleccionar una fecha." }),
  reason: z.string().min(10, { message: "El motivo debe tener al menos 10 caracteres." }),
});

type RequestAppointmentFormValues = z.infer<typeof appointmentSchema>;

type RequestAppointmentFormProps = {
  doctors: DoctorData[];
  onSuccess: () => void;
};

export function RequestAppointmentForm({ doctors, onSuccess }: RequestAppointmentFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<RequestAppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      reason: "",
    },
  });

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
        time: "Por confirmar", 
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
          name="doctorId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Doctor</FormLabel>
              <div className="relative">
                <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="pl-10">
                      <SelectValue placeholder={doctors.length > 0 ? "Selecciona un doctor" : "No hay doctores disponibles"} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {doctors.map(doctor => (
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
                    disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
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
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Enviando Solicitud..." : "Enviar Solicitud"}
        </Button>
      </form>
    </Form>
  );
}
