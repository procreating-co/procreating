import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import { SiteGetesp } from "@/components/site-getesp/getesp";
import { CURSOS_PUBLICADOS, INSTITUICAO, ROTA, SITE_URL, pronto } from "@/components/site-getesp/dados";
import { diaSP } from "@/components/site-getesp/cronograma";

/**
 * `/site/getesp`: site institucional da GETESP.
 * Regenerada a cada hora para a ordem do cronograma acompanhar a data (São Paulo).
 * Fica fora do Google até existir um canal oficial de contato em `components/site-getesp/dados.ts`.
 */
export const revalidate = 3600;

/** Tipografia da GETESP, carregada só nesta rota: Archivo (títulos) e Inter (texto). Nenhuma serifada. */
const archivo = Archivo({ subsets: ["latin"], variable: "--font-ge-titulo", display: "swap", axes: ["wdth"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-ge-texto", display: "swap" });

const titulo = `${INSTITUICAO.sigla} | Cursos e Treinamentos em Saúde`;
const descricao = "Conheça os cursos presenciais e treinamentos práticos da GETESP. Capacitações em saúde, simulações e certificação conforme cada curso.";
const indexar = pronto();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  alternates: { canonical: ROTA },
  robots: indexar ? { index: true, follow: true } : { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", locale: "pt_BR", url: ROTA, siteName: INSTITUICAO.sigla, title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export const viewport = { themeColor: "#071B40" };

/** Dados estruturados: só o que está confirmado (nome, endereço do site, cursos e WhatsApp). */
function DadosEstruturados() {
  const tel = INSTITUICAO.contatos.whatsapp;
  const json = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: INSTITUICAO.sigla,
    alternateName: INSTITUICAO.nome,
    url: `${SITE_URL}${ROTA}`,
    ...(tel ? { telephone: `+${tel}` } : {}),
    ...(INSTITUICAO.redes.length ? { sameAs: INSTITUICAO.redes.map((r) => r.url) } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Cursos",
      itemListElement: CURSOS_PUBLICADOS.map((c) => ({ "@type": "Course", name: c.titulo, description: c.resumo, provider: { "@type": "Organization", name: INSTITUICAO.sigla } })),
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />;
}

export default function GetespPage() {
  return (
    <>
      <DadosEstruturados />
      <SiteGetesp hojeServidor={diaSP(new Date())} classeFonte={`${archivo.variable} ${inter.variable}`} />
    </>
  );
}
