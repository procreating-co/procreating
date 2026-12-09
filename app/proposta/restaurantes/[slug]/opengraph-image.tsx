import { OG_SIZE, ogImagem } from "@/components/proposal-restaurantes/og";
import { PROPOSTAS, propostaPorSlug } from "@/components/proposal-restaurantes/propostas";

export const alt = "Procreating Co. — Projeto Criativo";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return PROPOSTAS.map((p) => ({ slug: p.slug as string }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = propostaPorSlug((await params).slug) ?? PROPOSTAS[0];
  return ogImagem(p);
}
