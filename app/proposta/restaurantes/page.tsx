import type { Metadata } from "next";
import { RestaurantesProposal } from "@/components/proposal-restaurantes/restaurantes-proposal";
import { ROTA, SITE_URL } from "@/components/proposal-restaurantes/data";

/**
 * `/proposta/restaurantes` — proposta comercial da Procreating Co. para gastronomia.
 * Diferente das propostas one-off por cliente (nikoba, urbancompany), esta é reutilizável e
 * pensada para prospecção (WhatsApp/reunião). Conteúdo editável em
 * `components/proposal-restaurantes/data.ts`.
 */
const titulo = "Produção Audiovisual para Restaurantes | Procreating Co.";
const descricao =
  "Produção audiovisual, fotografia e planejamento de conteúdo para restaurantes que desejam construir uma presença digital à altura da sua experiência.";

export const metadata: Metadata = {
  // Absoluto aqui (o layout raiz usa NEXT_PUBLIC_SITE_URL, que pode cair em localhost) para a
  // prévia do WhatsApp sempre apontar para a imagem pública.
  metadataBase: new URL(SITE_URL),
  title: titulo,
  description: descricao,
  alternates: { canonical: ROTA },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Procreating Co.",
    url: ROTA,
    title: "Um mês de conteúdo. Uma produção planejada. | Procreating Co.",
    description: descricao,
  },
  twitter: {
    card: "summary_large_image",
    title: titulo,
    description: descricao,
  },
};

export default function RestaurantesProposalPage() {
  return <RestaurantesProposal />;
}
