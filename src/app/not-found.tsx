import { FileQuestion } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex h-full min-h-[600px] w-full items-center justify-center p-6">
      <Card className="w-[450px] shadow-lg border-muted">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <FileQuestion className="h-6 w-6 text-muted-foreground" />
          </div>
          <CardTitle className="text-4xl font-bold">404</CardTitle>
          <CardDescription className="text-lg mt-2">
            Página no encontrada
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center pt-4">
          <p className="text-sm text-muted-foreground mb-6">
            Lo sentimos, no pudimos encontrar la página que estás buscando. Puede que haya sido movida o eliminada.
          </p>
          <div className="flex justify-center gap-4">
            <Button asChild>
              <Link href="/">
                Volver al Inicio
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
