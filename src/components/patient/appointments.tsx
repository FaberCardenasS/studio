"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PlusCircle, Clock, CheckCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { AppointmentData, DoctorData } from "@/components/dashboards/patient-dashboard";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { RequestAppointmentForm } from "@/components/patient/request-appointment-form";

type AppointmentsProps = {
  appointments: AppointmentData[];
  doctorsMap: Map<string, string>;
  doctors: DoctorData[];
  onSuccess: () => void;
};

export function Appointments({ appointments, doctorsMap, doctors, onSuccess }: AppointmentsProps) {
  const [isRequestOpen, setRequestOpen] = useState(false);
  const now = new Date();
  
  const upcomingAppointments = appointments.filter(app => new Date(app.date) >= now && (app.status === 'programada'));
  const pastAppointments = appointments.filter(app => new Date(app.date) < now || (app.status !== 'programada'));

  const getStatusVariant = (status: AppointmentData['status']) => {
    switch (status) {
        case 'programada': return 'secondary';
        case 'completada': return 'default';
        case 'cancelada': return 'destructive';
    }
  }

  const handleSuccess = () => {
    setRequestOpen(false);
    onSuccess();
  }

  const renderAppointmentsTable = (apps: AppointmentData[], isUpcoming: boolean) => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Doctor</TableHead>
            <TableHead>Tipo de Cita</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Hora</TableHead>
            <TableHead>Motivo</TableHead>
            { !isUpcoming && <TableHead>Estado</TableHead> }
          </TableRow>
        </TableHeader>
        <TableBody>
          {apps.length > 0 ? apps.map((app) => (
            <TableRow key={app.id}>
              <TableCell className="font-medium">{doctorsMap.get(app.doctorId) || 'N/A'}</TableCell>
              <TableCell>{app.appointmentType}</TableCell>
              <TableCell>{format(app.date, 'PPP', { locale: es })}</TableCell>
              <TableCell>{app.time}</TableCell>
              <TableCell className="max-w-[200px] truncate">{app.reason}</TableCell>
              { !isUpcoming && 
                <TableCell>
                  <Badge variant={getStatusVariant(app.status)} className="capitalize">{app.status}</Badge>
                </TableCell>
              }
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={isUpcoming ? 5 : 6} className="h-24 text-center">
                {isUpcoming ? "No tienes próximas citas." : "No tienes citas en el historial."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <CardTitle>Gestión de Citas</CardTitle>
          <CardDescription>
            Revisa tus citas, solicita nuevas y gestiona tu agenda.
          </CardDescription>
        </div>
        <Dialog open={isRequestOpen} onOpenChange={setRequestOpen}>
          <DialogTrigger asChild>
            <Button className="shrink-0">
              <PlusCircle className="mr-2" />
              Solicitar Cita
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>Solicitar una Nueva Cita</DialogTitle>
              <DialogDescription>
                Completa el formulario para enviar tu solicitud de cita. El personal administrativo confirmará la hora.
              </DialogDescription>
            </DialogHeader>
            <RequestAppointmentForm doctors={doctors} onSuccess={handleSuccess} />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="upcoming">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upcoming">
              <Clock className="mr-2" /> Próximas
            </TabsTrigger>
            <TabsTrigger value="past">
              <CheckCircle className="mr-2" /> Historial
            </TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="mt-4">
            {renderAppointmentsTable(upcomingAppointments, true)}
          </TabsContent>
          <TabsContent value="past" className="mt-4">
            {renderAppointmentsTable(pastAppointments, false)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
