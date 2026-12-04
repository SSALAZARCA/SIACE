"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

export function ImpersonateButton({ institucionId }: { institucionId: string }) {
  const router = useRouter();

  const handleImpersonate = async () => {
    try {
      const res = await fetch("/api/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ institucionId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.csrfToken && typeof window !== "undefined") {
          window.sessionStorage.setItem("siace_impersonate_csrf", data.csrfToken);
        }
        router.push("/admin/dashboard");
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Button variant="secondary" className="w-full gap-2 mt-4" onClick={handleImpersonate}>
      Administrar Institución
      <ArrowRight className="h-4 w-4" />
    </Button>
  );
}
