/** Catálogo y reglas del carrito. Sin dependencias de navegador: lo usan la web y el servidor. */

export const PRICE_SOLES = 15;
export const JAR_GRAMS = 370;
export const FREE_DELIVERY_MIN_JARS = 2;
export const WHOLESALE_MIN_JARS = 12;
export const MAX_PER_PRODUCT = 99;

export type ProductId = "charapita" | "tradicional" | "maracuya";

export interface Product {
  id: ProductId;
  name: string;
  tagline: string;
  badge?: string;
  /** URL de la foto real del frasco. Sin foto se muestra un espacio identificado. */
  photoUrl?: string;
}

export const PRODUCTS: readonly Product[] = [
  {
    id: "charapita",
    name: "Ají Charapita",
    tagline: "Para quienes disfrutan el picante.",
    badge: "La más pedida",
  },
  {
    id: "tradicional",
    name: "Tradicional",
    tagline: "El sabor clásico de la parrilla, sin picor exagerado.",
  },
  {
    id: "maracuya",
    name: "Maracuyá",
    tagline: "Un toque cítrico y frutal.",
  },
];

export const PRODUCT_IDS: readonly ProductId[] = PRODUCTS.map((p) => p.id);

export function getProduct(id: ProductId): Product {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) throw new Error(`Producto desconocido: ${id}`);
  return product;
}

export type CartItems = { [K in ProductId]?: number | undefined };

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 0;
  return Math.min(MAX_PER_PRODUCT, Math.max(0, Math.floor(quantity)));
}

export interface CartLine {
  product: Product;
  quantity: number;
  subtotal: number;
}

export function cartLines(items: CartItems): CartLine[] {
  const lines: CartLine[] = [];
  for (const product of PRODUCTS) {
    const quantity = clampQuantity(items[product.id] ?? 0);
    if (quantity > 0) {
      lines.push({ product, quantity, subtotal: quantity * PRICE_SOLES });
    }
  }
  return lines;
}

export interface CartTotals {
  jars: number;
  total: number;
  /** Delivery gratis en Huánuco desde 2 frascos, combinando sabores. */
  freeDelivery: boolean;
}

export function cartTotals(items: CartItems): CartTotals {
  const lines = cartLines(items);
  const jars = lines.reduce((sum, line) => sum + line.quantity, 0);
  return {
    jars,
    total: jars * PRICE_SOLES,
    freeDelivery: jars >= FREE_DELIVERY_MIN_JARS,
  };
}

export function formatSoles(amount: number): string {
  return `S/ ${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

export interface OrderDetails {
  items: CartItems;
  name: string;
  district: string;
  address: string;
}

export function buildWhatsAppOrderMessage({ items, name, district, address }: OrderDetails): string {
  const lines = cartLines(items);
  const totals = cartTotals(items);
  const products = lines.map(
    (line) =>
      `- ${line.quantity} x Salsa BBQ ${line.product.name} ${JAR_GRAMS} g: ${formatSoles(line.subtotal)}`,
  );
  const delivery = totals.freeDelivery
    ? "Delivery: gratis si la entrega es en Huánuco (desde 2 frascos)."
    : "Delivery: por coordinar.";
  return [
    "Hola UCHU BATA, quiero hacer este pedido:",
    "",
    ...products,
    "",
    `Total: ${formatSoles(totals.total)} (${totals.jars} ${totals.jars === 1 ? "frasco" : "frascos"})`,
    "",
    "Entrega:",
    `Nombre: ${name.trim()}`,
    `Distrito: ${district.trim()}`,
    `Dirección: ${address.trim()}`,
    delivery,
  ].join("\n");
}
