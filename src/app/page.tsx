import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Stethoscope, LogIn, UserPlus } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg text-center shadow-2xl">
        <CardHeader className="p-8">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
            <Stethoscope className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-4xl font-headline text-primary">
            Bienvenido a Fabex Centro Medico
          </CardTitle>
          <CardDescription className="pt-2 text-lg text-muted-foreground">
            Tu portal de salud en Fabex Centro Medico. Accede a tu información, gestiona tus citas y toma el control de tu bienestar de forma segura y sencilla.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button asChild size="lg">
              <Link href="/login">
                <LogIn className="mr-2" />
                Iniciar Sesión
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/register">
                <UserPlus className="mr-2" />
                Registrarse
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
