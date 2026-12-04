import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { BrunaMontenegroLp } from "@/components/lp-brunamontenegro/bruna-montenegro-lp";

/**
 * `/lp/brunamontenegro` — Landing page da advogada Bruna Montenegro (Direito do Trabalho).
 * Fonte Inter carregada via next/font e exposta como `--bruna-sans`, restrita a esta subárvore
 * (não altera fontes globais de outras páginas). Indexável (LP real para SEO/anúncios); ambientes
 * de preview do Vercel já são no-index por padrão.
 */
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--bruna-sans", display: "swap" });

const SITE = (process.env.BRUNA_LANDING_PAGE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://procreating.vercel.app").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Bruna Montenegro | Advocacia Trabalhista",
  description:
    "Bruna Montenegro, advogada com atuação em Direito do Trabalho. Orientação jurídica sobre relações de trabalho, verbas rescisórias e direitos trabalhistas.",
  alternates: { canonical: "/lp/brunamontenegro" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/lp/brunamontenegro",
    siteName: "Bruna Montenegro — Advocacia Trabalhista",
    title: "Bruna Montenegro | Advocacia Trabalhista",
    description:
      "Orientação jurídica sobre relações de trabalho, verbas rescisórias e direitos trabalhistas.",
    images: [{ url: "/lp/bruna-hero.jpg", alt: "Bruna Montenegro, advogada trabalhista" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bruna Montenegro | Advocacia Trabalhista",
    description: "Orientação jurídica sobre relações de trabalho e direitos trabalhistas.",
    images: ["/lp/bruna-hero.jpg"],
  },
};

export default function BrunaMontenegroPage() {
  return (
    <div className={inter.variable}>
      <BrunaMontenegroLp />
    </div>
  );
}
