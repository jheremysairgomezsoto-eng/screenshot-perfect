import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/legal-page";
import { JAR_GRAMS, PRICE_SOLES } from "@/lib/catalog";
import { SITE } from "@/lib/site";

const TITLE = "Términos y condiciones | UCHU BATA";
const DESCRIPTION =
  "Condiciones de compra de las salsas BBQ UCHU BATA: pedidos por WhatsApp, precios y delivery en Huánuco.";

export const Route = createFileRoute("/terminos")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Términos y condiciones">
      <p>
        Condiciones de uso de la web de UCHU BATA (RUC {SITE.ruc}). Texto base pendiente de revisión
        legal: {SITE.pending}.
      </p>

      <h2>Pedidos</h2>
      <p>
        La web te ayuda a armar tu pedido. El pedido se confirma por WhatsApp al{" "}
        {SITE.whatsappDisplay}; por ahora no hay pago en línea.
      </p>

      <h2>Precios</h2>
      <p>
        Cada frasco de vidrio de {JAR_GRAMS} g cuesta S/ {PRICE_SOLES}. Los precios por mayor se
        informan por cotización.
      </p>

      <h2>Delivery</h2>
      <p>
        En Huánuco el delivery es gratis desde 2 frascos y puedes combinar sabores. Otras zonas,
        costos y plazos: {SITE.pending}.
      </p>

      <h2>Medios de pago</h2>
      <p>{SITE.pending}.</p>

      <h2>Cambios y devoluciones</h2>
      <p>{SITE.pending}.</p>

      <h2>Reclamos</h2>
      <p>Puedes registrar un reclamo o queja en nuestro Libro de Reclamaciones virtual.</p>
    </LegalPage>
  );
}
