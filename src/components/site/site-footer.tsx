import { Link } from "@tanstack/react-router";

import { SITE } from "@/lib/site";

function Social({ label, url }: { label: string; url: string | null }) {
  if (url) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
        {label}
      </a>
    );
  }
  return (
    <span>
      {label} <span className="text-muted-foreground">{SITE.pending}</span>
    </span>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background pb-24 pt-12 text-foreground sm:pb-12">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="text-2xl font-extrabold tracking-tight">UCHU BATA</p>
          <p className="max-w-sm text-muted-foreground">
            Salsas BBQ artesanales de Huánuco, hechas con fruta y ají de verdad.
          </p>
          <p className="text-sm text-muted-foreground">RUC {SITE.ruc}</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-base">Contacto</h2>
          <ul className="space-y-2 text-sm">
            <li>WhatsApp: {SITE.whatsappDisplay}</li>
            <li>Correo: {SITE.email}</li>
            <li>
              <Social label="Facebook" url={SITE.facebookUrl} />
            </li>
            <li>
              <Social label="TikTok" url={SITE.tiktokUrl} />
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-base">Legal</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/politica-de-privacidad" className="underline underline-offset-4">
                Política de privacidad
              </Link>
            </li>
            <li>
              <Link to="/terminos" className="underline underline-offset-4">
                Términos y condiciones
              </Link>
            </li>
            <li>
              <Link to="/libro-de-reclamaciones" className="underline underline-offset-4">
                Libro de Reclamaciones
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
