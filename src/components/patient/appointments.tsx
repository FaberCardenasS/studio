"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, PlusCircle } from "lucide-react";

export function Appointments() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Próximas Citas</CardTitle>
          <CardDescription>
            Aquí puedes ver y gestionar tus próximas citas médicas.
          </CardDescription>
        </div>
        <Button>
          <PlusCircle className="mr-2" />
          Solicitar Cita
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center text-center py-12 border-2 border-dashed rounded-lg">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground">No tienes citas programadas</h3>
            <p className="text-muted-foreground mt-2">
                Haz clic en "Solicitar Cita" para agendar tu próxima consulta.
            </p>
        </div>
      </CardContent>
    </Card>
  );
}
