/** Datos fijos del negocio. Lo que aún no se conoce queda marcado como [POR CONFIRMAR]. */
export const SITE = {
  name: "UCHU BATA",
  whatsappNumber: "51925735990",
  whatsappDisplay: "+51 925 735 990",
  ruc: "20613929097",
  email: "[CORREO]",
  facebookUrl: null as string | null,
  tiktokUrl: null as string | null,
  pending: "[POR CONFIRMAR]",
} as const;

export function whatsappUrl(text: string): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
