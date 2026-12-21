import type { ReactNode } from "react";

import { CartDrawer } from "./cart-drawer";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { WhatsAppFloatingButton } from "./whatsapp-button";

/** Marco de las páginas públicas: menú fijo, pie, carrito lateral y botón de WhatsApp. */
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <SiteHeader />
      <main id="contenido" className="pt-16">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppFloatingButton />
      <CartDrawer />
    </div>
  );
}
