"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { User, Mail, Phone, MapPin, Home } from "lucide-react";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";


const profileFormSchema = z.object({
    fullName: z.string().min(2, { message: "El nombre completo debe tener al menos 2 caracteres." }),
    email: z.string().email({ message: "Por favor, ingresa una dirección de correo electrónico válida." }),
    phone: z.string().min(1, { message: "El teléfono es requerido." }).regex(/^\d+$/, { message: "El teléfono solo debe contener números." }),
    city: z.string().min(1, { message: "La ciudad es requerida." }),
    address: z.string().min(1, { message: "La dirección es requerida." }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

type ProfileProps = {
  user: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    address: string;
  };
};

export function Profile({ user }: ProfileProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: user,
  });

  async function onSubmit(data: ProfileFormValues) {
    const currentUser = auth.currentUser;
    if (!currentUser) {
        toast({ title: "Error", description: "Debes iniciar sesión para actualizar tu perfil.", variant: "destructive"});
        return;
    }

    setIsLoading(true);
    try {
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, data);
        toast({
            title: "Perfil Actualizado",
            description: "Tu información ha sido actualizada correctamente.",
        });
    } catch (error) {
        console.error("Error updating profile: ", error);
        toast({
            title: "Error",
            description: "No se pudo actualizar tu perfil. Inténtalo de nuevo.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>Información Personal</CardTitle>
            <CardDescription>
                Revisa y actualiza tus datos de contacto.
            </CardDescription>
        </CardHeader>
        <CardContent>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                    <FormItem className="md:col-span-2">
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
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? "Guardando..." : "Guardar Cambios"}
                        </Button>
                    </div>
                </form>
            </Form>
        </CardContent>
    </Card>
  );
}
