"use client";

import { CreditCard, Mail, Key } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

import { upsertIntegracion } from "./actions";


const SUPPORTED_INTEGRATIONS = [
    { id: 'Stripe', name: 'Stripe Payments', icon: CreditCard, description: 'Procesamiento de pagos y suscripciones para el SaaS.' },
    { id: 'SendGrid', name: 'SendGrid Email', icon: Mail, description: 'Envío de notificaciones masivas y correos transaccionales.' },
    { id: 'OpenAI', name: 'OpenAI GPT-4', icon: Key, description: 'Motor de Inteligencia Artificial para el análisis de evidencias.' },
];

export default function IntegracionesClient({ initialData }: { initialData: any[] }) {
  const [integraciones, setIntegraciones] = useState(initialData);
  const [loadingConfig, setLoadingConfig] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSave = async (e: React.FormEvent<HTMLFormElement>, proveedor: string) => {
    e.preventDefault();
    setLoadingConfig(proveedor);
    
    const formData = new FormData(e.currentTarget);
    const data = {
      proveedor,
      apiKey: formData.get("apiKey") as string,
      webhookUrl: formData.get("webhookUrl") as string,
      activa: formData.get("activa") === "on"
    };

    const res = await upsertIntegracion(data);
    setLoadingConfig(null);

    if (res.success) {
      toast({ title: "Configuración Guardada", description: `Llaves de ${proveedor} actualizadas.` });
      // Update local state
      const exists = integraciones.find(i => i.proveedor === proveedor);
      if (exists) {
          setIntegraciones(integraciones.map(i => i.proveedor === proveedor ? res.data : i));
      } else {
          setIntegraciones([...integraciones, res.data]);
      }
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {SUPPORTED_INTEGRATIONS.map((integ) => {
        const config = integraciones.find(i => i.proveedor === integ.id) || { apiKey: '', webhookUrl: '', activa: false };

        return (
          <Card key={integ.id} className="flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-2">
                <integ.icon className="h-5 w-5 text-slate-600" />
                <CardTitle>{integ.name}</CardTitle>
              </div>
              <CardDescription>{integ.description}</CardDescription>
            </CardHeader>
            <form onSubmit={(e) => handleSave(e, integ.id)} className="flex flex-col flex-1">
                <CardContent className="space-y-4 flex-1">
                <div className="space-y-2">
                    <Label>API Key Secreta</Label>
                    <Input 
                        name="apiKey" 
                        type="password" 
                        defaultValue={config.apiKey} 
                        placeholder="sk_test_..." 
                    />
                </div>
                {integ.id === 'Stripe' && (
                    <div className="space-y-2">
                        <Label>Webhook Secret</Label>
                        <Input 
                            name="webhookUrl" 
                            type="password" 
                            defaultValue={config.webhookUrl} 
                            placeholder="whsec_..." 
                        />
                    </div>
                )}
                <div className="flex items-center space-x-2 pt-2">
                    <input 
                        type="checkbox" 
                        id={`activa-${integ.id}`} 
                        name="activa" 
                        defaultChecked={config.activa}
                        className="h-4 w-4 rounded border-gray-300"
                    />
                    <Label htmlFor={`activa-${integ.id}`}>Habilitar Integración</Label>
                </div>
                </CardContent>
                <CardFooter>
                <Button type="submit" className="w-full" disabled={loadingConfig === integ.id}>
                    {loadingConfig === integ.id ? "Guardando..." : "Guardar Cambios"}
                </Button>
                </CardFooter>
            </form>
          </Card>
        );
      })}
    </div>
  );
}
