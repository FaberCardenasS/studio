"use client";

import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarProvider,
  SidebarInset,
} from "@/components/ui/sidebar";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LogOut, User, Calendar, Stethoscope, Settings, ChevronDown, LayoutDashboard } from "lucide-react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type DoctorDashboardProps = {
  user: {
    fullName: string;
  };
};

function DoctorOverview() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Panel de Control</CardTitle>
                <CardDescription>
                    Desde aquí puedes gestionar a tus pacientes y citas. Usa la barra lateral para navegar.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Selecciona una opción del menú para comenzar.</p>
            </CardContent>
        </Card>
    )
}

function PatientManagement() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Gestión de Pacientes</CardTitle>
                <CardDescription>
                    Busca y gestiona los historiales clínicos de tus pacientes.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Aquí podrás ver la lista de tus pacientes, añadir nuevos y consultar sus historiales.</p>
            </CardContent>
        </Card>
    )
}

function DoctorAppointments() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Gestión de Citas</CardTitle>
                <CardDescription>
                    Supervisa tu agenda de citas.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Aquí podrás ver tu calendario de citas y los detalles de cada una.</p>
            </CardContent>
        </Card>
    )
}


export function DoctorDashboard({ user }: DoctorDashboardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState("overview");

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

  const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length === 0 || names[0] === '') return 'U';
    return names.map((n) => n[0]).join('').toUpperCase();
  }

  const renderContent = () => {
    switch (activeView) {
        case 'overview':
            return <DoctorOverview />;
        case 'patients':
            return <PatientManagement />;
        case 'appointments':
            return <DoctorAppointments />;
        default:
            return <DoctorOverview />;
    }
  }

  return (
    <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background">
            <Sidebar>
                <SidebarHeader className="p-4">
                     <div className="flex items-center gap-3">
                        <Stethoscope className="h-10 w-10 text-primary" />
                        <div className="flex flex-col">
                            <span className="text-lg font-semibold tracking-tight text-primary">Panel de Doctor</span>
                            <span className="text-sm text-muted-foreground">Dr. {user.fullName}</span>
                        </div>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarMenu>
                         <SidebarMenuItem>
                             <SidebarMenuButton onClick={() => setActiveView('overview')} isActive={activeView === 'overview'}>
                                <LayoutDashboard />
                                Panel General
                             </SidebarMenuButton>
                         </SidebarMenuItem>
                         <SidebarMenuItem>
                             <SidebarMenuButton onClick={() => setActiveView('appointments')} isActive={activeView === 'appointments'}>
                                 <Calendar />
                                 Mis Citas
                             </SidebarMenuButton>
                         </SidebarMenuItem>
                         <SidebarMenuItem>
                             <SidebarMenuButton onClick={() => setActiveView('patients')} isActive={activeView === 'patients'}>
                                 <User />
                                 Mis Pacientes
                             </SidebarMenuButton>
                         </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarContent>
                 <SidebarFooter className="p-4">
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="w-full justify-start items-center gap-3">
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col items-start">
                                    <span className="font-medium">Dr. {user.fullName}</span>
                                </div>
                                <ChevronDown className="ml-auto h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">Dr. {user.fullName}</p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={handleLogout}>
                                <LogOut className="mr-2" />
                                Cerrar Sesión
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarFooter>
            </Sidebar>
            <SidebarInset className="flex-1 p-4 md:p-6">
                <div className="flex items-center gap-4 mb-6">
                    <SidebarTrigger className="md:hidden"/>
                    <h1 className="text-2xl font-semibold capitalize">
                        {activeView === 'overview' ? 'Panel General' : activeView === 'appointments' ? 'Mis Citas' : 'Mis Pacientes'}
                    </h1>
                </div>
                 {renderContent()}
            </SidebarInset>
        </div>
    </SidebarProvider>
  );
}
