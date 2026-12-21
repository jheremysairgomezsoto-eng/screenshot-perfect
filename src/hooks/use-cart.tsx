import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { analytics } from "@/lib/analytics";
import {
  cartLines,
  cartTotals,
  clampQuantity,
  getProduct,
  PRICE_SOLES,
  PRODUCT_IDS,
  type CartItems,
  type CartLine,
  type CartTotals,
  type ProductId,
} from "@/lib/catalog";

const STORAGE_KEY = "uchu-bata-carrito-v1";

interface CartContextValue {
  items: CartItems;
  lines: CartLine[];
  totals: CartTotals;
  /** true cuando ya se leyó el carrito guardado en este dispositivo. */
  ready: boolean;
  isOpen: boolean;
  openCart: () => void;
  setOpen: (open: boolean) => void;
  add: (id: ProductId, quantity: number) => void;
  setQuantity: (id: ProductId, quantity: number) => void;
  remove: (id: ProductId) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItems {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object") return {};
    const stored = parsed as Record<string, unknown>;
    const items: CartItems = {};
    for (const id of PRODUCT_IDS) {
      const value = stored[id];
      const quantity = typeof value === "number" ? clampQuantity(value) : 0;
      if (quantity > 0) items[id] = quantity;
    }
    return items;
  } catch {
    return {};
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItems>({});
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Sin almacenamiento disponible el carrito sigue funcionando en esta visita.
    }
  }, [items, ready]);

  const setQuantity = useCallback((id: ProductId, quantity: number) => {
    setItems((current) => {
      const next: CartItems = { ...current };
      const clamped = clampQuantity(quantity);
      if (clamped > 0) next[id] = clamped;
      else delete next[id];
      return next;
    });
  }, []);

  const add = useCallback((id: ProductId, quantity: number) => {
    const amount = clampQuantity(quantity);
    if (amount === 0) return;
    setItems((current) => ({ ...current, [id]: clampQuantity((current[id] ?? 0) + amount) }));
    analytics.addToCart(id, getProduct(id).name, amount, PRICE_SOLES);
  }, []);

  const remove = useCallback((id: ProductId) => setQuantity(id, 0), [setQuantity]);
  const clear = useCallback(() => setItems({}), []);
  const openCart = useCallback(() => setOpen(true), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      lines: cartLines(items),
      totals: cartTotals(items),
      ready,
      isOpen,
      openCart,
      setOpen,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [items, ready, isOpen, openCart, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}
