import type { Metadata } from "next";
import { PropostaMarcelo } from "@/components/proposal-marcelogomes/proposta-marcelo";
import { SITE_URL } from "@/components/proposal-restaurantes/data";

/**
 * `/proposta/marcelogomes` — Proposta comercial "Projeto de Posicionamento" para Marcelo Gomes | GETESP. Página one-off, fora do sistema de propostas do ERP (`/propostas/[slug]`).
 * Material comercial enviado diretamente ao cliente: não indexável e fora da navegação pública.
 * (noindex não é controle de acesso — nada confidencial é publicado aqui.)
 */
const titulo = "Projeto de Posicionamento · Marcelo Gomes | GETESP · Procreating Co.";
const descricao = "Proposta comercial: projeto de posicionamento para Marcelo Gomes | GETESP.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Procreating Co.", url: "/proposta/marcelogomes", title: titulo, description: descricao },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export default function MarceloProposalPage() {
  return <PropostaMarcelo />;
}
