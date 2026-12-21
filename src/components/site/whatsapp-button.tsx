import { MessageCircle } from "lucide-react";

import { useCart } from "@/hooks/use-cart";
import { whatsappUrl } from "@/lib/site";

export const WHATSAPP_GREETING = "Hola UCHU BATA, quiero hacer una consulta sobre sus salsas.";

/** Botón flotante. Va abajo a la derecha, por debajo del carrito, y se oculta mientras el carrito está abierto. */
export function WhatsAppFloatingButton() {
  const { isOpen } = useCart();
  if (isOpen) return null;
  return (
    <a
      href={whatsappUrl(WHATSAPP_GREETING)}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir por WhatsApp a UCHU BATA"
      className="fixed bottom-4 right-4 z-30 flex size-14 items-center justify-center rounded-full bg-whatsapp text-carbon shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle aria-hidden="true" className="size-7" />
    </a>
  );
}
