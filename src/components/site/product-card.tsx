import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatSoles, JAR_GRAMS, PRICE_SOLES, type Product } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { FLAVOR_BAND, FLAVOR_BORDER } from "./flavor";
import { JarPhoto } from "./jar-photo";
import { QuantityStepper } from "./quantity-stepper";

/** Tarjeta de producto con esquinas redondeadas y franja de color, inspirada en la etiqueta. */
export function ProductCard({
  product,
  featured = false,
  headingLevel = "h3",
}: {
  product: Product;
  featured?: boolean;
  headingLevel?: "h3" | "h4";
}) {
  const { add, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const Heading = headingLevel;

  function handleAdd() {
    add(product.id, quantity);
    toast.success(
      `${quantity} x ${product.name} ${quantity === 1 ? "agregado" : "agregados"} al carrito`,
      { action: { label: "Ver carrito", onClick: openCart } },
    );
    setQuantity(1);
  }

  return (
    <article
      data-testid={`producto-${product.id}`}
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[2rem] border-2 bg-card text-card-foreground",
        FLAVOR_BORDER[product.id],
        featured && "md:flex-row",
      )}
    >
      <div className={cn("p-4", featured ? "md:w-1/2 md:p-6" : "")}>
        <JarPhoto
          product={product}
          className={featured ? "aspect-square md:aspect-auto md:h-full" : "aspect-square md:aspect-[4/3]"}
        />
      </div>
      <div className={cn("flex flex-1 flex-col", featured && "md:justify-center")}>
        <div className={cn("px-5 py-3", FLAVOR_BAND[product.id])}>
          {product.badge ? (
            <p className="text-xs font-medium uppercase tracking-widest">{product.badge}</p>
          ) : null}
          <Heading
            className={cn(
              "font-slab font-extrabold leading-tight tracking-normal",
              featured ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl",
            )}
          >
            {product.name}
          </Heading>
        </div>
        <div className="flex flex-1 flex-col gap-4 p-5">
          <p className={cn(featured ? "text-lg" : "text-base")}>{product.tagline}</p>
          <p className="text-sm text-muted-foreground">Frasco de vidrio de {JAR_GRAMS} g</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
            <p className="text-3xl font-extrabold tabular-nums">{formatSoles(PRICE_SOLES)}</p>
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              label={`Cantidad de ${product.name}`}
            />
          </div>
          <Button
            type="button"
            onClick={handleAdd}
            aria-label={`Agregar ${product.name} al carrito`}
            className="h-12 w-full rounded-full text-base"
          >
            Agregar
          </Button>
        </div>
      </div>
    </article>
  );
}
