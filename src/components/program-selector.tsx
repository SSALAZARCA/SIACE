"use client";

import { Check, ChevronsUpDown, BookOpen } from "lucide-react";
import { useState, useEffect } from "react";

import { getProgramsForActiveInstitution } from "@/app/actions/programs";
import { setActivePrograma, getActiveProgramaIdAction } from "@/app/actions/tenant";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function ProgramSelector({ activeProgramaId, fixedProgramaId }: { activeProgramaId: string | null, fixedProgramaId?: string | null }) {
  const [programs, setPrograms] = useState<{ id: string; nombre: string; nivel: string }[]>([]);
  const { isOpen } = useSidebar();
  const [currentId, setCurrentId] = useState(activeProgramaId);

  useEffect(() => {
    if (fixedProgramaId) {
        // If user is locked to a program, we just set that
        setCurrentId(fixedProgramaId);
        return;
    }

    const fetchProgramsAndState = async () => {
      const data = await getProgramsForActiveInstitution();
      setPrograms(data);
      if (!activeProgramaId) {
          const current = await getActiveProgramaIdAction();
          if (current) setCurrentId(current);
      }
    };
    fetchProgramsAndState();
  }, [fixedProgramaId, activeProgramaId]);

  const handleSelect = async (id: string) => {
    setCurrentId(id);
    await setActivePrograma(id);
    window.location.reload(); // Reload to refresh data context globally
  };

  if (fixedProgramaId) {
    // If the user's program is fixed, we just show it as text, not a dropdown
    return (
        <div className={cn("px-4 py-2 mt-2 mx-2 bg-slate-100 rounded-lg border flex items-center space-x-2 text-slate-700", !isOpen && "justify-center p-2 mx-1")}>
            <BookOpen className="h-4 w-4 shrink-0" />
            {isOpen && <span className="text-xs font-semibold truncate flex-1">Programa Fijo Asignado</span>}
        </div>
    );
  }

  const selectedProgram = programs.find(p => p.id === currentId);

  return (
    <div className={cn("px-2 py-2 mt-2", !isOpen && "flex justify-center")}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={cn("w-full justify-between bg-slate-50 border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-colors", !isOpen && "px-0 w-10 justify-center")}
          >
            {isOpen ? (
              <span className="truncate text-xs font-medium">
                {selectedProgram ? selectedProgram.nombre : "Seleccionar Programa..."}
              </span>
            ) : (
              <BookOpen className="h-4 w-4" />
            )}
            {isOpen && <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[240px]" align={isOpen ? "center" : "start"} sideOffset={4}>
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Cambiar de Programa</div>
          {programs.length === 0 ? (
             <div className="px-2 py-2 text-sm text-slate-500">No hay programas en esta institución.</div>
          ) : (
            programs.map((program) => (
              <DropdownMenuItem
                key={program.id}
                onSelect={() => handleSelect(program.id)}
                className="flex items-center space-x-2 text-xs py-2 cursor-pointer"
              >
                <div className="flex-1 truncate">{program.nombre}</div>
                <div className="text-[10px] text-muted-foreground bg-slate-100 px-1.5 py-0.5 rounded">{program.nivel}</div>
                {currentId === program.id && <Check className="h-4 w-4 shrink-0" />}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
