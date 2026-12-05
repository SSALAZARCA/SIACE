"use client";

import { Building2, GraduationCap, ShieldCheck, BarChart3 } from "lucide-react";
import React from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 mb-4">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">SIAC-ES</h1>
          <p className="text-gray-600 mt-1">Sistema Integral de Aseguramiento de la Calidad</p>
        </div>
        
        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
            <CardDescription>Accede a tu panel de calidad educativa</CardDescription>
          </CardHeader>
          <CardContent>
            {children}
            
            <Separator className="my-6" />
            
            <div className="grid grid-cols-3 gap-3 text-xs text-gray-500">
              <div className="flex items-center justify-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                <span>Seguro</span>
              </div>
              <div className="flex items-center justify-center gap-1">
                <Building2 className="h-3 w-3" />
                <span>Multi-tenant</span>
              </div>
              <div className="flex items-center justify-center gap-1">
                <BarChart3 className="h-3 w-3" />
                <span>CONACES</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <p className="text-center text-xs text-gray-400 mt-4">
          © 2025 SIAC-ES - Calidad en Educación Superior Colombiana
        </p>
      </div>
    </div>
  );
}