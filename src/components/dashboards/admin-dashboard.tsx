"use client";

import { useState, useEffect, useMemo } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogOut, Shield, LayoutDashboard, Users, Calendar, Settings, ChevronDown, PlusCircle, MoreHorizontal, Pencil, Trash2, Search, Power } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { collection, getDocs, doc, deleteDoc, Timestamp } from "firebase/firestore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateUserForm, EditUserForm } from "@/components/admin/user-forms";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

type AdminDashboardProps = {
  user: {
    fullName: string;
  };
};

export type UserData = {
  id: string;
  fullName: string;
  email: string;
  role: 'administrador' | 'doctor' | 'paciente';
  phone: string;
  city: string;
  address: string;
  availability?: boolean;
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


function AdminOverview() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Panel de Control</CardTitle>
                <CardDescription>
                    Desde aquí puedes gestionar todos los aspectos de la clínica. Usa la barra lateral para navegar por las diferentes secciones.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Selecciona una opción del menú para comenzar.</p>
            </CardContent>
        </Card>
    )
}

function UsersManagement() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("todos");


    const fetchUsers = async () => {
        setLoading(true);
        try {
            const usersCollectionRef = collection(db, "users");
            const querySnapshot = await getDocs(usersCollectionRef);
            const usersList = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as UserData[];
            setUsers(usersList);
        } catch (error) {
            console.error("Error fetching users: ", error);
            toast({
                title: "Error de Permisos",
                description: "No se pudieron cargar los usuarios. Asegúrate de que las reglas de Firestore son correctas.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleEditClick = (user: UserData) => {
        setSelectedUser(user);
        setEditDialogOpen(true);
    };

    const handleDeleteClick = (user: UserData) => {
        setSelectedUser(user);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedUser) return;

        try {
            await deleteDoc(doc(db, "users", selectedUser.id));
            
            toast({
                title: "Usuario Eliminado",
                description: `El usuario ${selectedUser.fullName} ha sido eliminado de la base de datos. Una Cloud Function se encargará de eliminarlo de Authentication.`,
            });
            
            fetchUsers(); // Refresh the list
        } catch (error) {
            console.error("Error deleting user: ", error);
            toast({
                title: "Error",
                description: "No se pudo eliminar el usuario.",
                variant: "destructive",
            });
        } finally {
            setDeleteDialogOpen(false);
            setSelectedUser(null);
        }
    };

    const getRoleVariant = (role: UserData['role']) => {
        switch (role) {
            case 'administrador':
                return 'default';
            case 'doctor':
                return 'secondary';
            case 'paciente':
            default:
                return 'outline';
        }
    }

    const filteredUsers = users.filter(user => {
        const matchesSearch = searchTerm === "" ||
            user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesRole = roleFilter === "todos" || user.role === roleFilter;

        return matchesSearch && matchesRole;
    });

    if (loading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Gestión de Usuarios</CardTitle>
                    <CardDescription>
                        Cargando usuarios de la plataforma...
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            <Card>
                <CardHeader>
                    <div>
                        <CardTitle>Gestión de Usuarios</CardTitle>
                        <CardDescription>
                            Aquí puedes buscar, filtrar, crear, editar y eliminar usuarios de la plataforma.
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Buscar por nombre o correo..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Filtrar por rol" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todos">Todos los roles</SelectItem>
                                <SelectItem value="administrador">Administrador</SelectItem>
                                <SelectItem value="doctor">Doctor</SelectItem>
                                <SelectItem value="paciente">Paciente</SelectItem>
                            </SelectContent>
                        </Select>
                         <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
                            <DialogTrigger asChild>
                                 <Button className="w-full sm:w-auto">
                                    <PlusCircle className="mr-2" />
                                    Crear Usuario
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                                    <DialogDescription>
                                       Para crear un usuario, es necesario hacerlo a través de una Cloud Function para mayor seguridad.
                                    </DialogDescription>
                                </DialogHeader>
                                <CreateUserForm user={selectedUser ?? undefined} onSuccess={() => {
                                    setCreateDialogOpen(false);
                                    fetchUsers();
                                }} />
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nombre Completo</TableHead>
                                    <TableHead>Correo Electrónico</TableHead>
                                    <TableHead>Rol</TableHead>
                                    <TableHead>Disponibilidad</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium">{user.fullName}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <Badge variant={getRoleVariant(user.role)} className="capitalize">{user.role}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            {user.role === 'doctor' && (
                                                <Badge variant={user.availability ? "default" : "destructive"}>
                                                    <Power className="mr-2 h-3 w-3" />
                                                    {user.availability ? 'Activo' : 'Inactivo'}
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Abrir menú</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => handleEditClick(user)}>
                                                        <Pencil className="mr-2 h-4 w-4" />
                                                        Editar
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDeleteClick(user)} className="text-destructive">
                                                         <Trash2 className="mr-2 h-4 w-4" />
                                                        Eliminar
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    {filteredUsers.length === 0 && !loading && (
                        <div className="text-center py-10 text-muted-foreground">
                            No se encontraron usuarios que coincidan con la búsqueda.
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Edit User Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Editar Rol y Disponibilidad</DialogTitle>
                        <DialogDescription>
                            Modifica el rol del usuario y la disponibilidad para citas.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedUser && <EditUserForm user={selectedUser} onSuccess={() => {
                        setEditDialogOpen(false);
                        setSelectedUser(null);
                        fetchUsers();
                    }} />}
                </DialogContent>
            </Dialog>

             {/* Delete User Alert Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás absolutely seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. Esto eliminará permanentemente al usuario
                             <span className="font-semibold"> {selectedUser?.fullName}</span> de la base de datos de la aplicación.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90">
                            Sí, eliminar usuario
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}

function AppointmentsManagement() {
    const [appointments, setAppointments] = useState<AppointmentData[]>([]);
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("todas");
    const { toast } = useToast();
    const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<AppointmentData | null>(null);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const appointmentsCollectionRef = collection(db, "appointments");
            const appointmentsSnapshot = await getDocs(appointmentsCollectionRef);
            const appointmentsList = appointmentsSnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    date: (data.date as Timestamp).toDate(),
                } as AppointmentData;
            });

            const usersCollectionRef = collection(db, "users");
            const usersSnapshot = await getDocs(usersCollectionRef);
            const usersList = usersSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as UserData[];

            setAppointments(appointmentsList);
            setUsers(usersList);

        } catch (error) {
            console.error("Error fetching data: ", error);
            toast({
                title: "Error de Carga",
                description: "No se pudieron cargar los datos de citas. Verifica tus reglas de Firestore.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, [toast]);

    const usersMap = useMemo(() => {
        const map = new Map<string, string>();
        users.forEach(user => map.set(user.id, user.fullName));
        return map;
    }, [users]);
    
    const filteredAppointments = appointments.filter(app => {
        const patientName = usersMap.get(app.patientId)?.toLowerCase() || '';
        const doctorName = usersMap.get(app.doctorId)?.toLowerCase() || '';
        
        const matchesSearch = searchTerm === "" ||
            patientName.includes(searchTerm.toLowerCase()) ||
            doctorName.includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === "todas" || app.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusVariant = (status: AppointmentData['status']) => {
        switch (status) {
            case 'programada': return 'secondary';
            case 'completada': return 'default';
            case 'cancelada': return 'destructive';
        }
    }

    const handleDeleteClick = (appointment: AppointmentData) => {
        setSelectedAppointment(appointment);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedAppointment) return;

        try {
            await deleteDoc(doc(db, "appointments", selectedAppointment.id));
            toast({
                title: "Cita Eliminada",
                description: `La cita ha sido eliminada permanentemente.`,
            });
            fetchAppointments();
        } catch (error) {
            console.error("Error deleting appointment: ", error);
            toast({
                title: "Error",
                description: "No se pudo eliminar la cita.",
                variant: "destructive",
            });
        } finally {
            setDeleteDialogOpen(false);
            setSelectedAppointment(null);
        }
    };


    if (loading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Gestión de Citas</CardTitle>
                    <CardDescription>
                        Cargando citas de la plataforma...
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Gestión de Citas</CardTitle>
                    <CardDescription>
                        Supervisa, busca y filtra todas las citas médicas de la clínica.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Buscar por paciente o doctor..."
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
                        <Button className="w-full sm:w-auto" disabled>
                            <PlusCircle className="mr-2" />
                            Agendar Cita
                        </Button>
                    </div>

                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Paciente</TableHead>
                                    <TableHead>Doctor</TableHead>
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
                                        <TableCell>{usersMap.get(app.doctorId) || 'N/A'}</TableCell>
                                        <TableCell>{app.appointmentType}</TableCell>
                                        <TableCell>{format(app.date, 'PPP', { locale: es })}</TableCell>
                                        <TableCell>{app.time}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(app.status)} className="capitalize">{app.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Abrir menú</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                    <DropdownMenuItem disabled>
                                                        <Pencil className="mr-2 h-4 w-4" />
                                                        Editar
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDeleteClick(app)} className="text-destructive">
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Eliminar Cita
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    {filteredAppointments.length === 0 && !loading && (
                        <div className="text-center py-10 text-muted-foreground">
                            No se encontraron citas que coincidan con los filtros.
                        </div>
                    )}
                </CardContent>
            </Card>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro de eliminar la cita?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. La cita programada para <span className="font-semibold">{usersMap.get(selectedAppointment?.patientId || '')}</span> con el/la Dr(a). <span className="font-semibold">{usersMap.get(selectedAppointment?.doctorId || '')}</span> será eliminada permanentemente.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90">
                            Sí, eliminar cita
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

function SettingsManagement() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Configuración</CardTitle>
                <CardDescription>
                    Ajustes generales de la plataforma.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Aquí podrás configurar los parámetros de la aplicación.</p>
            </CardContent>
        </Card>
    )
}


export function AdminDashboard({ user }: AdminDashboardProps) {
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
            return <AdminOverview />;
        case 'users':
            return <UsersManagement />;
        case 'appointments':
            return <AppointmentsManagement />;
        case 'settings':
            return <SettingsManagement />;
        default:
            return <AdminOverview />;
    }
  }

  return (
    <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background">
            <Sidebar>
                <SidebarHeader className="p-4">
                     <div className="flex items-center gap-3">
                        <Shield className="h-10 w-10 text-primary" />
                        <div className="flex flex-col">
                            <span className="text-lg font-semibold tracking-tight text-primary">Panel de Control</span>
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
                             <SidebarMenuButton onClick={() => setActiveView('users')} isActive={activeView === 'users'}>
                                 <Users />
                                 Usuarios
                             </SidebarMenuButton>
                         </SidebarMenuItem>
                         <SidebarMenuItem>
                             <SidebarMenuButton onClick={() => setActiveView('appointments')} isActive={activeView === 'appointments'}>
                                 <Calendar />
                                 Citas
                             </SidebarMenuButton>
                         </SidebarMenuItem>
                         <SidebarMenuItem>
                             <SidebarMenuButton onClick={() => setActiveView('settings')} isActive={activeView === 'settings'}>
                                 <Settings />
                                 Configuración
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
                    <h1 className="text-2xl font-semibold capitalize">{activeView === 'overview' ? 'Panel General' : activeView.replace('-', ' ')}</h1>
                </div>
                 {renderContent()}
            </SidebarInset>
        </div>
    </SidebarProvider>
  );
}

    
