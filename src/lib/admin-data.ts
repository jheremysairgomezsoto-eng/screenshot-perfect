import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

/** Lectura del panel privado. Corre con la sesión del usuario: la base de datos solo responde a administradores. */

export type AdminTab = "pedidos" | "cotizaciones" | "reclamos";
type LeadStatus = Database["public"]["Enums"]["lead_status"];
type ComplaintStatus = Database["public"]["Enums"]["complaint_status"];

export const LEAD_STATUSES: readonly LeadStatus[] = [
  "nuevo",
  "contactado",
  "cotizado",
  "vendido",
  "perdido",
];
export const COMPLAINT_STATUSES: readonly ComplaintStatus[] = ["pendiente", "atendido"];

export const TABS: Record<
  AdminTab,
  { label: string; statuses: readonly string[]; headers: readonly string[]; searchLabel: string }
> = {
  pedidos: {
    label: "Pedidos",
    statuses: LEAD_STATUSES,
    headers: ["Cliente", "Distrito", "Dirección", "Productos", "Frascos", "Total (S/)"],
    searchLabel: "Buscar por cliente",
  },
  cotizaciones: {
    label: "Cotizaciones",
    statuses: LEAD_STATUSES,
    headers: [
      "Nombre",
      "Negocio",
      "Tipo",
      "Ciudad",
      "WhatsApp",
      "Presentación",
      "Cantidad",
      "Mensaje",
    ],
    searchLabel: "Buscar por negocio",
  },
  reclamos: {
    label: "Reclamos",
    statuses: COMPLAINT_STATUSES,
    headers: [
      "N.º de registro",
      "Tipo",
      "Nombre",
      "Documento",
      "Teléfono",
      "Correo",
      "Bien",
      "Detalle",
      "Pedido",
    ],
    searchLabel: "Buscar por nombre",
  },
};

export interface AdminRow {
  id: string;
  createdAt: string;
  origin: string;
  status: string;
  cells: string[];
}

export interface AdminFilters {
  status: string;
  search: string;
}

function describeItems(items: unknown): string {
  if (!Array.isArray(items)) return "";
  return items
    .map((item) => {
      if (item === null || typeof item !== "object") return "";
      const entry = item as Record<string, unknown>;
      return `${String(entry["quantity"] ?? "")} x ${String(entry["name"] ?? "")}`;
    })
    .filter(Boolean)
    .join(", ");
}

function likePattern(search: string): string {
  return `%${search.replace(/[%_\\]/g, (char) => `\\${char}`)}%`;
}

export async function fetchAdminRows(
  tab: AdminTab,
  filters: AdminFilters,
  from: number,
  to: number,
): Promise<AdminRow[]> {
  const search = filters.search.trim();

  if (tab === "pedidos") {
    let query = supabase.from("orders").select("*");
    if (LEAD_STATUSES.some((s) => s === filters.status)) {
      query = query.eq("status", filters.status as LeadStatus);
    }
    if (search) query = query.ilike("customer_name", likePattern(search));
    const { data, error } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to);
    if (error) throw error;
    return data.map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      origin: row.origin,
      status: row.status,
      cells: [
        row.customer_name,
        row.district,
        row.address,
        describeItems(row.items),
        String(row.total_jars),
        String(row.total),
      ],
    }));
  }

  if (tab === "cotizaciones") {
    let query = supabase.from("quote_requests").select("*");
    if (LEAD_STATUSES.some((s) => s === filters.status)) {
      query = query.eq("status", filters.status as LeadStatus);
    }
    if (search) query = query.ilike("business_name", likePattern(search));
    const { data, error } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to);
    if (error) throw error;
    return data.map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      origin: row.origin,
      status: row.status,
      cells: [
        row.contact_name,
        row.business_name,
        row.business_type,
        row.city,
        row.whatsapp,
        row.presentation,
        row.approx_quantity,
        row.message,
      ],
    }));
  }

  let query = supabase.from("complaints").select("*");
  if (COMPLAINT_STATUSES.some((s) => s === filters.status)) {
    query = query.eq("status", filters.status as ComplaintStatus);
  }
  if (search) query = query.ilike("full_name", likePattern(search));
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, to);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    origin: row.origin,
    status: row.status,
    cells: [
      row.record_number,
      row.complaint_type,
      row.full_name,
      row.document_number,
      row.phone,
      row.email,
      `${row.item_type}: ${row.item_description}${row.amount ? ` (S/ ${row.amount})` : ""}`,
      row.detail,
      row.customer_request,
    ],
  }));
}

export async function updateAdminStatus(tab: AdminTab, id: string, status: string): Promise<void> {
  if (tab === "reclamos") {
    const next = COMPLAINT_STATUSES.find((s) => s === status);
    if (!next) throw new Error("Estado no válido");
    const { error } = await supabase.from("complaints").update({ status: next }).eq("id", id);
    if (error) throw error;
    return;
  }
  const next = LEAD_STATUSES.find((s) => s === status);
  if (!next) throw new Error("Estado no válido");
  const table = tab === "pedidos" ? "orders" : "quote_requests";
  const { error } = await supabase.from(table).update({ status: next }).eq("id", id);
  if (error) throw error;
}

export async function isCurrentUserAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw error;
  return data === true;
}

const EXPORT_PAGE = 1000;

/** Todas las filas que cumplen el filtro, leídas por páginas. */
export async function fetchAllAdminRows(tab: AdminTab, filters: AdminFilters): Promise<AdminRow[]> {
  const all: AdminRow[] = [];
  for (;;) {
    const page = await fetchAdminRows(tab, filters, all.length, all.length + EXPORT_PAGE - 1);
    all.push(...page);
    if (page.length === 0 || page.length < EXPORT_PAGE) return all;
  }
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" });
}

export function toCsv(tab: AdminTab, rows: readonly AdminRow[]): string {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const header = ["Fecha", "Origen", "Estado", ...TABS[tab].headers];
  const lines = rows.map((row) =>
    [formatDateTime(row.createdAt), row.origin, row.status, ...row.cells].map(escape).join(","),
  );
  // El BOM hace que Excel lea bien las tildes.
  return `\uFEFF${[header.map(escape).join(","), ...lines].join("\r\n")}`;
}
