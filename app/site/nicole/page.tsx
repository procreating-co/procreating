import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { MARCA as MARCA_LP } from "@/components/site-nicolekaspary/content";
import { MARCA } from "@/components/site-nicole/conteudo";
import { SiteNicole } from "@/components/site-nicole/site";
import "@/components/site-nicole/nicole.css";

/**
 * `/site/nicole` — site "Editorial Couture" de Nicole Kaspary, Maquiadora de Noivas.
 * Página nova; a LP `/clientes/nicolekaspary/lp1` segue intocada (daqui só se reaproveitam o filme,
 * as fotografias reais e a configuração do Calendly).
 * Tipografia: Bodoni Moda (títulos) + Manrope (texto e interface), OFL, servidas por next/font.
 * Fase de layout com textos placeholder e ilustrações provisórias de IA: fora do Google.
 */
const display = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--sn-display", display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--sn-sans", display: "swap" });

const titulo = `${MARCA.nome} | Maquiadora de noivas`;
const descricao = "Maquiagem de noivas por Nicole Kaspary. Conheça os cases, a jornada até o grande dia e agende uma reunião.";

export const metadata: Metadata = {
  metadataBase: new URL(MARCA_LP.siteUrl),
  title: { absolute: titulo },
  description: descricao,
  alternates: { canonical: MARCA.rota },
  robots: MARCA.emAprovacao ? { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } : { index: true, follow: true },
  openGraph: { type: "website", locale: "pt_BR", url: MARCA.rota, siteName: MARCA.nome, title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

/** Dados estruturados apenas com informação verificada (sem endereço, avaliações ou preços). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: MARCA.nome,
  description: descricao,
  url: `${MARCA_LP.siteUrl}${MARCA.rota}`,
  serviceType: "Maquiagem para noivas",
  knowsLanguage: "pt-BR",
};

export default function NicolePage() {
  return (
    <div className={`${display.variable} ${sans.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteNicole />
    </div>
  );
}
