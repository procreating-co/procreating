import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import { SiteGetesp } from "@/components/site-getesp/getesp";
import { INSTITUICAO, ROTA, SITE_URL, pronto } from "@/components/site-getesp/dados";
import { diaSP } from "@/components/site-getesp/cronograma";

/**
 * `/site/getesp`: site institucional da GETESP.
 * Regenerada a cada hora para a ordem do cronograma acompanhar a data (São Paulo).
 * Fica fora do Google até existir um canal oficial de contato em `components/site-getesp/dados.ts`.
 */
export const revalidate = 3600;

/** Serifada de acento, carregada só nesta rota (o layout raiz e as outras páginas não mudam). */
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--font-ge-serif", display: "swap" });

const titulo = `${INSTITUICAO.sigla} | Cursos e treinamentos em saúde`;
const descricao = "Cursos e treinamentos práticos em saúde e prevenção. Urgência e emergência, procedimentos e prática clínica.";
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

export default function GetespPage() {
  return <SiteGetesp hojeServidor={diaSP(new Date())} classeFonte={serif.variable} />;
}
