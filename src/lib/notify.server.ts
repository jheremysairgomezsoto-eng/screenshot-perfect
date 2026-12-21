import { notifyOwner, type OwnerNotification } from "@lovable.dev/email-js";

/** Aviso por correo al dueño del proyecto. Nunca bloquea la respuesta al visitante. */
export async function notify(notification: OwnerNotification, idempotencyKey: string): Promise<void> {
  const result = await notifyOwner(notification, {
    apiKey: process.env["LOVABLE_API_KEY"],
    idempotencyKey,
  });
  console.log("owner notification", JSON.stringify(result));
}
