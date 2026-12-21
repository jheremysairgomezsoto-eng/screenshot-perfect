import type { ProductId } from "@/lib/catalog";

/** Cada color de sabor se usa solo en su producto. */
export const FLAVOR_BAND: Record<ProductId, string> = {
  charapita: "bg-flavor-charapita text-carbon",
  tradicional: "bg-flavor-tradicional text-cream",
  maracuya: "bg-flavor-maracuya text-carbon",
};

export const FLAVOR_BORDER: Record<ProductId, string> = {
  charapita: "border-flavor-charapita",
  tradicional: "border-flavor-tradicional",
  maracuya: "border-flavor-maracuya",
};
