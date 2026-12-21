import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";

import alitas from "@/assets/alitas.webp.asset.json";
import brasas from "@/assets/brasas.webp.asset.json";
import carnes from "@/assets/carnes.webp.asset.json";
import costillas from "@/assets/costillas.webp.asset.json";
import hamburguesa from "@/assets/hamburguesa.webp.asset.json";
import parrilla from "@/assets/parrilla.webp.asset.json";
import { FLAVOR_BAND } from "@/components/site/flavor";
import { JarPhoto } from "@/components/site/jar-photo";
import { PhotoSlot } from "@/components/site/photo-slot";
import { ProductCard } from "@/components/site/product-card";
import { PublicLayout } from "@/components/site/public-layout";
import { QuoteForm } from "@/components/site/quote-form";
import { SalsaFinder } from "@/components/site/salsa-finder";
import { WHATSAPP_GREETING } from "@/components/site/whatsapp-button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  getProduct,
  JAR_GRAMS,
  PRICE_SOLES,
  PRODUCTS,
  WHOLESALE_MIN_JARS,
  type ProductId,
} from "@/lib/catalog";
import { SITE, whatsappUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = "UCHU BATA | Salsa BBQ artesanal en Huánuco";
const DESCRIPTION =
  "Salsas BBQ artesanales de Huánuco: salsa de ají charapita, tradicional y maracuyá en frasco de vidrio de 370 g. Arma tu pedido y envíalo por WhatsApp.";

const PRODUCT_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": PRODUCTS.map((product) => ({
    "@type": "Product",
    name: `Salsa BBQ ${product.name} UCHU BATA ${JAR_GRAMS} g`,
    description: `${product.tagline} Salsa BBQ artesanal de Huánuco en frasco de vidrio de ${JAR_GRAMS} g.`,
    brand: { "@type": "Brand", name: "UCHU BATA" },
    category: "Salsa BBQ artesanal",
    offers: {
      "@type": "Offer",
      price: PRICE_SOLES.toFixed(2),
      priceCurrency: "PEN",
      availability: "https://schema.org/InStock",
    },
  })),
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      {
        name: "keywords",
        content: "salsa BBQ artesanal en Huánuco, salsa de ají charapita, salsa BBQ maracuyá, UCHU BATA",
      },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_PE" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(PRODUCT_SCHEMA) }],
  }),
  component: Index,
});

const REASONS = [
  "Sin preservantes ni saborizantes artificiales.",
  "Fruta y ají directo al envase.",
  "Sabor de casa, en frasco de vidrio.",
] as const;

const USES: readonly { dish: string; image: { url: string }; alt: string; sauce: ProductId }[] = [
  {
    dish: "Alitas",
    image: alitas,
    alt: "Alitas de pollo glaseadas con salsa BBQ",
    sauce: "charapita",
  },
  {
    dish: "Costillas",
    image: costillas,
    alt: "Costillas de cerdo con glaseado BBQ",
    sauce: "maracuya",
  },
  {
    dish: "Hamburguesas",
    image: hamburguesa,
    alt: "Hamburguesa a la parrilla con salsa BBQ",
    sauce: "tradicional",
  },
  {
    dish: "Carnes a la parrilla",
    image: carnes,
    alt: "Carnes a la parrilla sobre brasas",
    sauce: "tradicional",
  },
];

const BUSINESS_BENEFITS = [
  `Precio por mayor desde ${WHOLESALE_MIN_JARS} frascos.`,
  "Presentación para cocina.",
  "Ideas para sumar platos a tu carta.",
] as const;

const FAQ = [
  {
    question: "¿A qué zonas hacen delivery?",
    answer: `En Huánuco el delivery es gratis desde 2 frascos y puedes combinar sabores. Costo del delivery para pedidos de 1 frasco y zonas exactas de reparto: ${SITE.pending}.`,
  },
  {
    question: "¿Cuál salsa pica más?",
    answer:
      "La de Ají Charapita es la opción para quienes disfrutan el picante. La Tradicional tiene el sabor clásico de la parrilla, sin picor exagerado, y la de Maracuyá es cítrica y frutal.",
  },
  {
    question: "¿Cómo compro por mayor?",
    answer: `Atendemos pedidos por mayor desde ${WHOLESALE_MIN_JARS} frascos, en frascos de ${JAR_GRAMS} g y baldes de 4 litros. Llena el formulario de la sección "Para negocios" y te enviamos la cotización.`,
  },
  {
    question: "¿Hacen envíos a otras ciudades?",
    answer: `${SITE.pending}. Escríbenos por WhatsApp y lo coordinamos contigo.`,
  },
  {
    question: "¿Cómo se conservan las salsas?",
    answer: `${SITE.pending}.`,
  },
] as const;

function Index() {
  const [charapita, tradicional, maracuya] = [
    getProduct("charapita"),
    getProduct("tradicional"),
    getProduct("maracuya"),
  ];

  return (
    <PublicLayout>
      {/* 2. PORTADA */}
      <section className="relative isolate overflow-hidden bg-carbon text-cream">
        <img
          src={brasas.url}
          alt=""
          fetchPriority="high"
          width={1600}
          height={900}
          className="absolute inset-0 -z-10 size-full object-cover object-bottom opacity-80"
        />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-end lg:gap-8 lg:pb-24 lg:pt-24">
          <div className="animate-rise">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-gold">
              Salsas BBQ de Huánuco
            </p>
            <h1 className="mt-4 text-5xl sm:text-6xl lg:text-7xl">
              Sabores que{" "}
              <span className="inline-block font-script text-[1.2em] font-normal leading-none tracking-normal text-gold">
                nos unen
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-lg sm:text-xl">
              Salsas BBQ artesanales de Huánuco, hechas con fruta y ají de verdad.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-13 rounded-full px-8 py-3.5 text-base">
                <a href="#salsas">Ver salsas</a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-13 rounded-full border-cream bg-carbon px-8 py-3.5 text-base text-cream hover:bg-accent"
              >
                <a href="#negocios">Comprar por mayor</a>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-3 items-end gap-3 sm:gap-5">
            <JarPhoto product={tradicional} className="bg-carbon/70" />
            <JarPhoto product={charapita} className="-translate-y-4 bg-carbon/70 sm:-translate-y-8" />
            <JarPhoto product={maracuya} className="bg-carbon/70" />
          </div>
        </div>
      </section>

      {/* 3. SALSAS */}
      <section id="salsas" aria-labelledby="salsas-titulo" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h2 id="salsas-titulo" className="text-4xl sm:text-5xl">
                Nuestras salsas
              </h2>
              <p className="mt-4 max-w-xl text-lg text-muted-foreground">
                Tres sabores en frasco de vidrio de {JAR_GRAMS} g. Elige, combina y envía tu pedido
                por WhatsApp.
              </p>
            </div>
            <p className="rounded-2xl border-2 border-primary px-5 py-4 text-base font-medium lg:max-w-sm">
              Delivery gratis en Huánuco desde 2 frascos. Puedes combinar sabores.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <ProductCard product={charapita} featured />
            </div>
            <ProductCard product={tradicional} />
            <ProductCard product={maracuya} />
          </div>
        </div>
      </section>

      {/* 4. ENCUENTRA TU SALSA */}
      <section id="encuentra" className="border-y border-border bg-card py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SalsaFinder />
        </div>
      </section>

      {/* 5. POR QUÉ UCHU BATA */}
      <section id="por-que" aria-labelledby="porque-titulo" className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
          <img
            src={parrilla.url}
            alt="Parrilla de fierro sobre brasas encendidas al atardecer"
            loading="lazy"
            width={960}
            height={1200}
            className="aspect-[4/5] w-full rounded-[2rem] object-cover lg:aspect-[5/6]"
          />
          <div>
            <h2 id="porque-titulo" className="text-4xl sm:text-5xl">
              Por qué UCHU BATA
            </h2>
            <ol className="mt-10 space-y-8">
              {REASONS.map((reason, index) => (
                <li
                  key={reason}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-5 border-t border-border pt-6"
                >
                  <span aria-hidden="true" className="text-2xl font-extrabold text-gold">
                    0{index + 1}
                  </span>
                  <p className="text-2xl font-medium leading-snug sm:text-3xl">{reason}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 6. CÓMO USARLAS */}
      <section
        id="como-usarlas"
        aria-labelledby="usos-titulo"
        className="border-t border-border py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 id="usos-titulo" className="text-4xl sm:text-5xl">
            Cómo usarlas
          </h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Úsalas para marinar, glasear o acompañar. Estas son nuestras sugerencias.
          </p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
            {USES.map((use, index) => {
              const sauce = getProduct(use.sauce);
              const wide = index === 0 || index === 3;
              return (
                <li
                  key={use.dish}
                  className={cn(
                    "overflow-hidden rounded-[2rem] border border-border bg-card",
                    wide ? "lg:col-span-7" : "lg:col-span-5",
                  )}
                >
                  <img
                    src={use.image.url}
                    alt={use.alt}
                    loading="lazy"
                    width={960}
                    height={720}
                    className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-72"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <h3 className="text-2xl">{use.dish}</h3>
                    <p className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Va con</span>
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 font-slab font-extrabold",
                          FLAVOR_BAND[sauce.id],
                        )}
                      >
                        {sauce.name}
                      </span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 7. PARA NEGOCIOS */}
      <section id="negocios" aria-labelledby="negocios-titulo" className="theme-cream py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-wood">Para negocios</p>
            <h2 id="negocios-titulo" className="mt-4 text-4xl sm:text-5xl">
              Lleva Uchu Bata a tu carta
            </h2>
            <p className="mt-6 max-w-lg text-lg">
              Abastecemos a restaurantes, campestres y tiendas en frascos de {JAR_GRAMS} g y baldes
              de 4 litros.
            </p>
            <ul className="mt-8 space-y-4">
              {BUSINESS_BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="border-l-4 border-wood pl-4 text-lg font-medium leading-snug"
                >
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
          <QuoteForm />
        </div>
      </section>

      {/* 8. NOSOTROS */}
      <section id="nosotros" aria-labelledby="nosotros-titulo" className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div>
            <h2 id="nosotros-titulo" className="text-4xl sm:text-5xl">
              Nosotros
            </h2>
            <p className="mt-6 text-xl leading-relaxed">
              Uchu Bata nació en Huánuco como un emprendimiento familiar. Preparamos, envasamos y
              etiquetamos nuestras salsas para llevar los sabores de la región a más mesas del Perú.
            </p>
            <p className="mt-6 text-lg text-muted-foreground">
              Hemos participado en Expo Perú Los Andes y Expo Amazónica.
            </p>
          </div>
          <PhotoSlot
            label="Foto del stand de UCHU BATA en feria"
            className="aspect-[4/3] w-full text-cream"
          />
        </div>
      </section>

      {/* 9. PREGUNTAS FRECUENTES */}
      <section
        id="preguntas"
        aria-labelledby="preguntas-titulo"
        className="border-t border-border py-16 sm:py-24"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="preguntas-titulo" className="text-4xl sm:text-5xl">
            Preguntas frecuentes
          </h2>
          <Accordion type="single" collapsible className="mt-8">
            {FAQ.map((item) => (
              <AccordionItem key={item.question} value={item.question} className="border-border">
                <AccordionTrigger className="py-5 text-left text-lg font-medium">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 10. CIERRE */}
      <section id="contacto" aria-labelledby="contacto-titulo" className="bg-card py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 id="contacto-titulo" className="text-4xl sm:text-5xl">
            ¿Listo para probarlas?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Escríbenos por WhatsApp al {SITE.whatsappDisplay} y coordinamos tu pedido.
          </p>
          <Button asChild className="mt-8 h-13 rounded-full px-8 py-3.5 text-base">
            <a href={whatsappUrl(WHATSAPP_GREETING)} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden="true" />
              Escribir por WhatsApp
            </a>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
