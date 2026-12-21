import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Loader2, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/hooks/use-cart";
import { analytics } from "@/lib/analytics";
import {
  buildWhatsAppOrderMessage,
  formatSoles,
  FREE_DELIVERY_MIN_JARS,
  JAR_GRAMS,
  PRICE_SOLES,
} from "@/lib/catalog";
import { createOrder } from "@/lib/leads.functions";
import { fieldErrors, orderSchema } from "@/lib/leads.schemas";
import { whatsappUrl } from "@/lib/site";

import { errorProps, FormField } from "./form-field";
import { PrivacyCheck } from "./privacy-check";
import { QuantityStepper } from "./quantity-stepper";

type Step = "cart" | "checkout" | "done";

export function CartDrawer() {
  const { isOpen, setOpen, items, lines, totals, setQuantity, remove, clear } = useCart();
  const [step, setStep] = useState<Step>("cart");
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [whatsappLink, setWhatsappLink] = useState("");

  const saveOrder = useServerFn(createOrder);
  const mutation = useMutation({ mutationFn: saveOrder });

  function clearError(key: string) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const { [key]: _removed, ...rest } = current;
      return rest;
    });
  }

  function handleOpenChange(open: boolean) {
    setOpen(open);
    if (!open && step === "done") setStep("cart");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    const parsed = orderSchema.safeParse({
      items,
      name,
      district,
      address,
      privacyAccepted: privacy,
      trap,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    const url = whatsappUrl(buildWhatsAppOrderMessage({ items, name, district, address }));
    // La pestaña se abre en el mismo clic para que el navegador no la bloquee.
    const tab = window.open("", "_blank");
    try {
      await mutation.mutateAsync({ data: parsed.data });
    } catch {
      // Si no se pudo registrar, el pedido igual sigue por WhatsApp: no se pierde la venta.
    }
    analytics.sendToWhatsApp(totals.total, totals.jars);
    if (tab) tab.location.href = url;
    setWhatsappLink(url);
    setStep("done");
    clear();
  }

  const inputClass = "h-12 border-input text-base md:text-base";

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto border-border p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="text-2xl font-extrabold">
            {step === "cart" ? "Tu pedido" : step === "checkout" ? "Datos de entrega" : "Pedido listo"}
          </SheetTitle>
          <SheetDescription className="text-muted-foreground">
            {step === "cart"
              ? "Revisa tus salsas y envía el pedido por WhatsApp."
              : step === "checkout"
                ? "Con estos datos armamos tu mensaje de WhatsApp."
                : "Termina de coordinar tu pedido en WhatsApp."}
          </SheetDescription>
        </SheetHeader>

        {step === "done" ? (
          <div className="flex flex-1 flex-col gap-4 px-5 py-8" role="status">
            <p className="text-lg">
              Abrimos WhatsApp con el detalle de tu pedido. Solo falta que envíes el mensaje para
              coordinar la entrega y el pago.
            </p>
            <Button asChild className="h-12 rounded-full text-base">
              <a href={whatsappLink} target="_blank" rel="noreferrer">
                Abrir WhatsApp otra vez
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-12 rounded-full text-base"
              onClick={() => handleOpenChange(false)}
            >
              Seguir viendo salsas
            </Button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-12 text-center">
            <ShoppingBag aria-hidden="true" className="size-10 text-muted-foreground" />
            <p className="text-lg font-medium">Tu carrito está vacío</p>
            <p className="text-muted-foreground">
              Agrega tus salsas favoritas. Desde {FREE_DELIVERY_MIN_JARS} frascos el delivery en
              Huánuco es gratis.
            </p>
            <Button
              type="button"
              className="h-12 rounded-full px-6 text-base"
              onClick={() => {
                setOpen(false);
                document.getElementById("salsas")?.scrollIntoView();
              }}
            >
              Ver salsas
            </Button>
          </div>
        ) : step === "cart" ? (
          <>
            <ul className="flex-1 divide-y divide-border px-5">
              {lines.map((line) => (
                <li key={line.product.id} className="space-y-3 py-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <p className="font-slab text-lg font-extrabold">{line.product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Frasco de {JAR_GRAMS} g · {formatSoles(PRICE_SOLES)} c/u
                      </p>
                    </div>
                    <p className="text-lg font-medium tabular-nums">{formatSoles(line.subtotal)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <QuantityStepper
                      value={line.quantity}
                      onChange={(value) => setQuantity(line.product.id, value)}
                      label={`Cantidad de ${line.product.name}`}
                    />
                    <button
                      type="button"
                      onClick={() => remove(line.product.id)}
                      className="flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium hover:bg-accent"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      Quitar<span className="sr-only"> {line.product.name}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-border bg-card px-5 py-5">
              <p className="text-sm" data-testid="delivery-note">
                {totals.freeDelivery
                  ? "Tienes delivery gratis en Huánuco."
                  : "Agrega 1 frasco más y el delivery en Huánuco es gratis. Puedes combinar sabores."}
              </p>
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-medium">Total</span>
                <span data-testid="cart-total" className="text-3xl font-extrabold tabular-nums">
                  {formatSoles(totals.total)}
                </span>
              </div>
              <Button
                type="button"
                className="h-12 w-full rounded-full text-base"
                onClick={() => setStep("checkout")}
              >
                Finalizar pedido
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Sin pago en línea: coordinas el pago por WhatsApp.
              </p>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
            <div className="flex-1 space-y-4 px-5 py-5">
              <button
                type="button"
                onClick={() => setStep("cart")}
                className="flex h-11 items-center gap-2 rounded-full pr-3 text-sm font-medium hover:underline"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Volver al carrito
              </button>
              <FormField id="pedido-nombre" label="Nombre" error={errors["name"]}>
                <Input
                  id="pedido-nombre"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearError("name");
                  }}
                  className={inputClass}
                  {...errorProps("pedido-nombre", errors["name"])}
                />
              </FormField>
              <FormField id="pedido-distrito" label="Distrito" error={errors["district"]}>
                <Input
                  id="pedido-distrito"
                  autoComplete="address-level2"
                  value={district}
                  onChange={(event) => {
                    setDistrict(event.target.value);
                    clearError("district");
                  }}
                  className={inputClass}
                  {...errorProps("pedido-distrito", errors["district"])}
                />
              </FormField>
              <FormField id="pedido-direccion" label="Dirección" error={errors["address"]}>
                <Input
                  id="pedido-direccion"
                  autoComplete="street-address"
                  value={address}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    clearError("address");
                  }}
                  className={inputClass}
                  {...errorProps("pedido-direccion", errors["address"])}
                />
              </FormField>
              <div className="hidden" aria-hidden="true">
                <label htmlFor="pedido-web">No llenar</label>
                <input
                  id="pedido-web"
                  tabIndex={-1}
                  autoComplete="off"
                  value={trap}
                  onChange={(event) => setTrap(event.target.value)}
                />
              </div>
              <PrivacyCheck
                id="pedido-privacidad"
                checked={privacy}
                onChange={(checked) => {
                  setPrivacy(checked);
                  clearError("privacyAccepted");
                }}
                error={errors["privacyAccepted"]}
              />
            </div>
            <div className="space-y-3 border-t border-border bg-card px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="font-medium">
                  Total ({totals.jars} {totals.jars === 1 ? "frasco" : "frascos"})
                </span>
                <span className="text-2xl font-extrabold tabular-nums">
                  {formatSoles(totals.total)}
                </span>
              </div>
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="h-12 w-full rounded-full text-base"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 aria-hidden="true" className="animate-spin" />
                    Preparando tu pedido…
                  </>
                ) : (
                  "Enviar pedido por WhatsApp"
                )}
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
