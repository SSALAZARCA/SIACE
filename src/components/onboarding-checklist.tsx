"use client";

import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Circle, Compass, Rocket } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";

import { triggerGuidedTour } from "@/components/guided-tour";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface ChecklistStep {
  id: string;
  title: string;
  description: string;
  href: string;
  completed: boolean;
  ctaLabel: string;
}

export function calculateChecklistProgress(steps: ChecklistStep[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = steps.length;
  if (total === 0) return { completed: 0, total: 0, percent: 100 };
  const completed = steps.filter((s) => s.completed).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function OnboardingChecklist({
  title,
  subtitle,
  steps,
}: {
  title: string;
  subtitle: string;
  steps: ChecklistStep[];
}) {
  const { completed, total, percent } = calculateChecklistProgress(steps);
  const [collapsed, setCollapsed] = useState(percent === 100);

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.04] via-card to-card shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{title}</CardTitle>
                <Badge variant={percent === 100 ? "default" : "secondary"} className="text-[11px]">
                  {completed}/{total} completados ({percent}%)
                </Badge>
              </div>
              <CardDescription className="text-xs mt-0.5">{subtitle}</CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => triggerGuidedTour()}
            >
              <Compass className="h-3.5 w-3.5 text-primary" />
              Visita guiada
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Mostrar lista de primeros pasos" : "Ocultar lista de primeros pasos"}
            >
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </CardHeader>

      {!collapsed && (
        <CardContent className="pt-1">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3 transition-colors ${
                  step.completed
                    ? "bg-muted/40 border-border/60"
                    : "bg-card hover:border-primary/40"
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {step.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground/60 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium leading-tight ${
                        step.completed ? "line-through text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                      {step.description}
                    </p>
                  </div>
                </div>
                <Button asChild variant={step.completed ? "ghost" : "secondary"} size="sm" className="h-7 px-2.5 text-xs shrink-0">
                  <Link href={step.href}>
                    {step.ctaLabel}
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
