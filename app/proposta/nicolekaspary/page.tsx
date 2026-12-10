import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { PropostaNicole } from "@/components/proposal-nicolekaspary/proposta-nicole";
import { SITE_URL } from "@/components/proposal-restaurantes/data";

/**
 * `/proposta/nicolekaspary` — Proposta comercial "Projeto de Posicionamento e Estruturação
 * Digital" para Nicole Kaspary. Página one-off, fora do sistema de propostas do ERP
 * (`/propostas/[slug]`). Material enviado diretamente à cliente: não indexável.
 * A serifa (Cormorant Garamond) é só das demonstrações na identidade da Nicole.
 */
const serifa = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-nk-serif", display: "swap" });

const titulo = "Projeto de Posicionamento e Estruturação Digital · Nicole Kaspary · Procreating Co.";
const descricao = "Proposta comercial: 02 sites e 03 vídeos estratégicos para Nicole Kaspary.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Procreating Co.", url: "/proposta/nicolekaspary", title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export default function NicoleProposalPage() {
  return (
    <div className={serifa.variable}>
      <PropostaNicole />
    </div>
  );
}
