/**
 * CONFIGURAÇÃO ÚNICA da proposta Grupo Leiteria (`/proposta/leiteria`).
 * Vídeo, contato e valores moram aqui — a página não tem nenhum desses dados espalhado.
 * Valores monetários em CENTAVOS inteiros. O cálculo fica em `pagamento.ts`.
 */

/** Aceita apenas URL https (ex.: domínio público do Cloudflare R2 `pub-….r2.dev`). */
function urlPublica(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/**
 * RETROSPECTIVA — vídeo principal da página, hospedado no Cloudflare R2 (URL PÚBLICA do objeto,
 * nunca credenciais). A variável de ambiente, se definida, tem prioridade:
 *   NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_URL / NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_POSTER
 * O MESMO arquivo é o fundo do hero (mudo, esmaecido) e o filme do player: um único download.
 * Obs.: o nome do objeto tem "ç" — a URL usa a forma codificada (NFC) do nome.
 */
const R2_PUBLICO = "https://pub-8c331f12dd7541d8b9857ef33c481b7d.r2.dev";
export const RETROSPECTIVA_VIDEO_URL: string | null =
  urlPublica(process.env.NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_URL) ?? `${R2_PUBLICO}/Espa%C3%A7o%20Leiteria%20-%20Retrospectiva%20esse.mp4`;
/** Quadro do próprio filme (0:40), servido pelo site. */
export const RETROSPECTIVA_POSTER_URL: string | null =
  urlPublica(process.env.NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_POSTER) ?? "/images/proposta-leiteria/retrospectiva-poster.jpg";

export const PROPOSTA_LEITERIA = {
  rota: "/proposta/leiteria",
  ano: 2026,
  retrospectiva: {
    url: RETROSPECTIVA_VIDEO_URL,
    poster: RETROSPECTIVA_POSTER_URL,
    /** Descrição textual (alternativa ao vídeo). */
    descricao: "Filme de retrospectiva da história do Grupo Leiteria, produzido pela Procreating Co.",
  },
  contato: {
    /** WhatsApp oficial da Procreating (+55 51 98280-5917) — o mesmo das propostas existentes. */
    whatsapp: "5551982805917",
  },
  investimento: {
    /**
     * Preço por empresa / mês conforme a quantidade de empresas no contrato (posição 0 = 1 empresa).
     * A última faixa é o piso: vale para 6, 7, 8… empresas, sem limite máximo.
     * A primeira faixa é o investimento habitual, referência de toda a economia exibida.
     */
    precoPorEmpresa: [350_000, 250_000, 180_000, 140_000, 115_000, 100_000],
    meses: 3,
    /** 01 Reels por semana para CADA empresa: base comercial de quatro por mês. */
    reelsPorMes: 4,
    /** O PIX (total dos serviços) fica 15% abaixo do total no cartão, em pontos-base: cartão = PIX ÷ 0,85. */
    descontoPixBp: 1500,
    /** Parcelamento no cartão: de 2x a 12x. */
    parcelasMin: 2,
    parcelasMax: 12,
  },
  /** Marca inicial e obrigatória da simulação (slug em `marcas.ts`). */
  marcaInicial: "leiteria",
  avisoPagamento: "Condição de pagamento apresentada para esta proposta, sujeita à confirmação no momento da contratação.",
} as const;

export type PropostaLeiteria = typeof PROPOSTA_LEITERIA;
