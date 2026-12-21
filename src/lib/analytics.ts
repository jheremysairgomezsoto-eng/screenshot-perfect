/**
 * Eventos de Google Analytics 4. Quedan listos: cuando se cargue la etiqueta de GA4
 * (gtag) en el sitio, estos eventos empiezan a llegar sin más cambios.
 */
type EventParams = Record<string, string | number | boolean | undefined | object>;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (command: "event", name: string, params?: EventParams) => void;
};

export function trackEvent(name: string, params: EventParams = {}): void {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  if (typeof w.gtag === "function") {
    w.gtag("event", name, params);
    return;
  }
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event: name, ...params });
}

export const analytics = {
  addToCart(productId: string, productName: string, quantity: number, price: number) {
    trackEvent("add_to_cart", {
      currency: "PEN",
      value: price * quantity,
      items: [{ item_id: productId, item_name: productName, price, quantity }],
    });
  },
  sendToWhatsApp(value: number, jars: number) {
    trackEvent("enviar_a_whatsapp", { currency: "PEN", value, frascos: jars });
  },
  requestQuote(businessType: string) {
    trackEvent("pedir_cotizacion", { tipo_negocio: businessType });
  },
};
