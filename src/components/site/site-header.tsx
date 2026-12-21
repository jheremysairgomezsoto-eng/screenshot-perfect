import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";

import { useCart } from "@/hooks/use-cart";

const NAV = [
  { hash: "salsas", label: "Salsas" },
  { hash: "como-usarlas", label: "Cómo usarlas" },
  { hash: "negocios", label: "Para negocios" },
  { hash: "nosotros", label: "Nosotros" },
  { hash: "contacto", label: "Contacto" },
] as const;

export function SiteHeader() {
  const { totals, ready, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const count = ready ? totals.jars : 0;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background text-foreground">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6 lg:flex lg:justify-between">
        {/* Espacio del logo: se reemplaza por el archivo original en cuanto se suba. */}
        <Link
          to="/"
          className="min-w-0 truncate text-xl font-extrabold tracking-tight"
          aria-label="UCHU BATA, ir al inicio"
        >
          UCHU BATA
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.hash}>
                <Link
                  to="/"
                  hash={item.hash}
                  className="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={openCart}
            aria-label={`Abrir carrito: ${count} ${count === 1 ? "frasco" : "frascos"}`}
            className="relative flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ShoppingBag aria-hidden="true" className="size-5" />
            <span className="hidden sm:inline">Carrito</span>
            <span
              data-testid="cart-count"
              aria-hidden="true"
              className="flex min-w-6 items-center justify-center rounded-full bg-carbon px-1.5 text-xs font-medium tabular-nums text-cream"
            >
              {count}
            </span>
          </button>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-accent lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-6" />
            ) : (
              <Menu aria-hidden="true" className="size-6" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="menu-movil"
          aria-label="Principal"
          className="border-t border-border bg-background lg:hidden"
        >
          <ul className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
            {NAV.map((item) => (
              <li key={item.hash}>
                <Link
                  to="/"
                  hash={item.hash}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-3 text-lg font-medium hover:bg-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
