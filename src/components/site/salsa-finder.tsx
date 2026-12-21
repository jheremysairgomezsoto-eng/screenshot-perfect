import { useState } from "react";

import { getProduct, type ProductId } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { ProductCard } from "./product-card";

const OPTIONS: readonly { id: ProductId; label: string }[] = [
  { id: "charapita", label: "Me gusta el picante" },
  { id: "tradicional", label: "Prefiero algo clásico" },
  { id: "maracuya", label: "Me gustan los cítricos" },
];

export function SalsaFinder() {
  const [choice, setChoice] = useState<ProductId | null>(null);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
      <div>
        <h2 id="encuentra-titulo" className="text-4xl sm:text-5xl">
          Encuentra tu salsa
        </h2>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">
          Cuéntanos qué te provoca y te decimos con cuál empezar.
        </p>
        <div role="radiogroup" aria-labelledby="encuentra-titulo" className="mt-8 grid gap-3">
          {OPTIONS.map((option) => {
            const selected = choice === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setChoice(option.id)}
                className={cn(
                  "flex min-h-14 items-center justify-between gap-3 rounded-full border-2 px-6 py-3 text-left text-lg font-medium transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:bg-accent",
                )}
              >
                {option.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-4 shrink-0 rounded-full border-2",
                    selected ? "border-carbon bg-carbon" : "border-current",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="min-h-64">
        {choice ? (
          <div key={choice} className="animate-rise space-y-3">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
              Te recomendamos
            </p>
            <ProductCard product={getProduct(choice)} featured />
          </div>
        ) : (
          <div className="flex h-full min-h-64 items-center justify-center rounded-[2rem] border-2 border-dashed border-border p-8 text-center text-lg text-muted-foreground">
            Elige una opción y aquí aparece tu salsa.
          </div>
        )}
      </div>
    </div>
  );
}
