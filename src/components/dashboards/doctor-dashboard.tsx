"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button";
import { LogOut, Users, Calendar, Stethoscope, ChevronDown, LayoutDashboard, Search, MoreHorizontal, CheckCircle, Clock, XCircle, Loader2 } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { format, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, query, where, getDocs, Timestamp, doc, updateDoc, addDoc } from "firebase/firestore";


type DoctorDashboardProps = {
  user: {
    fullName: string;
  };
};

export type UserData = {
  id: string;
  fullName: string;
  email: string;
  role: 'administrador' | 'doctor' | 'paciente';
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


function DoctorOverview({ appointments, usersMap }: { appointments: AppointmentData[], usersMap: Map<string, string> }) {
    const todayAppointments = appointments.filter(app => isToday(app.date) && app.status === 'programada');
    const completedCount = appointments.filter(app => app.status === 'completada').length;
    const pendingCount = appointments.filter(app => app.status === 'programada').length;
    const patientIds = new Set(appointments.map(app => app.patientId));

    return (
         <div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Citas para Hoy</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{todayAppointments.length}</div>
                        <p className="text-xs text-muted-foreground">Consultas programadas hoy</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Citas Completadas</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{completedCount}</div>
                        <p className="text-xs text-muted-foreground">Total histórico</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Citas Pendientes</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingCount}</div>
                        <p className="text-xs text-muted-foreground">En los próximos días</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pacientes Totales</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{patientIds.size}</div>
                        <p className="text-xs text-muted-foreground">Asignados a tu cargo</p>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Pacientes de Hoy</CardTitle>
                    <CardDescription>Esta es la lista de pacientes que tienes programados para atender hoy.</CardDescription>
                </CardHeader>
                <CardContent>
                    {todayAppointments.length > 0 ? (
                        <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead>Hora</TableHead>
                                    <TableHead>Paciente</TableHead>
                                    <TableHead>Tipo Cita</TableHead>
                                    <TableHead>Motivo</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {todayAppointments.map(app => (
                                    <TableRow key={app.id}>
                                        <TableCell>{app.time}</TableCell>
                                        <TableCell>{usersMap.get(app.patientId) || 'N/A'}</TableCell>
                                        <TableCell>{app.appointmentType}</TableCell>
                                        <TableCell>{app.reason}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-10 text-muted-foreground">
                            No tienes citas programadas para hoy.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

function DoctorAppointments({ appointments, usersMap, onUpdate }: { appointments: AppointmentData[], usersMap: Map<string, string>, onUpdate: () => void }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("todas");
    const [selectedAppointment, setSelectedAppointment] = useState<AppointmentData | null>(null);
    const [isCancelAlertOpen, setCancelAlertOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();

    const updateAppointmentStatus = async (appointment: AppointmentData, status: 'completada' | 'cancelada') => {
        setIsUpdating(true);
        try {
            const appointmentRef = doc(db, "appointments", appointment.id);
            await updateDoc(appointmentRef, { status });

            // If completed, create a medical record entry
            if (status === 'completada') {
                await addDoc(collection(db, "medicalRecords"), {
                    appointmentId: appointment.id,
                    patientId: appointment.patientId,
                    doctorId: appointment.doctorId,
                    date: Timestamp.fromDate(appointment.date),
                    doctorName: usersMap.get(appointment.doctorId) || 'N/A',
                    diagnosis: "Diagnóstico pendiente.",
                    notes: "Notas pendientes.",
                    prescriptionUrl: "",
                    createdAt: Timestamp.now(),
                });
                toast({
                    title: "Cita Completada",
                    description: `La cita ha sido marcada como completada y se ha creado una entrada en el historial médico.`
                });
            } else {
                 toast({
                    title: "Cita Actualizada",
                    description: `La cita ha sido marcada como ${status}.`
                });
            }

            onUpdate(); // Refresh data in parent component
        } catch (error) {
            console.error("Error updating appointment status: ", error);
            toast({
                title: "Error",
                description: "No se pudo actualizar el estado de la cita.",
                variant: "destructive"
            });
        } finally {
            setIsUpdating(false);
            setCancelAlertOpen(false);
            setSelectedAppointment(null);
        }
    };

    const handleCancelClick = (appointment: AppointmentData) => {
        setSelectedAppointment(appointment);
        setCancelAlertOpen(true);
    };

    const handleConfirmCancel = () => {
        if (selectedAppointment) {
            updateAppointmentStatus(selectedAppointment, 'cancelada');
        }
    };
    

    const getStatusVariant = (status: AppointmentData['status']) => {
        switch (status) {
            case 'programada': return 'secondary';
            case 'completada': return 'default';
            case 'cancelada': return 'destructive';
        }
    }
    
    const filteredAppointments = appointments.filter(app => {
        const patientName = usersMap.get(app.patientId)?.toLowerCase() || '';
        
        const matchesSearch = searchTerm === "" || patientName.includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "todas" || app.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Gestión de Citas</CardTitle>
                    <CardDescription>
                        Supervisa, busca y filtra todas tus citas médicas.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Buscar por nombre de paciente..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Filtrar por estado" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todas">Todos los estados</SelectItem>
                                <SelectItem value="programada">Programada</SelectItem>
                                <SelectItem value="completada">Completada</SelectItem>
                                <SelectItem value="cancelada">Cancelada</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Paciente</TableHead>
                                    <TableHead>Tipo de Cita</TableHead>
                                    <TableHead>Fecha</TableHead>
                                    <TableHead>Hora</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredAppointments.map((app) => (
                                    <TableRow key={app.id}>
                                        <TableCell className="font-medium">{usersMap.get(app.patientId) || 'N/A'}</TableCell>
                                        <TableCell>{app.appointmentType}</TableCell>
                                        <TableCell>{format(app.date, 'PPP', { locale: es })}</TableCell>
                                        <TableCell>{app.time}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(app.status)} className="capitalize">{app.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0" disabled={isUpdating || app.status !== 'programada'}>
                                                        {isUpdating && selectedAppointment?.id === app.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <span className="sr-only">Abrir menú</span>
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </>
                                                        )}
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => updateAppointmentStatus(app, 'completada')}>
                                                        <CheckCircle className="mr-2 h-4 w-4" />
                                                        Marcar como Completada
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="text-destructive" onClick={() => handleCancelClick(app)}>
                                                        <XCircle className="mr-2 h-4 w-4" />
                                                        Cancelar Cita
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    {filteredAppointments.length === 0 && (
                        <div className="text-center py-10 text-muted-foreground">
                            No se encontraron citas que coincidan con los filtros.
                        </div>
                    )}
                </CardContent>
            </Card>
            <AlertDialog open={isCancelAlertOpen} onOpenChange={setCancelAlertOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro de cancelar la cita?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. La cita con <span className="font-semibold">{usersMap.get(selectedAppointment?.patientId || '')}</span> se marcará como cancelada.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>No, mantener cita</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmCancel} className="bg-destructive hover:bg-destructive/90">
                            Sí, cancelar cita
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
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


export function DoctorDashboard({ user }: DoctorDashboardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState("overview");

  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDoctorData = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
        setLoading(false);
        return;
    }

    setLoading(true);
    try {
        // Fetch appointments for the current doctor
        const appointmentsQuery = query(collection(db, "appointments"), where("doctorId", "==", currentUser.uid));
        const appointmentsSnapshot = await getDocs(appointmentsQuery);
        const appointmentsList = appointmentsSnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                id: doc.id,
                ...data,
                date: (data.date as Timestamp).toDate(),
            } as AppointmentData;
        });
        setAppointments(appointmentsList.sort((a,b) => b.date.getTime() - a.date.getTime()));

        // Fetch all users to map patient names
        const usersCollectionRef = collection(db, "users");
        const usersSnapshot = await getDocs(usersCollectionRef);
        const usersList = usersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as UserData[];
        setUsers(usersList);

    } catch (error) {
        console.error("Error fetching doctor data: ", error);
        toast({
            title: "Error de Carga",
            description: "No se pudieron cargar tus datos. Inténtalo de nuevo.",
            variant: "destructive",
        });
    } finally {
        setLoading(false);
    }
  }, [toast]);
  
  useEffect(() => {
    fetchDoctorData();
  }, [fetchDoctorData]);
  
  const usersMap = useMemo(() => {
    const map = new Map<string, string>();
    users.forEach(user => map.set(user.id, user.fullName));
    return map;
  }, [users]);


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
      return <Skeleton className="h-[400px] w-full" />
    }

    switch (activeView) {
        case 'overview':
            return <DoctorOverview appointments={appointments} usersMap={usersMap} />;
        case 'appointments':
            return <DoctorAppointments appointments={appointments} usersMap={usersMap} onUpdate={fetchDoctorData} />;
        case 'patients':
            return <PatientManagement />;
        default:
            return <DoctorOverview appointments={appointments} usersMap={usersMap} />;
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
                                 <Users />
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
