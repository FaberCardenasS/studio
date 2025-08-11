"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, User, ArrowRight, Bell, Clock } from "lucide-react";
import type { AppointmentData } from "@/components/dashboards/patient-dashboard";
import { format, isFuture } from 'date-fns';
import { es } from 'date-fns/locale';

type PatientOverviewProps = {
  appointments: AppointmentData[];
  doctorsMap: Map<string, string>;
};

export function PatientOverview({ appointments, doctorsMap }: PatientOverviewProps) {
  const upcomingAppointments = appointments
    .filter(app => isFuture(app.date) && app.status === 'programada')
    .sort((a, b) => a.date.getTime() - b.date.getTime());
    
  const nextAppointment = upcomingAppointments.length > 0 ? upcomingAppointments[0] : null;

  return (
    <div className="space-y-6">
      {nextAppointment ? (
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bell className="h-6 w-6" />
              </div>
              <div>
                <CardTitle>Tu Próxima Cita</CardTitle>
                <CardDescription>Tienes una cita programada pronto. ¡No lo olvides!</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-b-lg bg-background p-6">
              <div className="space-y-1">
                <p className="text-lg font-bold text-primary">
                    {format(nextAppointment.date, "eeee, dd 'de' MMMM", { locale: es })}
                </p>
                <p className="text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {nextAppointment.time} con Dr. {doctorsMap.get(nextAppointment.doctorId) || 'N/A'}
                </p>
              </div>
              <Button variant="outline">
                Ver Detalles <ArrowRight className="ml-2"/>
              </Button>
          </CardContent>
        </Card>
      ) : (
         <Card className="bg-secondary/50 border-secondary/60">
            <CardHeader className="flex flex-row items-center gap-4">
                 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                    <Calendar className="h-6 w-6" />
                </div>
                <div>
                    <CardTitle>No tienes próximas citas</CardTitle>
                    <CardDescription>¿Necesitas una consulta? Solicita una cita ahora mismo.</CardDescription>
                </div>
            </CardHeader>
         </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:border-primary/50 hover:bg-primary/5 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
                <Calendar className="text-primary"/> Mis Citas
            </CardTitle>
            <CardDescription>
                Revisa tus próximas citas y tu historial de consultas pasadas.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Button variant="outline" className="w-full">
                Ir a Mis Citas <ArrowRight className="ml-2"/>
            </Button>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 hover:bg-primary/5 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
                <FileText className="text-primary"/> Historial Médico
            </CardTitle>
            <CardDescription>
              Consulta tus diagnósticos, resultados y recetas de forma segura.
            </CardDescription>
          </CardHeader>
           <CardContent>
             <Button variant="outline" className="w-full">
                Ver mi Historial <ArrowRight className="ml-2"/>
            </Button>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 hover:bg-primary/5 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
                <User className="text-primary"/> Mi Perfil
            </CardTitle>
            <CardDescription>
              Actualiza tu información de contacto y datos personales.
            </CardDescription>
          </CardHeader>
           <CardContent>
             <Button variant="outline" className="w-full">
                Gestionar mi Perfil <ArrowRight className="ml-2"/>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
