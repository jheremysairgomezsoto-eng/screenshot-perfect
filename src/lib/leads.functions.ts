import { createServerFn } from "@tanstack/react-start";

import { cartLines, cartTotals, formatSoles, JAR_GRAMS, PRICE_SOLES } from "./catalog";
import { complaintSchema, orderSchema, quoteSchema } from "./leads.schemas";
import { notify } from "./notify.server";

/**
 * Formularios públicos: el visitante solo puede enviar. Se guarda con credenciales del servidor
 * y la base de datos no da lectura al público. Los totales se recalculan aquí, no se confían al navegador.
 */

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((input) => orderSchema.parse(input))
  .handler(async ({ data }) => {
    const lines = cartLines(data.items);
    const totals = cartTotals(data.items);
    if (totals.jars === 0) return { ok: false as const };

    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("orders").insert({
      id,
      origin: "web_carrito",
      customer_name: data.name,
      district: data.district,
      address: data.address,
      items: lines.map((line) => ({
        id: line.product.id,
        name: line.product.name,
        quantity: line.quantity,
        unit_price: PRICE_SOLES,
        subtotal: line.subtotal,
      })),
      total_jars: totals.jars,
      total: totals.total,
      free_delivery: totals.freeDelivery,
      privacy_accepted: true,
    });
    if (error) {
      console.error("No se pudo guardar el pedido", error.message);
      return { ok: false as const };
    }
    if (data.trap) return { ok: true as const };

    await notify(
      {
        subject: "Nuevo pedido iniciado en la web de UCHU BATA",
        text: [
          `Nombre: ${data.name}`,
          `Distrito: ${data.district}`,
          `Dirección: ${data.address}`,
          "",
          ...lines.map(
            (line) =>
              `${line.quantity} x ${line.product.name} ${JAR_GRAMS} g: ${formatSoles(line.subtotal)}`,
          ),
          "",
          `Total: ${formatSoles(totals.total)} (${totals.jars} frascos)`,
          "",
          "El cliente continúa el pedido por WhatsApp. Revisa el panel /admin.",
        ].join("\n"),
      },
      `order-${id}`,
    );
    return { ok: true as const };
  });

export const createQuoteRequest = createServerFn({ method: "POST" })
  .inputValidator((input) => quoteSchema.parse(input))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("quote_requests").insert({
      id,
      origin: "web_negocios",
      contact_name: data.contactName,
      business_name: data.businessName,
      business_type: data.businessType,
      city: data.city,
      whatsapp: data.whatsapp,
      presentation: data.presentation,
      approx_quantity: data.approxQuantity,
      message: data.message,
      privacy_accepted: true,
    });
    if (error) {
      console.error("No se pudo guardar la cotización", error.message);
      return { ok: false as const };
    }
    if (data.trap) return { ok: true as const };

    await notify(
      {
        subject: "Nueva solicitud de cotización por mayor en UCHU BATA",
        text: [
          `Nombre: ${data.contactName}`,
          `Negocio: ${data.businessName} (${data.businessType})`,
          `Ciudad: ${data.city}`,
          `WhatsApp: ${data.whatsapp}`,
          `Presentación: ${data.presentation}`,
          `Cantidad aproximada: ${data.approxQuantity}`,
          "",
          data.message || "(Sin mensaje)",
        ].join("\n"),
      },
      `quote-${id}`,
    );
    return { ok: true as const };
  });

export const createComplaint = createServerFn({ method: "POST" })
  .inputValidator((input) => complaintSchema.parse(input))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("complaints")
      .insert({
        id,
        origin: "web_libro_reclamaciones",
        full_name: data.fullName,
        document_number: data.documentNumber,
        address: data.address,
        phone: data.phone,
        email: data.email,
        item_type: data.itemType,
        item_description: data.itemDescription,
        amount: data.amount,
        complaint_type: data.complaintType,
        detail: data.detail,
        customer_request: data.customerRequest,
        privacy_accepted: true,
      })
      .select("record_number, created_at")
      .single();
    if (error || !row) {
      console.error("No se pudo guardar el reclamo", error?.message);
      return { ok: false as const };
    }
    if (!data.trap) {
      await notify(
        {
          subject: `Libro de Reclamaciones: nuevo registro ${row.record_number}`,
          text: [
            `Registro: ${row.record_number}`,
            `Tipo: ${data.complaintType}`,
            `Nombre: ${data.fullName}`,
            `Documento: ${data.documentNumber}`,
            `Teléfono: ${data.phone}`,
            `Correo: ${data.email}`,
            "",
            `Detalle: ${data.detail}`,
            "",
            `Pedido del consumidor: ${data.customerRequest}`,
          ].join("\n"),
          replyTo: data.email,
        },
        `complaint-${id}`,
      );
    }
    return { ok: true as const, recordNumber: row.record_number, createdAt: row.created_at };
  });
