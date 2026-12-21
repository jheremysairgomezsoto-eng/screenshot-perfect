import { Minus, Plus } from "lucide-react";

import { MAX_PER_PRODUCT } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  min?: number;
  className?: string;
}) {
  const button =
    "flex size-11 items-center justify-center rounded-full transition-colors hover:bg-accent disabled:opacity-40 disabled:hover:bg-transparent";
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center rounded-full border border-input bg-background text-foreground",
        className,
      )}
    >
      <button
        type="button"
        className={button}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Quitar uno: ${label}`}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="w-8 text-center text-base font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        className={button}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_PER_PRODUCT}
        aria-label={`Agregar uno: ${label}`}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
