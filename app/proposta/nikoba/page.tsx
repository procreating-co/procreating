import type { Metadata } from "next";
import { NikobaProposal } from "@/components/proposal-nikoba/nikoba-proposal";

/**
 * `/proposta/nikoba` — Projeto Audiovisual da Procreating Co. para o Nikō Bā (Parte I).
 * Página one-off (mesma arquitetura da `urbancompany`/`formaturasv`), conteúdo e vídeos adaptados
 * da apresentação do cliente e design do documento "NIKŌ BĀ · Parte I". Não indexável — é
 * material comercial enviado ao cliente.
 */
export const metadata: Metadata = {
  title: "Projeto Audiovisual · Nikō Bā | Procreating Co.",
  description: "Projeto audiovisual da Procreating Co. para o Nikō Bā — captação, referências e planejamento (Parte I).",
  robots: { index: false, follow: false },
};

export default function NikobaProposalPage() {
  return <NikobaProposal />;
}
