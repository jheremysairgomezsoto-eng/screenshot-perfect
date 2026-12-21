import { z } from "zod";

import { MAX_PER_PRODUCT } from "./catalog";

const text = (min: number, max: number, required: string) =>
  z
    .string({ error: required })
    .trim()
    .min(min, required)
    .max(max, `Máximo ${max} caracteres.`);

const privacy = z
  .boolean({ error: "Debes aceptar la política de privacidad." })
  .refine((value) => value === true, "Debes aceptar la política de privacidad.");

const phone = z
  .string({ error: "Escribe un número de WhatsApp." })
  .trim()
  .regex(/^\+?[0-9][0-9 ]{7,16}$/, "Escribe un número válido, por ejemplo 925 735 990.");

const quantity = z.number().int().min(0).max(MAX_PER_PRODUCT);

/** Campo oculto: una persona lo deja vacío. */
const trap = z.string().max(200).optional();

export const orderSchema = z.object({
  items: z.object({
    charapita: quantity.optional(),
    tradicional: quantity.optional(),
    maracuya: quantity.optional(),
  }),
  name: text(2, 80, "Escribe tu nombre."),
  district: text(2, 80, "Escribe tu distrito."),
  address: text(5, 200, "Escribe tu dirección de entrega."),
  privacyAccepted: privacy,
  trap,
});
export type OrderInput = z.infer<typeof orderSchema>;

export const BUSINESS_TYPES = ["Restaurante", "Campestre", "Tienda", "Distribuidor", "Otro"] as const;
export const PRESENTATIONS = [
  "Frascos de 370 g",
  "Baldes de 4 litros",
  "Frascos y baldes",
] as const;

export const quoteSchema = z.object({
  contactName: text(2, 80, "Escribe tu nombre."),
  businessName: text(2, 120, "Escribe el nombre de tu negocio."),
  businessType: text(2, 40, "Elige el tipo de negocio."),
  city: text(2, 80, "Escribe tu ciudad."),
  whatsapp: phone,
  presentation: text(2, 40, "Elige una presentación."),
  approxQuantity: text(1, 80, "Indica una cantidad aproximada."),
  message: z.string().trim().max(1000, "Máximo 1000 caracteres."),
  privacyAccepted: privacy,
  trap,
});
export type QuoteInput = z.infer<typeof quoteSchema>;

export const complaintSchema = z.object({
  fullName: text(3, 120, "Escribe tu nombre completo."),
  documentNumber: z
    .string({ error: "Escribe tu número de documento." })
    .trim()
    .regex(/^[0-9A-Za-z]{8,12}$/, "Escribe un DNI o CE válido (8 a 12 caracteres)."),
  address: text(5, 200, "Escribe tu domicilio."),
  phone,
  email: z
    .string({ error: "Escribe tu correo." })
    .trim()
    .max(160, "Máximo 160 caracteres.")
    .email("Escribe un correo válido."),
  itemType: z.enum(["producto", "servicio"], { error: "Elige producto o servicio." }),
  itemDescription: text(3, 300, "Describe el producto o servicio."),
  amount: z.string().trim().max(40, "Máximo 40 caracteres."),
  complaintType: z.enum(["reclamo", "queja"], { error: "Elige reclamo o queja." }),
  detail: text(10, 2000, "Cuéntanos qué pasó (mínimo 10 caracteres)."),
  customerRequest: text(5, 1000, "Indica qué solicitas."),
  privacyAccepted: privacy,
  trap,
});
export type ComplaintInput = z.infer<typeof complaintSchema>;

/** Convierte los errores de zod en un mensaje por campo. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in result)) result[key] = issue.message;
  }
  return result;
}
