import { criarProposta, type PropostaRestaurante } from "./config";

/**
 * Registro das versões personalizadas → `/proposta/restaurantes/<slug>`.
 *
 * Para criar uma proposta nova, adicione uma entrada com `slug` e `nome` e sobrescreva só o que
 * for específico do restaurante (logo, vídeo de abertura, fotos, feed, mensagens…). Rotas fora
 * deste registro respondem 404.
 *
 *   criarProposta({ slug: "buffet-vetro", nome: "Buffet Vetro", logo: { src: "/images/…", alt: "…", origem: "autoral" } })
 */
export const PROPOSTAS: PropostaRestaurante[] = [
  // Versão de demonstração da estrutura (nome fictício; não indexável).
  criarProposta({ slug: "modelo", nome: "Casa Modelo" }),
];

export const propostaPorSlug = (slug: string) => PROPOSTAS.find((p) => p.slug === slug) ?? null;
