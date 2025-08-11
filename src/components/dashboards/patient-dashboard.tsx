"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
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
import { LogOut, User, Calendar, Stethoscope, ChevronDown, HeartPulse, LayoutDashboard } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { collection, query, where, getDocs, Timestamp, orderBy } from "firebase/firestore";

import { Appointments } from "@/components/patient/appointments";
import { MedicalHistory } from "@/components/patient/medical-history";
import { Profile } from "@/components/patient/profile";
import { PatientOverview } from "@/components/patient/overview";
import { Skeleton } from "@/components/ui/skeleton";

type PatientDashboardProps = {
  user: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    address: string;
  };
};

export type AppointmentData = {
    id: string;
    patientId: string;
    doctorId: string;
    date: Date;
    time: string;
    status: 'programada' | 'completada' | 'cancelada';
    reason: string;
    appointmentType: string;
};

export type DoctorData = {
    id: string;
    fullName: string;
}

export function PatientDashboard({ user }: PatientDashboardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState("overview");

  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [doctors, setDoctors] = useState<DoctorData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setLoading(false);
      toast({ title: "Error", description: "No se pudo verificar el usuario.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      // Fetch appointments for the current patient, ordered by date
      const appointmentsQuery = query(
          collection(db, "appointments"), 
          where("patientId", "==", currentUser.uid),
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
      setAppointments(appointmentsList);

      // Fetch all users with the role 'doctor'
      const doctorsQuery = query(
        collection(db, "users"), 
        where("role", "==", "doctor")
      );
      const doctorsSnapshot = await getDocs(doctorsQuery);
      // Filter for availability on the client side
      const doctorsList = doctorsSnapshot.docs
        .filter(doc => doc.data().availability === true)
        .map(doc => ({
          id: doc.id,
          fullName: doc.data().fullName,
        })) as DoctorData[];
      setDoctors(doctorsList);

    } catch (error: any) {
      console.error("Error fetching patient data: ", error);
      toast({
        title: "Error de Carga",
        description: `No se pudieron cargar tus datos. Verifica tus reglas de Firestore. ${error.message}`,
        variant: "destructive",
        duration: 10000,
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const doctorsMap = useMemo(() => {
    const map = new Map<string, string>();
    doctors.forEach(doc => map.set(doc.id, doc.fullName));
    return map;
  }, [doctors]);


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
    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                </div>
                 <Skeleton className="h-64" />
            </div>
        )
    }

    switch (activeView) {
        case 'overview':
            return <PatientOverview appointments={appointments} doctorsMap={doctorsMap} setActiveView={setActiveView} />;
        case 'appointments':
            return <Appointments appointments={appointments} doctorsMap={doctorsMap} doctors={doctors} onSuccess={fetchData} />;
        case 'history':
            return <MedicalHistory />;
        case 'profile':
            return <Profile user={user} />;
        default:
            return <PatientOverview appointments={appointments} doctorsMap={doctorsMap} setActiveView={setActiveView} />;
    }
  }

  const getPageTitle = () => {
    switch (activeView) {
        case 'overview': return 'Panel General';
        case 'appointments': return 'Mis Citas';
        case 'history': return 'Historial Médico';
        case 'profile': return 'Mi Perfil';
        default: return 'Panel General';
    }
  }

  return (
    <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background">
            <Sidebar>
                <SidebarHeader className="p-4">
                     <div className="flex items-center gap-3">
                        <HeartPulse className="h-10 w-10 text-primary" />
                        <div className="flex flex-col">
                            <span className="text-lg font-semibold tracking-tight text-primary">Portal del Paciente</span>
                            <span className="text-sm text-muted-foreground">Fabex Centro Medico</span>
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
                             <SidebarMenuButton onClick={() => setActiveView('history')} isActive={activeView === 'history'}>
                                 <Stethoscope />
                                 Historial Médico
                             </SidebarMenuButton>
                         </SidebarMenuItem>
                         <SidebarMenuItem>
                             <SidebarMenuButton onClick={() => setActiveView('profile')} isActive={activeView === 'profile'}>
                                 <User />
                                 Mi Perfil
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
                                    <span className="font-medium">{user.fullName}</span>
                                </div>
                                <ChevronDown className="ml-auto h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">{user.fullName}</p>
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
                    <h1 className="text-2xl font-semibold capitalize">{getPageTitle()}</h1>
                </div>
                 {renderContent()}
            </SidebarInset>
        </div>
    </SidebarProvider>
  );
}

    