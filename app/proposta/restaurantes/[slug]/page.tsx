import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RestaurantesProposal } from "@/components/proposal-restaurantes/restaurantes-proposal";
import { metadataDe } from "@/components/proposal-restaurantes/og";
import { PROPOSTAS, propostaPorSlug } from "@/components/proposal-restaurantes/propostas";

/** `/proposta/restaurantes/<slug>` — versão personalizada. Só existem os slugs do registro. */
export const dynamicParams = false;

export function generateStaticParams() {
  return PROPOSTAS.map((p) => ({ slug: p.slug as string }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = propostaPorSlug((await params).slug);
  return p ? metadataDe(p) : {};
}

export default async function PropostaRestaurantePage({ params }: { params: Promise<{ slug: string }> }) {
  const p = propostaPorSlug((await params).slug);
  if (!p) notFound();
  return <RestaurantesProposal proposta={p} />;
}
