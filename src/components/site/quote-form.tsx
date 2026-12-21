import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { analytics } from "@/lib/analytics";
import { createQuoteRequest } from "@/lib/leads.functions";
import { BUSINESS_TYPES, fieldErrors, PRESENTATIONS, quoteSchema } from "@/lib/leads.schemas";

import { errorProps, FormField } from "./form-field";
import { PrivacyCheck } from "./privacy-check";

const EMPTY = {
  contactName: "",
  businessName: "",
  businessType: "",
  city: "",
  whatsapp: "",
  presentation: "",
  approxQuantity: "",
  message: "",
  trap: "",
};

export function QuoteForm() {
  const [values, setValues] = useState(EMPTY);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const send = useServerFn(createQuoteRequest);
  const mutation = useMutation({ mutationFn: send });

  function set(key: keyof typeof EMPTY, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    clearError(key);
  }

  function clearError(key: string) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const { [key]: _removed, ...rest } = current;
      return rest;
    });
  }

  function handlePrivacy(checked: boolean) {
    setPrivacy(checked);
    clearError("privacyAccepted");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    setFailed(false);
    const parsed = quoteSchema.safeParse({ ...values, privacyAccepted: privacy });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    try {
      const result = await mutation.mutateAsync({ data: parsed.data });
      if (!result.ok) {
        setFailed(true);
        return;
      }
      analytics.requestQuote(parsed.data.businessType);
      setSent(true);
      setValues(EMPTY);
      setPrivacy(false);
    } catch {
      setFailed(true);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 rounded-[2rem] border-2 border-border bg-card p-6 sm:p-8"
      >
        <CheckCircle2 aria-hidden="true" className="size-10" />
        <h3 className="text-2xl">Recibimos tu solicitud</h3>
        <p className="text-lg">Te escribiremos por WhatsApp con tu cotización.</p>
        <Button
          type="button"
          variant="outline"
          className="h-12 rounded-full px-6 text-base"
          onClick={() => setSent(false)}
        >
          Enviar otra solicitud
        </Button>
      </div>
    );
  }

  const inputClass = "h-12 border-input bg-card text-base md:text-base";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Pedir cotización por mayor"
      className="grid gap-4 rounded-[2rem] border-2 border-border bg-card p-5 sm:grid-cols-2 sm:p-8"
    >
      <FormField id="cot-nombre" label="Nombre" error={errors["contactName"]}>
        <Input
          id="cot-nombre"
          autoComplete="name"
          value={values.contactName}
          onChange={(event) => set("contactName", event.target.value)}
          className={inputClass}
          {...errorProps("cot-nombre", errors["contactName"])}
        />
      </FormField>
      <FormField id="cot-negocio" label="Negocio" error={errors["businessName"]}>
        <Input
          id="cot-negocio"
          autoComplete="organization"
          value={values.businessName}
          onChange={(event) => set("businessName", event.target.value)}
          className={inputClass}
          {...errorProps("cot-negocio", errors["businessName"])}
        />
      </FormField>
      <FormField id="cot-tipo" label="Tipo de negocio" error={errors["businessType"]}>
        <Select value={values.businessType} onValueChange={(value) => set("businessType", value)}>
          <SelectTrigger
            id="cot-tipo"
            className={inputClass}
            {...errorProps("cot-tipo", errors["businessType"])}
          >
            <SelectValue placeholder="Elige una opción" />
          </SelectTrigger>
          <SelectContent>
            {BUSINESS_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField id="cot-ciudad" label="Ciudad" error={errors["city"]}>
        <Input
          id="cot-ciudad"
          autoComplete="address-level2"
          value={values.city}
          onChange={(event) => set("city", event.target.value)}
          className={inputClass}
          {...errorProps("cot-ciudad", errors["city"])}
        />
      </FormField>
      <FormField id="cot-whatsapp" label="WhatsApp" error={errors["whatsapp"]}>
        <Input
          id="cot-whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={values.whatsapp}
          onChange={(event) => set("whatsapp", event.target.value)}
          className={inputClass}
          {...errorProps("cot-whatsapp", errors["whatsapp"])}
        />
      </FormField>
      <FormField id="cot-presentacion" label="Presentación" error={errors["presentation"]}>
        <Select value={values.presentation} onValueChange={(value) => set("presentation", value)}>
          <SelectTrigger
            id="cot-presentacion"
            className={inputClass}
            {...errorProps("cot-presentacion", errors["presentation"])}
          >
            <SelectValue placeholder="Elige una opción" />
          </SelectTrigger>
          <SelectContent>
            {PRESENTATIONS.map((presentation) => (
              <SelectItem key={presentation} value={presentation}>
                {presentation}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        id="cot-cantidad"
        label="Cantidad aproximada"
        error={errors["approxQuantity"]}
        className="sm:col-span-2"
      >
        <Input
          id="cot-cantidad"
          placeholder="Ej.: 24 frascos al mes"
          value={values.approxQuantity}
          onChange={(event) => set("approxQuantity", event.target.value)}
          className={inputClass}
          {...errorProps("cot-cantidad", errors["approxQuantity"])}
        />
      </FormField>
      <FormField
        id="cot-mensaje"
        label="Mensaje"
        optional
        error={errors["message"]}
        className="sm:col-span-2"
      >
        <Textarea
          id="cot-mensaje"
          rows={4}
          value={values.message}
          onChange={(event) => set("message", event.target.value)}
          className="border-input bg-card text-base md:text-base"
          {...errorProps("cot-mensaje", errors["message"])}
        />
      </FormField>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="cot-web">No llenar</label>
        <input
          id="cot-web"
          tabIndex={-1}
          autoComplete="off"
          value={values.trap}
          onChange={(event) => set("trap", event.target.value)}
        />
      </div>
      <div className="space-y-4 sm:col-span-2">
        <PrivacyCheck
          id="cot-privacidad"
          checked={privacy}
          onChange={handlePrivacy}
          error={errors["privacyAccepted"]}
        />
        {failed ? (
          <p role="alert" className="font-medium text-destructive">
            No pudimos enviar tu solicitud. Inténtalo otra vez o escríbenos por WhatsApp.
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={mutation.isPending}
          className="h-12 w-full rounded-full px-8 text-base sm:w-auto"
        >
          {mutation.isPending ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Enviando…
            </>
          ) : (
            "Pedir cotización"
          )}
        </Button>
      </div>
    </form>
  );
}
