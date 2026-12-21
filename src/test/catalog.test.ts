import { describe, expect, it } from "vitest";

import { buildWhatsAppOrderMessage, cartTotals } from "@/lib/catalog";
import { orderSchema } from "@/lib/leads.schemas";

describe("Reglas del carrito", () => {
  it("cobra S/ 15 por frasco", () => {
    expect(cartTotals({ charapita: 1 }).total).toBe(15);
    expect(cartTotals({ charapita: 2, maracuya: 1 }).total).toBe(45);
  });

  it("da delivery gratis desde 2 frascos, combinando sabores", () => {
    expect(cartTotals({ tradicional: 1 }).freeDelivery).toBe(false);
    expect(cartTotals({ tradicional: 1, maracuya: 1 }).freeDelivery).toBe(true);
    expect(cartTotals({ charapita: 2 }).freeDelivery).toBe(true);
  });

  it("detalla productos, cantidades, total y entrega en el mensaje de WhatsApp", () => {
    const message = buildWhatsAppOrderMessage({
      items: { charapita: 2, maracuya: 1 },
      name: "Ana",
      district: "Amarilis",
      address: "Jr. Los Girasoles 123",
    });
    expect(message).toContain("2 x Salsa BBQ Ají Charapita 370 g: S/ 30");
    expect(message).toContain("1 x Salsa BBQ Maracuyá 370 g: S/ 15");
    expect(message).toContain("Total: S/ 45 (3 frascos)");
    expect(message).toContain("Nombre: Ana");
    expect(message).toContain("Distrito: Amarilis");
    expect(message).toContain("Dirección: Jr. Los Girasoles 123");
  });

  it("no acepta un pedido sin aceptar la política de privacidad", () => {
    const base = { items: { charapita: 1 }, name: "Ana", district: "Huánuco", address: "Jr. Lima 100" };
    expect(orderSchema.safeParse({ ...base, privacyAccepted: false }).success).toBe(false);
    expect(orderSchema.safeParse({ ...base, privacyAccepted: true }).success).toBe(true);
  });
});
