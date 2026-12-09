import { RestaurantesProposal } from "@/components/proposal-restaurantes/restaurantes-proposal";
import { PROPOSTA_BASE } from "@/components/proposal-restaurantes/config";
import { metadataDe } from "@/components/proposal-restaurantes/og";

/**
 * `/proposta/restaurantes` — modelo principal de prospecção gastronômica (Projeto Criativo 2027).
 * Versões personalizadas: `/proposta/restaurantes/<slug>` (registro em
 * `components/proposal-restaurantes/propostas.ts`).
 */
export const metadata = metadataDe(PROPOSTA_BASE);

export default function RestaurantesProposalPage() {
  return <RestaurantesProposal proposta={PROPOSTA_BASE} />;
}
