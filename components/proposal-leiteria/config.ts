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
    mensagem: "Olá! Gostaríamos de conversar sobre a proposta de posicionamento e marketing para o Grupo Leiteria.",
  },
  investimento: {
    /** Investimento habitual por conta / mês. */
    habitualPorConta: 350_000,
    /** Condição Grupo Leiteria por conta / mês. */
    especialPorConta: 100_000,
    contas: 6,
    meses: 3,
    /**
     * O valor no cartão é a referência; o PIX à vista sai 15% abaixo dele (pontos-base).
     * Interno: o cartão é calculado a partir do PIX (PIX ÷ 0,85) — nenhuma taxa é exibida na página.
     */
    descontoPixBp: 1500,
    /** Parcelamento no cartão, sem juros: de 2x a 12x. */
    parcelasMin: 2,
    parcelasMax: 12,
  },
  avisoPagamento: "Condição de pagamento apresentada para esta proposta, sujeita à confirmação no momento da contratação.",
} as const;

export type PropostaLeiteria = typeof PROPOSTA_LEITERIA;
