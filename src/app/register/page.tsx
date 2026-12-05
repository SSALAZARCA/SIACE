"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { registerUser } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await registerUser(formData);

    setLoading(false);

    if (!result.success) {
      toast({
        variant: "destructive",
        title: "Error al registrar",
        description: result.error,
      });
    } else {
      toast({
        title: "¡Registro Exitoso!",
        description: "Tu cuenta ha sido creada y vinculada a tu institución. Ahora puedes iniciar sesión.",
      });
      router.push("/login");
    }
  };

  if (!mounted) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50/50 dark:bg-gray-900/50" suppressHydrationWarning>
        <Card className="w-[420px]">
          <CardHeader>
            <CardTitle>Registro de Usuario</CardTitle>
            <CardDescription>Crea tu cuenta para acceder a SIACE</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 w-28 bg-muted rounded animate-pulse" />
              <div className="h-10 w-full bg-muted rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-16 bg-muted rounded animate-pulse" />
              <div className="h-10 w-full bg-muted rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-20 bg-muted rounded animate-pulse" />
              <div className="h-10 w-full bg-muted rounded animate-pulse" />
            </div>
            <div className="h-10 w-full bg-primary/30 rounded animate-pulse" />
          </CardContent>
          <CardFooter className="flex justify-center text-sm text-muted-foreground">
            ¿Ya tienes cuenta?&nbsp;<Link href="/login" className="text-primary hover:underline">Inicia sesión</Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50/50 dark:bg-gray-900/50" suppressHydrationWarning>
      <Card className="w-[420px]">
        <CardHeader>
          <CardTitle>Registro de Usuario</CardTitle>
          <CardDescription>Crea tu cuenta vinculada a tu IES o Institución Universitaria</CardDescription>
        </CardHeader>
        <CardContent suppressHydrationWarning>
          <form onSubmit={handleRegister} className="space-y-4" suppressHydrationWarning>
            <div className="space-y-2" suppressHydrationWarning>
              <Label htmlFor="name">Nombre Completo</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Juan Pérez"
                required
                minLength={3}
                suppressHydrationWarning
              />
            </div>
            <div className="space-y-2" suppressHydrationWarning>
              <Label htmlFor="email">Correo Electrónico Institucional</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="juan@institucion.edu.co"
                required
                suppressHydrationWarning
              />
            </div>
            <div className="space-y-2" suppressHydrationWarning>
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Mínimo 8 caracteres"
                required
                minLength={8}
                suppressHydrationWarning
              />
            </div>
            <div className="space-y-2" suppressHydrationWarning>
              <Label htmlFor="codigoInvitacion">Código de Invitación IES / IU (Opcional)</Label>
              <Input
                id="codigoInvitacion"
                name="codigoInvitacion"
                type="text"
                placeholder="Ej. IES-A1B2C3"
                suppressHydrationWarning
              />
              <p className="text-xs text-muted-foreground">
                Si usas tu correo institucional oficial o un código de invitación, tu cuenta se asignará automáticamente a tu universidad.
              </p>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creando cuenta..." : "Registrarse"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-muted-foreground">
          ¿Ya tienes cuenta?&nbsp;<Link href="/login" className="text-primary hover:underline">Inicia sesión</Link>
        </CardFooter>
      </Card>
    </div>
  );
}
