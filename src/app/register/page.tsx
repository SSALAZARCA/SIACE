"use client";

import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { registerUser } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground" suppressHydrationWarning>
      {/* Panel izquierdo informativo */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 text-slate-50 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.28),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.2),transparent_55%)]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            SIAC<span className="text-indigo-400">-ES</span>
          </span>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <KeyRound className="h-3.5 w-3.5" />
            Vinculación Automática a tu Universidad
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Únete al entorno privado de tu IES o Institución Universitaria.
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Al registrarte con el código de invitación o el dominio de correo institucional de tu universidad, tu cuenta queda aislada dentro de tu institución desde el primer segundo.
          </p>

          <div className="space-y-3 pt-2">
            {[
              "Vinculación por Código de Invitación oficial (ej. IES-A1B2C3)",
              "Reconocimiento automático por dominio institucional (@tu-ies.edu.co)",
              "Separación total de bases de datos y archivos S3 entre instituciones",
            ].map((text, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} SIAC-ES · Arquitectura Multi-Inquilino Segura
        </p>
      </div>

      {/* Panel derecho: Formulario */}
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al inicio
          </Link>
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md mx-auto my-8">
          <Card className="border-border/80 shadow-xl">
            <CardHeader className="text-center space-y-1">
              <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <CardTitle className="text-2xl font-bold">Crear Cuenta Institucional</CardTitle>
              <CardDescription>
                Regístrate y vincula tu perfil a tu IES o Institución Universitaria
              </CardDescription>
            </CardHeader>

            <CardContent suppressHydrationWarning>
              {!mounted ? (
                <div className="space-y-4">
                  <div className="h-10 w-full bg-muted rounded animate-pulse" />
                  <div className="h-10 w-full bg-muted rounded animate-pulse" />
                  <div className="h-10 w-full bg-muted rounded animate-pulse" />
                  <div className="h-11 w-full bg-primary/30 rounded animate-pulse" />
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4" suppressHydrationWarning>
                  <div className="space-y-2" suppressHydrationWarning>
                    <Label htmlFor="name">Nombre Completo</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Ej. Laura Gómez"
                      required
                      minLength={3}
                      disabled={loading}
                      suppressHydrationWarning
                    />
                  </div>

                  <div className="space-y-2" suppressHydrationWarning>
                    <Label htmlFor="email">Correo Electrónico Institucional</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="laura@institucion.edu.co"
                      required
                      disabled={loading}
                      suppressHydrationWarning
                    />
                  </div>

                  <div className="space-y-2" suppressHydrationWarning>
                    <Label htmlFor="password">Contraseña</Label>
                    <div className="relative" suppressHydrationWarning>
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Mínimo 8 caracteres"
                        required
                        minLength={8}
                        disabled={loading}
                        className="pr-10"
                        suppressHydrationWarning
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        disabled={loading}
                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2" suppressHydrationWarning>
                    <Label htmlFor="codigoInvitacion" className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                      Código de Invitación IES / IU (Opcional)
                    </Label>
                    <Input
                      id="codigoInvitacion"
                      name="codigoInvitacion"
                      type="text"
                      placeholder="Ej. IES-A1B2C3"
                      disabled={loading}
                      suppressHydrationWarning
                    />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Si ingresas un código de invitación o usas el dominio de correo oficial de tu institución, tu cuenta se asignará automáticamente a tu universidad.
                    </p>
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creando cuenta...
                      </>
                    ) : (
                      "Crear Cuenta"
                    )}
                  </Button>
                </form>
              )}
            </CardContent>

            <CardFooter className="flex justify-center text-sm text-muted-foreground">
              ¿Ya tienes cuenta?&nbsp;
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Inicia sesión
              </Link>
            </CardFooter>
          </Card>
        </div>

        <div />
      </div>
    </div>
  );
}
