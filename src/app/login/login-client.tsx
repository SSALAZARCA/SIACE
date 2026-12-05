"use client";

import {
  ArrowLeft,
  Award,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPageClient() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const error = searchParams.get("error");

  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMessage(
          result.error === "CredentialsSignin"
            ? "Credenciales inválidas. Verifica tu correo y contraseña."
            : result.error
        );
        setIsLoading(false);
      } else {
        window.location.href = callbackUrl;
      }
    } catch {
      setErrorMessage("Error de conexión. Intenta de nuevo.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground" suppressHydrationWarning>
      {/* Panel izquierdo institucional (escritorio) */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 text-slate-50 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.28),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.22),transparent_55%)]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            SIAC<span className="text-indigo-400">-ES</span>
          </span>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Aislamiento Multi-IES / IU Garantizado
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Aseguramiento de la Calidad Universitaria en un solo ecosistema.
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Centraliza autoevaluación, Matriz RAPs (Decreto 1330), reportes XML SNIES, cuadros maestros CNA y planes de mejora sin mezclar datos entre instituciones.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2">
            {[
              { icon: Building2, text: "Entorno independiente por cada Universidad o Institución Universitaria" },
              { icon: Target, text: "Matriz interactiva de Resultados de Aprendizaje (RAPs) y tributación" },
              { icon: Award, text: "Reportes SNIES, CNA Pregrado/Posgrado/Institucional y Registro Calificado" },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} SIAC-ES · Calidad en Educación Superior Colombiana
        </p>
      </div>

      {/* Panel derecho: Formulario de inicio de sesión */}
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
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              SIAC<span className="text-primary">-ES</span>
            </span>
          </div>

          <Card className="border-border/80 shadow-xl">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold">Iniciar Sesión</CardTitle>
              <CardDescription>
                Accede al panel de aseguramiento de la calidad de tu institución
              </CardDescription>
            </CardHeader>

            <CardContent suppressHydrationWarning>
              {!mounted ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                    <div className="h-10 w-full bg-muted rounded animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 w-20 bg-muted rounded animate-pulse" />
                    <div className="h-10 w-full bg-muted rounded animate-pulse" />
                  </div>
                  <div className="h-11 w-full bg-primary/30 rounded animate-pulse" />
                </div>
              ) : (
                <>
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertDescription>
                        {error === "RateLimit"
                          ? "Demasiados intentos. Intenta de nuevo en unos minutos."
                          : error === "CredentialsSignin"
                            ? "Credenciales inválidas. Verifica tu correo y contraseña."
                            : "Error al iniciar sesión. Intenta de nuevo."}
                      </AlertDescription>
                    </Alert>
                  )}

                  {errorMessage && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4" suppressHydrationWarning>
                    <div className="space-y-2" suppressHydrationWarning>
                      <Label htmlFor="email">Correo Electrónico</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="nombre@institucion.edu.co"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={isLoading}
                        autoComplete="email"
                        suppressHydrationWarning
                      />
                    </div>

                    <div className="space-y-2" suppressHydrationWarning>
                      <Label htmlFor="password">Contraseña</Label>
                      <div className="relative" suppressHydrationWarning>
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          disabled={isLoading}
                          autoComplete="current-password"
                          className="pr-10"
                          suppressHydrationWarning
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          disabled={isLoading}
                          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Iniciando sesión...
                        </>
                      ) : (
                        "Iniciar Sesión"
                      )}
                    </Button>
                  </form>

                  <div className="mt-5 text-center text-sm text-muted-foreground">
                    ¿Tienes código de invitación de tu universidad?{" "}
                    <Link
                      href="/register"
                      className="font-semibold text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary/20 rounded"
                    >
                      Regístrate aquí
                    </Link>
                  </div>

                  <p className="text-center text-xs text-muted-foreground mt-3">
                    ¿Olvidaste tu contraseña? Solicita una clave temporal al Administrador de tu institución.
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-3 text-xs text-muted-foreground mt-6">
            <div className="flex items-center justify-center gap-1.5 rounded-lg border bg-card/60 py-2">
              <Lock className="h-3.5 w-3.5 text-emerald-500" />
              <span>Cifrado JWT</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-lg border bg-card/60 py-2">
              <Building2 className="h-3.5 w-3.5 text-blue-500" />
              <span>Multi-IES</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-lg border bg-card/60 py-2">
              <Award className="h-3.5 w-3.5 text-violet-500" />
              <span>MEN / CNA</span>
            </div>
          </div>
        </div>

        <p className="lg:hidden text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} SIAC-ES · Educación Superior Colombiana
        </p>
        <div className="hidden lg:block" />
      </div>
    </div>
  );
}