import { JAR_GRAMS, type Product } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { PhotoSlot } from "./photo-slot";

/** Foto del frasco. Mientras no haya foto real muestra un espacio identificado, nunca un frasco inventado. */
export function JarPhoto({
  product,
  className,
  priority = false,
}: {
  product: Product;
  className?: string;
  priority?: boolean;
}) {
  if (product.photoUrl) {
    return (
      <img
        src={product.photoUrl}
        alt={`Frasco de salsa BBQ ${product.name} UCHU BATA de ${JAR_GRAMS} g`}
        width={600}
        height={800}
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        className={cn("aspect-[3/4] w-full rounded-[1.75rem] object-contain", className)}
      />
    );
  }
  return (
    <PhotoSlot
      label={`Frasco ${product.name} ${JAR_GRAMS} g`}
      className={cn("aspect-[3/4] w-full", className)}
    />
  );
}
