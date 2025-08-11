"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText, Download, Loader2, XCircle } from "lucide-react";
import { Button } from "../ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { auth, db } from "@/lib/firebase";
import { collection, query, where, getDocs, Timestamp, orderBy } from "firebase/firestore";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { AppointmentData } from "../dashboards/patient-dashboard";

type MedicalRecord = {
  id: string;
  appointmentId: string;
  date: Date;
  doctorName: string;
  diagnosis: string;
  notes: string;
  prescriptionUrl?: string;
};

export function MedicalHistory() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [cancelledAppointments, setCancelledAppointments] = useState<AppointmentData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchHistory = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      toast({ title: "Error", description: "No se pudo verificar el usuario.", variant: "destructive" });
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      // Fetch medical records (completed appointments)
      const recordsQuery = query(
        collection(db, "medicalRecords"),
        where("patientId", "==", currentUser.uid),
        orderBy("date", "desc")
      );
      
      const recordsSnapshot = await getDocs(recordsQuery);
      const recordsList = recordsSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: (data.date as Timestamp).toDate(),
        } as MedicalRecord
      });
      setRecords(recordsList);

      // Fetch cancelled appointments
      const appointmentsQuery = query(
        collection(db, "appointments"),
        where("patientId", "==", currentUser.uid),
        where("status", "==", "cancelada"),
        orderBy("date", "desc")
      );
      const appointmentsSnapshot = await getDocs(appointmentsQuery);
      const appointmentsList = appointmentsSnapshot.docs.map(doc => {
          const data = doc.data();
          return {
          id: doc.id,
          ...data,
          date: (data.date as Timestamp).toDate(),
          } as AppointmentData;
      });
      setCancelledAppointments(appointmentsList);


    } catch (error: any) {
      console.error("Error fetching medical history: ", error);
      toast({ 
        title: "Error al cargar el historial", 
        description: `Hubo un problema al consultar tus datos. Es posible que falten permisos en Firestore. ${error.message}`,
        variant: "destructive",
        duration: 10000,
      })
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);


  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Historial Médico</CardTitle>
          <CardDescription>
            Cargando tu historial de consultas y resultados...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    )
  }

  const hasHistory = records.length > 0 || cancelledAppointments.length > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Historial de Consultas Completadas</CardTitle>
          <CardDescription>
            Aquí encontrarás un resumen de tus consultas y resultados de laboratorio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {records.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {records.map(record => (
                <AccordionItem value={record.id} key={record.id}>
                  <AccordionTrigger>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold">{format(record.date, "PPP", { locale: es })}</span>
                      <Badge variant="secondary">Dr. {record.doctorName}</Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 px-2">
                    <div>
                      <h4 className="font-semibold text-sm">Diagnóstico Principal</h4>
                      <p className="text-muted-foreground text-sm">{record.diagnosis}</p>
                    </div>
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-sm">Notas de la Consulta</h4>
                      <p className="text-muted-foreground text-sm whitespace-pre-wrap">{record.notes}</p>
                    </div>
                      {record.prescriptionUrl && (
                        <>
                          <Separator />
                          <Button variant="outline" size="sm" onClick={() => window.open(record.prescriptionUrl, '_blank')}>
                            <Download className="mr-2 h-4 w-4"/>
                            Descargar Receta
                          </Button>
                        </>
                      )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              No tienes consultas completadas en tu historial.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historial de Citas Canceladas</CardTitle>
           <CardDescription>
            Aquí encontrarás un registro de tus citas canceladas.
          </CardDescription>
        </CardHeader>
        <CardContent>
           {cancelledAppointments.length > 0 ? (
             <div className="border rounded-lg p-4 space-y-3">
              {cancelledAppointments.map(app => (
                <div key={app.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <XCircle className="h-4 w-4 text-destructive" />
                    <div>
                      <p>Cita cancelada para el <span className="font-semibold">{format(app.date, "PPP", { locale: es })}</span> a las {app.time}</p>
                       <p className="text-xs text-muted-foreground">Motivo: {app.reason}</p>
                    </div>
                  </div>
                  <Badge variant="destructive" className="capitalize">{app.status}</Badge>
                </div>
              ))}
             </div>
           ) : (
              <div className="text-center py-10 text-muted-foreground">
                No tienes citas canceladas en tu historial.
              </div>
           )}
        </CardContent>
      </Card>
      
      {!hasHistory && (
         <div className="flex flex-col items-center justify-center text-center py-12 border-2 border-dashed rounded-lg">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground">Tu historial médico está vacío</h3>
            <p className="text-muted-foreground mt-2 max-w-md">
              A medida que completes o canceles consultas, tus registros aparecerán aquí.
            </p>
        </div>
      )}
    </div>
  );
}
