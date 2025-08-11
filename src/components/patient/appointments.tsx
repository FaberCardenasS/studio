"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  
  const upcomingAppointments = appointments.filter(app => app.status === 'programada');

  const handleSuccess = () => {
    setRequestOpen(false);
    onSuccess();
  }

  const renderAppointmentsTable = (apps: AppointmentData[]) => (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Doctor</TableHead>
            <TableHead>Tipo de Cita</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Hora</TableHead>
            <TableHead>Motivo</TableHead>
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
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                No tienes próximas citas programadas.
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
          <CardTitle>Mis Próximas Citas</CardTitle>
          <CardDescription>
            Aquí puedes ver tus futuras citas y solicitar nuevas.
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
        {renderAppointmentsTable(upcomingAppointments)}
      </CardContent>
    </Card>
  );
}
