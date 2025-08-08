"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogOut, HeartPulse } from "lucide-react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

type PatientDashboardProps = {
  user: {
    fullName: string;
  };
};

export function PatientDashboard({ user }: PatientDashboardProps) {
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Cierre de Sesión Exitoso",
        description: "Has cerrado sesión correctamente.",
      });
      router.push("/login");
    } catch (error) {
      console.error("Error signing out: ", error);
      toast({
        title: "Error",
        description: "No se pudo cerrar la sesión. Inténtalo de nuevo.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full max-w-lg text-center shadow-xl">
      <CardHeader>
         <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <HeartPulse className="h-10 w-10" />
        </div>
        <CardTitle className="text-3xl font-headline text-primary">
          Portal del Paciente
        </CardTitle>
        <CardDescription className="text-lg">
          Bienvenido, {user.fullName}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-8">
         Tu bienestar, simplificado. Accede a tu información clínica, gestiona tus citas y toma el control de tu salud.
        </p>
        <div className="flex justify-center">
          <Button onClick={handleLogout} size="lg">
            <LogOut className="mr-2 h-5 w-5" />
            Cerrar Sesión
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
