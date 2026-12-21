import { ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Espacio identificado para una foto real que aún no se ha subido. */
export function PhotoSlot({ label, className }: { label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`Espacio reservado: ${label}`}
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-[1.75rem] border-2 border-dashed border-current/40 bg-current/5 p-3 text-center",
        className,
      )}
    >
      <ImageIcon aria-hidden="true" className="size-6 opacity-70" />
      <span className="text-[0.7rem] font-medium uppercase tracking-wider opacity-80">
        Foto por reemplazar
      </span>
      <span className="text-xs leading-snug sm:text-sm">{label}</span>
    </div>
  );
}
