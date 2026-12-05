"use client";

import { BookOpen, Check, ChevronsUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { getProgramsForActiveInstitution } from "@/app/actions/programs";
import { getActiveProgramaIdAction, setActivePrograma } from "@/app/actions/tenant";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function ProgramSelector({
  activeProgramaId,
  activeProgramaNombre,
  fixedProgramaId,
}: {
  activeProgramaId: string | null;
  activeProgramaNombre?: string | null;
  fixedProgramaId?: string | null;
}) {
  const [programs, setPrograms] = useState<{ id: string; nombre: string; nivel: string }[]>([]);
  const { isOpen } = useSidebar();
  const router = useRouter();
  const [currentId, setCurrentId] = useState(activeProgramaId);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (fixedProgramaId) {
      setCurrentId(fixedProgramaId);
      return;
    }

    let cancelled = false;
    const fetchProgramsAndState = async () => {
      try {
        const data = await getProgramsForActiveInstitution();
        if (cancelled) return;
        setPrograms(data);
        if (!activeProgramaId) {
          const current = await getActiveProgramaIdAction();
          if (!cancelled && current) setCurrentId(current);
        } else {
          setCurrentId(activeProgramaId);
        }
      } catch {
        // ignore transient fetch errors
      }
    };
    fetchProgramsAndState();
    return () => {
      cancelled = true;
    };
  }, [fixedProgramaId, activeProgramaId]);

  const handleSelect = async (id: string) => {
    setSwitching(true);
    setCurrentId(id);
    try {
      await setActivePrograma(id);
      router.refresh();
    } finally {
      setSwitching(false);
    }
  };

  if (fixedProgramaId) {
    return (
      <div
        data-tour="program-selector"
        className={cn(
          "mt-2 flex items-center gap-2 rounded-lg border bg-muted/60 px-3 py-2 text-foreground",
          !isOpen && "justify-center px-2"
        )}
        title={activeProgramaNombre || "Programa asignado"}
      >
        <BookOpen className="h-4 w-4 shrink-0 text-primary" />
        {isOpen && (
          <span className="flex-1 truncate text-xs font-semibold">
            {activeProgramaNombre || "Programa Asignado"}
          </span>
        )}
      </div>
    );
  }

  const selectedProgram = programs.find((p) => p.id === currentId);
  const displayLabel = selectedProgram?.nombre || activeProgramaNombre || "Seleccionar Programa...";

  return (
    <div data-tour="program-selector" className={cn("mt-2", !isOpen && "flex justify-center")}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            disabled={switching}
            aria-label="Seleccionar programa académico activo"
            className={cn(
              "w-full justify-between bg-muted/40 border-border hover:bg-muted text-foreground transition-colors h-9",
              !isOpen && "px-0 w-9 justify-center"
            )}
          >
            {isOpen ? (
              <span className="flex items-center gap-2 truncate text-xs font-medium">
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="truncate">{displayLabel}</span>
              </span>
            ) : (
              <BookOpen className="h-4 w-4 text-primary" />
            )}
            {isOpen && <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-60" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[248px]" align={isOpen ? "center" : "start"} sideOffset={4}>
          <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Cambiar de Programa
          </div>
          {programs.length === 0 ? (
            <div className="px-2 py-3 text-xs text-muted-foreground">
              No hay programas creados en esta institución todavía.
            </div>
          ) : (
            programs.map((program) => (
              <DropdownMenuItem
                key={program.id}
                onSelect={() => handleSelect(program.id)}
                className="flex items-center gap-2 text-xs py-2 cursor-pointer"
              >
                <div className="flex-1 truncate font-medium">{program.nombre}</div>
                <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                  {program.nivel}
                </span>
                {currentId === program.id && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
