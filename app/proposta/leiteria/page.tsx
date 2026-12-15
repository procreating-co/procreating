import type { Metadata } from "next";
import { PropostaLeiteria } from "@/components/proposal-leiteria/proposta-leiteria";
import { SITE_URL } from "@/components/proposal-restaurantes/data";

/**
 * `/proposta/leiteria` — Retrospectiva e Projeto de Posicionamento para o Grupo Leiteria. Página one-off,
 * fora do sistema de propostas do ERP. Material comercial enviado diretamente ao cliente: não indexável.
 */
const titulo = "Grupo Leiteria | Retrospectiva e Projeto de Posicionamento — Procreating Co.";
const descricao =
  "Uma retrospectiva da história do Grupo Leiteria e uma proposta de posicionamento, produção audiovisual e comunicação estratégica para suas marcas.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Procreating Co.", url: "/proposta/leiteria", title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export default function LeiteriaProposalPage() {
  return <PropostaLeiteria />;
}
