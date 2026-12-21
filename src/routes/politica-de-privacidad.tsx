import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/legal-page";
import { SITE } from "@/lib/site";

const TITLE = "Política de privacidad | UCHU BATA";
const DESCRIPTION =
  "Cómo UCHU BATA usa los datos que dejas al hacer un pedido, pedir una cotización o registrar un reclamo.";

export const Route = createFileRoute("/politica-de-privacidad")({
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
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidad">
      <p>
        Esta página explica qué datos personales recoge la web de UCHU BATA (RUC {SITE.ruc}) y para
        qué se usan. Texto base pendiente de revisión legal: {SITE.pending}.
      </p>

      <h2>Qué datos recogemos</h2>
      <ul>
        <li>Pedidos: nombre, distrito, dirección de entrega y los productos que elegiste.</li>
        <li>
          Cotizaciones por mayor: nombre, negocio, tipo de negocio, ciudad, número de WhatsApp,
          presentación, cantidad aproximada y tu mensaje.
        </li>
        <li>
          Libro de Reclamaciones: nombre, documento, domicilio, teléfono, correo y el detalle de tu
          reclamo o queja.
        </li>
      </ul>

      <h2>Para qué los usamos</h2>
      <ul>
        <li>Atender y entregar tu pedido.</li>
        <li>Responder tu solicitud de cotización.</li>
        <li>Atender tu reclamo o queja.</li>
      </ul>

      <h2>WhatsApp</h2>
      <p>
        Al finalizar un pedido se abre WhatsApp con un mensaje que tú decides enviar. Esa
        conversación se rige por las condiciones de WhatsApp.
      </p>

      <h2>Tiempo de conservación y terceros</h2>
      <p>{SITE.pending}.</p>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, corrección o eliminación de tus datos escribiendo al correo{" "}
        {SITE.email} o al WhatsApp {SITE.whatsappDisplay}.
      </p>

      <h2>Titular del banco de datos</h2>
      <p>
        Razón social: {SITE.pending}. RUC {SITE.ruc}. Domicilio: {SITE.pending}.
      </p>
    </LegalPage>
  );
}
