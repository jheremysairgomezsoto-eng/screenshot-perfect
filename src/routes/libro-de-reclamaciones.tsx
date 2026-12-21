import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { errorProps, FormField } from "@/components/site/form-field";
import { LegalPage } from "@/components/site/legal-page";
import { PrivacyCheck } from "@/components/site/privacy-check";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { createComplaint } from "@/lib/leads.functions";
import { complaintSchema, fieldErrors } from "@/lib/leads.schemas";
import { SITE } from "@/lib/site";

const TITLE = "Libro de Reclamaciones | UCHU BATA";
const DESCRIPTION =
  "Registra un reclamo o una queja sobre las salsas UCHU BATA en nuestro Libro de Reclamaciones virtual.";

export const Route = createFileRoute("/libro-de-reclamaciones")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ComplaintsPage,
});

const EMPTY = {
  fullName: "",
  documentNumber: "",
  address: "",
  phone: "",
  email: "",
  itemType: "producto",
  itemDescription: "",
  amount: "",
  complaintType: "reclamo",
  detail: "",
  customerRequest: "",
  trap: "",
};

function ComplaintsPage() {
  const [values, setValues] = useState(EMPTY);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const [record, setRecord] = useState<{ number: string; date: string } | null>(null);

  const send = useServerFn(createComplaint);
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
    const parsed = complaintSchema.safeParse({ ...values, privacyAccepted: privacy });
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
      setRecord({
        number: result.recordNumber,
        date: new Date(result.createdAt).toLocaleString("es-PE", {
          dateStyle: "long",
          timeStyle: "short",
        }),
      });
      setValues(EMPTY);
      setPrivacy(false);
      window.scrollTo({ top: 0 });
    } catch {
      setFailed(true);
    }
  }

  const inputClass = "h-12 border-input text-base md:text-base";
  const radioClass = "size-5 border-input";

  if (record) {
    return (
      <LegalPage title="Libro de Reclamaciones">
        <div role="status" className="space-y-4 rounded-[2rem] border-2 border-primary p-6 sm:p-8">
          <CheckCircle2 aria-hidden="true" className="size-10 text-gold" />
          <p className="text-2xl font-extrabold">Tu registro fue recibido</p>
          <p>
            Número de registro:{" "}
            <strong data-testid="numero-registro" className="text-gold">
              {record.number}
            </strong>
          </p>
          <p>Fecha: {record.date}</p>
          <p className="text-base text-muted-foreground">
            Guarda este número. Te responderemos al correo que indicaste.
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-full px-6 text-base"
            onClick={() => setRecord(null)}
          >
            Registrar otro
          </Button>
        </div>
      </LegalPage>
    );
  }

  return (
    <LegalPage title="Libro de Reclamaciones">
      <p>
        Conforme al Código de Protección y Defensa del Consumidor, esta web cuenta con un Libro de
        Reclamaciones virtual.
      </p>
      <p className="text-base text-muted-foreground">
        Proveedor: {SITE.name}. Razón social: {SITE.pending}. RUC {SITE.ruc}. Domicilio:{" "}
        {SITE.pending}.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-10 text-base">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-4 text-2xl font-extrabold">1. Tus datos</legend>
          <FormField
            id="lr-nombre"
            label="Nombre completo"
            error={errors["fullName"]}
            className="sm:col-span-2"
          >
            <Input
              id="lr-nombre"
              autoComplete="name"
              value={values.fullName}
              onChange={(event) => set("fullName", event.target.value)}
              className={inputClass}
              {...errorProps("lr-nombre", errors["fullName"])}
            />
          </FormField>
          <FormField id="lr-documento" label="DNI o CE" error={errors["documentNumber"]}>
            <Input
              id="lr-documento"
              value={values.documentNumber}
              onChange={(event) => set("documentNumber", event.target.value)}
              className={inputClass}
              {...errorProps("lr-documento", errors["documentNumber"])}
            />
          </FormField>
          <FormField id="lr-telefono" label="Teléfono" error={errors["phone"]}>
            <Input
              id="lr-telefono"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(event) => set("phone", event.target.value)}
              className={inputClass}
              {...errorProps("lr-telefono", errors["phone"])}
            />
          </FormField>
          <FormField id="lr-correo" label="Correo" error={errors["email"]}>
            <Input
              id="lr-correo"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => set("email", event.target.value)}
              className={inputClass}
              {...errorProps("lr-correo", errors["email"])}
            />
          </FormField>
          <FormField id="lr-domicilio" label="Domicilio" error={errors["address"]}>
            <Input
              id="lr-domicilio"
              autoComplete="street-address"
              value={values.address}
              onChange={(event) => set("address", event.target.value)}
              className={inputClass}
              {...errorProps("lr-domicilio", errors["address"])}
            />
          </FormField>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-4 text-2xl font-extrabold">2. Bien contratado</legend>
          <div className="space-y-2 sm:col-span-2">
            <p id="lr-tipo-bien" className="text-sm font-medium">
              Tipo
            </p>
            <RadioGroup
              aria-labelledby="lr-tipo-bien"
              value={values.itemType}
              onValueChange={(value) => set("itemType", value)}
              className="flex flex-wrap gap-6"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem id="lr-producto" value="producto" className={radioClass} />
                <label htmlFor="lr-producto">Producto</label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem id="lr-servicio" value="servicio" className={radioClass} />
                <label htmlFor="lr-servicio">Servicio</label>
              </div>
            </RadioGroup>
          </div>
          <FormField id="lr-descripcion" label="Descripción" error={errors["itemDescription"]}>
            <Input
              id="lr-descripcion"
              placeholder="Ej.: Salsa BBQ Tradicional 370 g"
              value={values.itemDescription}
              onChange={(event) => set("itemDescription", event.target.value)}
              className={inputClass}
              {...errorProps("lr-descripcion", errors["itemDescription"])}
            />
          </FormField>
          <FormField id="lr-monto" label="Monto reclamado (S/)" optional error={errors["amount"]}>
            <Input
              id="lr-monto"
              inputMode="decimal"
              value={values.amount}
              onChange={(event) => set("amount", event.target.value)}
              className={inputClass}
              {...errorProps("lr-monto", errors["amount"])}
            />
          </FormField>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-4 text-2xl font-extrabold">3. Detalle</legend>
          <div className="space-y-2">
            <p id="lr-tipo-reclamo" className="text-sm font-medium">
              Tipo de registro
            </p>
            <RadioGroup
              aria-labelledby="lr-tipo-reclamo"
              value={values.complaintType}
              onValueChange={(value) => set("complaintType", value)}
              className="grid gap-3"
            >
              <div className="flex items-start gap-2">
                <RadioGroupItem id="lr-reclamo" value="reclamo" className={`mt-0.5 ${radioClass}`} />
                <label htmlFor="lr-reclamo">
                  <strong>Reclamo:</strong> disconformidad relacionada con los productos o servicios.
                </label>
              </div>
              <div className="flex items-start gap-2">
                <RadioGroupItem id="lr-queja" value="queja" className={`mt-0.5 ${radioClass}`} />
                <label htmlFor="lr-queja">
                  <strong>Queja:</strong> disconformidad no relacionada con los productos o
                  servicios, o malestar por la atención recibida.
                </label>
              </div>
            </RadioGroup>
          </div>
          <FormField id="lr-detalle" label="¿Qué pasó?" error={errors["detail"]}>
            <Textarea
              id="lr-detalle"
              rows={5}
              value={values.detail}
              onChange={(event) => set("detail", event.target.value)}
              className="border-input text-base md:text-base"
              {...errorProps("lr-detalle", errors["detail"])}
            />
          </FormField>
          <FormField id="lr-pedido" label="¿Qué solicitas?" error={errors["customerRequest"]}>
            <Textarea
              id="lr-pedido"
              rows={3}
              value={values.customerRequest}
              onChange={(event) => set("customerRequest", event.target.value)}
              className="border-input text-base md:text-base"
              {...errorProps("lr-pedido", errors["customerRequest"])}
            />
          </FormField>
        </fieldset>

        <div className="hidden" aria-hidden="true">
          <label htmlFor="lr-web">No llenar</label>
          <input
            id="lr-web"
            tabIndex={-1}
            autoComplete="off"
            value={values.trap}
            onChange={(event) => set("trap", event.target.value)}
          />
        </div>

        <div className="space-y-4">
          <PrivacyCheck
            id="lr-privacidad"
            checked={privacy}
            onChange={handlePrivacy}
            error={errors["privacyAccepted"]}
          />
          <p className="text-sm text-muted-foreground">
            La formulación del reclamo no impide acudir a otras vías de solución de controversias ni
            es requisito previo para interponer una denuncia ante el INDECOPI. Plazo de respuesta:{" "}
            {SITE.pending}.
          </p>
          {failed ? (
            <p role="alert" className="font-medium text-destructive">
              No pudimos registrar tu reclamo. Inténtalo otra vez en unos minutos.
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
                Registrando…
              </>
            ) : (
              "Enviar al Libro de Reclamaciones"
            )}
          </Button>
        </div>
      </form>
    </LegalPage>
  );
}
