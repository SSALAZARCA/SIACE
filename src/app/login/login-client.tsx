"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPageClient() {
  const router = useRouter();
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
    console.log("Form submitted, email:", email);
    setIsLoading(true);
    setErrorMessage("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      console.log("signIn result:", result);

      if (result?.error) {
        setErrorMessage(result.error);
        setIsLoading(false);
      } else {
        console.log("Login successful, redirecting to:", callbackUrl);
        window.location.href = callbackUrl;
      }
    } catch (err) {
      console.error("signIn error:", err);
      setErrorMessage("Error de conexión. Intenta de nuevo.");
      setIsLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="w-full max-w-md mx-auto" suppressHydrationWarning>
        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
            <CardDescription>Accede a tu panel de calidad educativa</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 w-12 bg-muted rounded animate-pulse" />
              <div className="h-10 w-full bg-muted rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-20 bg-muted rounded animate-pulse" />
              <div className="h-10 w-full bg-muted rounded animate-pulse" />
            </div>
            <div className="h-11 w-full bg-primary/30 rounded animate-pulse" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto" suppressHydrationWarning>
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
          <CardDescription>Accede a tu panel de calidad educativa</CardDescription>
        </CardHeader>
        <CardContent suppressHydrationWarning>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>
                {error === "RateLimit"
                  ? "Demasiados intentos. Intenta de nuevo en unos minutos."
                  : error === "CredentialsSignin"
                  ? "Credenciales inválidas. Verifica tu email y contraseña."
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
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@siace.edu.co"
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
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

          <div className="mt-4 text-center text-sm text-muted-foreground">
            ¿No tienes una cuenta?{" "}
            <Link
              href="/register"
              className="font-medium text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary/20 rounded"
            >
              Regístrate aquí
            </Link>
          </div>

          <p className="text-center text-xs text-gray-500 mt-4">
            ¿Olvidaste tu contraseña? Contacta al administrador del sistema.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-3 text-xs text-gray-500 mt-6 mx-auto max-w-md">
        <div className="flex items-center justify-center gap-1">
          <span className="flex h-3 w-3 items-center justify-center rounded bg-green-100 text-green-600">✓</span>
          <span>Seguro</span>
        </div>
        <div className="flex items-center justify-center gap-1">
          <span className="flex h-3 w-3 items-center justify-center rounded bg-blue-100 text-blue-600">🏢</span>
          <span>Multi-tenant</span>
        </div>
        <div className="flex items-center justify-center gap-1">
          <span className="flex h-3 w-3 items-center justify-center rounded bg-purple-100 text-purple-600">📊</span>
          <span>CONACES</span>
        </div>
      </div>

      <p className="text-center text-xs text-gray-400 mt-4">
        © 2025 SIAC-ES - Calidad en Educación Superior Colombiana
      </p>
    </div>
  );
}