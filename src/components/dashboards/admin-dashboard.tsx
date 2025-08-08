"use client";

import { useState, useEffect } from "react";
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogOut, Shield, LayoutDashboard, Users, Calendar, Settings, ChevronDown } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { collection, getDocs } from "firebase/firestore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

type AdminDashboardProps = {
  user: {
    fullName: string;
  };
};

type UserData = {
  id: string;
  fullName: string;
  email: string;
  role: 'administrador' | 'doctor' | 'paciente';
  phone: string;
  city: string;
  address: string;
};


function AdminOverview() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Bienvenido</CardTitle>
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
    const { toast } = useToast();

    useEffect(() => {
        const fetchUsers = async () => {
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
                    title: "Error",
                    description: "No se pudieron cargar los usuarios. Inténtalo de nuevo.",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [toast]);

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

    if (loading) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Gestión de Usuarios</CardTitle>
                    <CardDescription>
                        Administra pacientes, doctores y otros administradores.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Gestión de Usuarios</CardTitle>
                <CardDescription>
                    Aquí puedes ver y administrar a todos los usuarios registrados en la plataforma.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre Completo</TableHead>
                                <TableHead>Correo Electrónico</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead>Teléfono</TableHead>
                                <TableHead>Ciudad</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.fullName}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={getRoleVariant(user.role)} className="capitalize">{user.role}</Badge>
                                    </TableCell>
                                    <TableCell>{user.phone}</TableCell>
                                    <TableCell>{user.city}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                 {users.length === 0 && !loading && (
                    <div className="text-center py-10 text-muted-foreground">
                        No se encontraron usuarios.
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

function AppointmentsManagement() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Gestión de Citas</CardTitle>
                <CardDescription>
                    Supervisa todas las citas médicas.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Aquí podrás ver el calendario de citas, agendar nuevas y gestionar las existentes.</p>
            </CardContent>
        </Card>
    )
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
    const names = name.split(' ');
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
                    <h1 className="text-2xl font-semibold capitalize">{activeView.replace('-', ' ')}</h1>
                </div>
                 {renderContent()}
            </SidebarInset>
        </div>
    </SidebarProvider>
  );
}
