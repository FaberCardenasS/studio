"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText, Download } from "lucide-react";
import { Button } from "../ui/button";

export function MedicalHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial Médico</CardTitle>
        <CardDescription>
          Aquí encontrarás un resumen de tus consultas y resultados de laboratorio.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center text-center py-12 border-2 border-dashed rounded-lg">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground">Tu historial médico está vacío</h3>
            <p className="text-muted-foreground mt-2 max-w-md">
              A medida que completes consultas y exámenes, tus registros aparecerán aquí para que puedas consultarlos y descargarlos.
            </p>
             <Button variant="outline" className="mt-6" disabled>
                <Download className="mr-2" />
                Descargar Resumen
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
