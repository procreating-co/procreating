import type { Metadata } from "next";
import { PropostaVerao } from "@/components/proposal-leiteria-verao/proposta-verao";
import { SITE_URL } from "@/components/proposal-restaurantes/data";

/**
 * `/proposta/leiteriaverao`: campanha de lançamento do Grupo Leiteria em Atlântida. Página one-off,
 * independente de `/proposta/leiteria`. Material comercial enviado ao cliente: não indexável.
 */
const titulo = "Grupo Leiteria | O verão começa antes da estreia — Procreating Co.";
const descricao = "Uma campanha audiovisual em três filmes para o lançamento do Grupo Leiteria em Atlântida, no verão 2026–2027.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Procreating Co.", url: "/proposta/leiteriaverao", title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export default function LeiteriaVeraoPage() {
  return <PropostaVerao />;
}
