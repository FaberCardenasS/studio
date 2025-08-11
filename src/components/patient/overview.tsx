
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, User, ArrowRight, Bell, Clock } from "lucide-react";
import type { AppointmentData } from "@/components/dashboards/patient-dashboard";
import { format, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type PatientOverviewProps = {
  appointments: AppointmentData[];
  doctorsMap: Map<string, string>;
  setActiveView: (view: string) => void;
};

export function PatientOverview({ appointments, doctorsMap, setActiveView }: PatientOverviewProps) {
  
  const todayAppointments = appointments
    .filter(app => isToday(app.date) && app.status === 'programada')
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-6">
      {todayAppointments.length > 0 ? (
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bell className="h-6 w-6" />
              </div>
              <div>
                <CardTitle>Tus Citas para Hoy</CardTitle>
                <CardDescription>Tienes {todayAppointments.length} cita(s) programada(s) para hoy. ¡No lo olvides!</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hora</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Tipo de Cita</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {todayAppointments.map(app => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.time}</TableCell>
                      <TableCell>{doctorsMap.get(app.doctorId) || 'N/A'}</TableCell>
                      <TableCell>{app.appointmentType}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          </CardContent>
        </Card>
      ) : (
         <Card className="bg-secondary/50 border-secondary/60">
            <CardHeader className="flex flex-row items-center gap-4">
                 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                    <Calendar className="h-6 w-6" />
                </div>
                <div>
                    <CardTitle>No tienes citas programadas para hoy</CardTitle>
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
             <Button variant="outline" className="w-full" onClick={() => setActiveView('appointments')}>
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
             <Button variant="outline" className="w-full" onClick={() => setActiveView('history')}>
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
             <Button variant="outline" className="w-full" onClick={() => setActiveView('profile')}>
                Gestionar mi Perfil <ArrowRight className="ml-2"/>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
