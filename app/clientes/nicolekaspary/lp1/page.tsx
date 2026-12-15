import type { Metadata } from "next";
import { NicoleSite } from "@/components/site-nicolekaspary/site";
import { MARCA, SEO } from "@/components/site-nicolekaspary/content";

/**
 * `/clientes/nicolekaspary/lp1` — Site oficial de Nicole Kaspary, Maquiadora de Noivas.
 * Fora do ERP (`app/(internal)/**`); o `proxy.ts` ignora esta rota (sem auto-login).
 * Fase de aprovação (`MARCA.emAprovacao`): noindex. Ver docs/nicolekaspary/GUIA.md.
 */
export const metadata: Metadata = {
  metadataBase: new URL(MARCA.siteUrl),
  title: { absolute: SEO.titulo },
  description: SEO.descricao,
  alternates: { canonical: MARCA.rota },
  robots: MARCA.emAprovacao
    ? { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }
    : { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: MARCA.rota,
    siteName: MARCA.nome,
    title: SEO.ogTitulo,
    description: SEO.ogDescricao,
  },
  twitter: { card: "summary_large_image", title: SEO.ogTitulo, description: SEO.ogDescricao },
};

/** Dados estruturados apenas com informações verificadas (sem endereço, avaliações ou preços). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: MARCA.nome,
  description: SEO.descricao,
  url: `${MARCA.siteUrl}${MARCA.rota}`,
  serviceType: "Maquiagem para noivas",
  knowsLanguage: "pt-BR",
};

export default function NicoleKasparyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <NicoleSite />
    </>
  );
}
