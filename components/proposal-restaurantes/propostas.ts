import { criarProposta, type PropostaRestaurante } from "./config";
import { ESTUDOS } from "./estudos";

/** Versão personalizada a partir de um estudo de prospecção (`estudos.ts`). */
const comEstudo = (slug: keyof typeof ESTUDOS & string, nome: string, nomeEmFrase = nome) =>
  criarProposta({
    slug,
    nome,
    nomeEmFrase,
    estudo: ESTUDOS[slug],
    whatsapp: {
      digits: "5551982805917",
      mensagem: `Olá! Recebi a proposta criativa da Procreating para ${nomeEmFrase} e gostaria de conversar sobre o projeto.`,
    },
    meta: {
      titulo: `${nome} · Proposta de posicionamento audiovisual | Procreating Co.`,
      descricao: `Uma proposta de posicionamento e produção audiovisual pensada para ${nomeEmFrase}.`,
      indexavel: false,
    },
  });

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
  // Prospecções personalizadas (dez/2026).
  comEstudo("lebistrot", "Le Bistrot Gourmet", "o Le Bistrot"),
  comEstudo("lunico", "L'unico", "o L'unico"),
  comEstudo("capincho", "Capincho", "o Capincho"),
  comEstudo("peppo", "Peppo Cucina", "o Peppo Cucina"),
  comEstudo("kampeki", "Kampeki Sushi", "o Kampeki Sushi"),
  comEstudo("sushilab", "Sushi Lab", "o Sushi Lab"),
  comEstudo("daikosen", "Daikô Sen", "o Daikô Sen"),
  comEstudo("isoj", "ISOJ Nikkei Sushi Bar", "o ISOJ"),
  comEstudo("laragazza", "La Ragazza", "a La Ragazza"),
  comEstudo("pobrejuan", "Pobre Juan", "o Pobre Juan"),
];

export const propostaPorSlug = (slug: string) => PROPOSTAS.find((p) => p.slug === slug) ?? null;
