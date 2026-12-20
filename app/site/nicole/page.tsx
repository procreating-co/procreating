import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Inter_Tight } from "next/font/google";
import { MARCA, SEO } from "@/components/site-nicole/conteudo";
import { SiteNicole } from "@/components/site-nicole/site";
import "@/components/site-nicole/nicole.css";

/**
 * `/site/nicole` — site de Nicole Kaspary, maquiagem para noivas (reconstrução visual editorial).
 * A LP `/clientes/nicolekaspary/lp1` segue intocada; daqui se reaproveitam o filme, as fotografias
 * reais, o retrato e a configuração do Calendly.
 * Tipografia (OFL, Google Fonts, servidas pelo próprio domínio via next/font):
 *  · Bodoni Moda — Didone de alto contraste com eixo óptico, para os títulos;
 *  · Inter Tight — texto e interface.
 */
const serif = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--nk-serif", display: "swap" });
const sans = Inter_Tight({ subsets: ["latin"], variable: "--nk-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(MARCA.siteUrl),
  title: { absolute: SEO.titulo },
  description: SEO.descricao,
  alternates: { canonical: MARCA.rota },
  robots: MARCA.emAprovacao ? { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } : { index: true, follow: true },
  openGraph: { type: "website", locale: "pt_BR", url: MARCA.rota, siteName: MARCA.nome, title: SEO.titulo, description: SEO.descricao, images: [{ url: "/images/nicolekaspary/site/hero-poster-16x9.webp", width: 1280, height: 720, alt: "Nicole Kaspary — maquiagem para noivas" }] },
  twitter: { card: "summary_large_image", title: SEO.titulo, description: SEO.descricao, images: ["/images/nicolekaspary/site/hero-poster-16x9.webp"] },
};

export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

/** Dados estruturados apenas com informação verificada (sem endereço, avaliações ou preços). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: MARCA.nome,
  description: SEO.descricao,
  url: `${MARCA.siteUrl}${MARCA.rota}`,
  image: `${MARCA.siteUrl}/images/nicolekaspary/site/hero-poster-16x9.webp`,
  serviceType: "Maquiagem para noivas",
  knowsLanguage: "pt-BR",
};

export default function NicolePage() {
  return (
    <div className={`${serif.variable} ${sans.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteNicole />
    </div>
  );
}
