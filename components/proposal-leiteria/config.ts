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
 * nunca credenciais). Definir no Vercel (Production + Preview) e fazer um novo deploy:
 *   NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_URL = https://pub-….r2.dev/retrospectiva-grupo-leiteria.mp4
 *   NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_POSTER = https://pub-….r2.dev/retrospectiva-poster.jpg (opcional)
 * (ou colar a URL diretamente abaixo no lugar de `process.env…`).
 * Sem URL, a página mostra a tela de exibição "em preparação" — nunca um vídeo de outro cliente.
 * O MESMO arquivo é o fundo do hero (mudo, em loop, esmaecido) e o filme do player: um único download.
 */
export const RETROSPECTIVA_VIDEO_URL: string | null = urlPublica(process.env.NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_URL);
export const RETROSPECTIVA_POSTER_URL: string | null = urlPublica(process.env.NEXT_PUBLIC_LEITERIA_RETROSPECTIVA_POSTER);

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
    /** Acréscimo operacional do cartão, em pontos-base (1400 = 14%), sobre o total. */
    acrescimoCartaoBp: 1400,
    /** Opções de parcelamento exibidas no simulador. */
    parcelas: [3, 6, 10, 12],
    pix: true,
  },
  avisoPagamento: "Condição de pagamento apresentada para esta proposta, sujeita à confirmação no momento da contratação.",
} as const;

export type PropostaLeiteria = typeof PROPOSTA_LEITERIA;
