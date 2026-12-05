import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { DashboardLayout } from "@/components/DashboardLayout";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "SIAC-ES | Sistema Integral de Aseguramiento de la Calidad",
  description:
    "Plataforma SaaS multi-institución para el aseguramiento de la calidad en Educación Superior (Decreto 1330, CNA, SNIES y Registro Calificado).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased selection:bg-primary/20",
          inter.variable
        )}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <DashboardLayout>{children}</DashboardLayout>
          </AuthProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}