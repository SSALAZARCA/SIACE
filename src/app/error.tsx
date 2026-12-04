"use client";

import { AlertCircle } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Aquí puedes registrar el error en un servicio de reporte de errores como Sentry
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full min-h-[600px] w-full items-center justify-center p-6">
      <Card className="w-[450px] shadow-lg border-red-200">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold">¡Algo salió mal!</CardTitle>
          <CardDescription>
            Ha ocurrido un error inesperado al cargar esta página.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center pt-4">
          <p className="text-sm text-muted-foreground mb-6">
            Hemos registrado el incidente. Puedes intentar cargar la página nuevamente o volver al inicio.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => window.location.href = '/'}>
              Volver al Inicio
            </Button>
            <Button onClick={() => reset()}>
              Intentar nuevamente
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
