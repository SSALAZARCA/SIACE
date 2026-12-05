import { Suspense } from "react";

import LoginPageClient from "./login-client";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
          Cargando inicio de sesión...
        </div>
      }
    >
      <LoginPageClient />
    </Suspense>
  );
}