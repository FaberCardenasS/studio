"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { User, Mail, Phone, MapPin, Home, Shield, Power } from "lucide-react";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { UserData } from "@/components/dashboards/admin-dashboard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";


const commonSchema = {
    fullName: z.string().min(2, { message: "El nombre completo debe tener al menos 2 caracteres." }),
    email: z.string().email({ message: "Por favor, ingresa una dirección de correo electrónico válida." }),
    phone: z.string().min(1, { message: "El teléfono es requerido." }).regex(/^\d+$/, { message: "El teléfono solo debe contener números." }),
    city: z.string().min(1, { message: "La ciudad es requerida." }),
    address: z.string().min(1, { message: "La dirección es requerida." }),
    role: z.enum(["paciente", "doctor", "administrador"], { required_error: "El rol es requerido." }),
    availability: z.boolean().optional(),
};

const createFormSchema = z.object({
  ...commonSchema,
});

const editFormSchema = z.object(commonSchema);


type UserFormsProps = {
  onSuccess: () => void;
  user?: UserData;
};

export function CreateUserForm({ onSuccess }: UserFormsProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof createFormSchema>>({
    resolver: zodResolver(createFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      city: "",
      address: "",
      role: "paciente",
      availability: true,
    },
  });

  const role = form.watch("role");

  async function onSubmit(values: z.infer<typeof createFormSchema>) {
    setIsLoading(true);
    try {
      // IMPORTANT: Secure user creation should be handled by a Cloud Function.
      // This function would create the Firebase Auth user and the Firestore document
      // in a secure server environment.
      // Calling auth creation from the client is not recommended for admin panels.
      
      toast({
        title: "Funcionalidad no implementada",
        description: "La creación de usuarios con autenticación desde el panel requiere una Cloud Function para mayor seguridad y no está implementada en esta demostración.",
        variant: "destructive"
      });
      
    } catch (error: any) {
      console.error("Error creating user:", error);
      toast({
        title: "Error de Creación",
        description: "Ocurrió un error durante la creación del usuario.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
        <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Nombre Completo</FormLabel>
                <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <FormControl>
                    <Input placeholder="John Doe" className="pl-10" {...field} />
                </FormControl>
                </div>
                <FormMessage />
            </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Correo Electrónico</FormLabel>
                <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <FormControl>
                    <Input type="email" placeholder="nombre@ejemplo.com" className="pl-10" {...field} />
                </FormControl>
                </div>
                <FormMessage />
            </FormItem>
            )}
        />
         <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono</FormLabel>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        placeholder="1234567890"
                        className="pl-10"
                        {...field}
                        onChange={(e) => {
                          const { value } = e.target;
                          field.onChange(value.replace(/\D/g, ''));
                        }}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ciudad</FormLabel>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        placeholder="Tu ciudad"
                        className="pl-10"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <div className="relative">
                    <Home className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        placeholder="Tu dirección"
                        className="pl-10"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
        <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Rol</FormLabel>
                     <div className="relative">
                        <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger className="pl-10">
                                    <SelectValue placeholder="Selecciona un rol" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="paciente">Paciente</SelectItem>
                                <SelectItem value="doctor">Doctor</SelectItem>
                                <SelectItem value="administrador">Administrador</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <FormMessage />
                </FormItem>
            )}
            />
        {role === 'doctor' && (
          <FormField
            control={form.control}
            name="availability"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                 <div className="space-y-0.5">
                    <FormLabel className="flex items-center">
                        <Power className="mr-2 h-4 w-4 text-muted-foreground" />
                        Disponibilidad
                    </FormLabel>
                     <FormMessage />
                 </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        )}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Creando Usuario..." : "Crear Usuario"}
        </Button>
      </form>
    </Form>
  );
}


export function EditUserForm({ user, onSuccess }: UserFormsProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof editFormSchema>>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      fullName: user?.fullName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      city: user?.city || "",
      address: user?.address || "",
      role: user?.role || "paciente",
      availability: user?.availability ?? true,
    },
  });

  const role = form.watch("role");

  async function onSubmit(values: z.infer<typeof editFormSchema>) {
    if(!user) return;
    
    setIsLoading(true);
    try {
        const userDocRef = doc(db, "users", user.id);
        const dataToUpdate = { ...values };
        if (dataToUpdate.role !== 'doctor') {
          delete dataToUpdate.availability;
        }

        await updateDoc(userDocRef, dataToUpdate);

        toast({
            title: "Usuario Actualizado",
            description: "La información del usuario ha sido actualizada correctamente.",
        });
        onSuccess();
    } catch (error: any) {
        console.error("Error updating user:", error);
        toast({
            title: "Error de Actualización",
            description: "Ocurrió un error al actualizar el usuario.",
            variant: "destructive",
        });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
        <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Nombre Completo</FormLabel>
                <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <FormControl>
                    <Input placeholder="John Doe" className="pl-10" {...field} />
                </FormControl>
                </div>
                <FormMessage />
            </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Correo Electrónico</FormLabel>
                <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <FormControl>
                    <Input type="email" placeholder="nombre@ejemplo.com" className="pl-10" {...field} disabled />
                </FormControl>
                </div>
                <FormMessage />
            </FormItem>
            )}
        />
         <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono</FormLabel>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        placeholder="1234567890"
                        className="pl-10"
                        {...field}
                        onChange={(e) => {
                          const { value } = e.target;
                          field.onChange(value.replace(/\D/g, ''));
                        }}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ciudad</FormLabel>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        placeholder="Tu ciudad"
                        className="pl-10"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <div className="relative">
                    <Home className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        placeholder="Tu dirección"
                        className="pl-10"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
        <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Rol</FormLabel>
                     <div className="relative">
                        <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger className="pl-10">
                                    <SelectValue placeholder="Selecciona un rol" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="paciente">Paciente</SelectItem>
                                <SelectItem value="doctor">Doctor</SelectItem>
                                <SelectItem value="administrador">Administrador</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <FormMessage />
                </FormItem>
            )}
            />
        {role === 'doctor' && (
          <FormField
            control={form.control}
            name="availability"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                    <FormLabel className="flex items-center">
                        <Power className="mr-2 h-4 w-4 text-muted-foreground" />
                        Disponibilidad para citas
                    </FormLabel>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-readonly
                  />
                </FormControl>
              </FormItem>
            )}
          />
        )}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Guardando Cambios..." : "Guardar Cambios"}
        </Button>
      </form>
    </Form>
  );
}

    
