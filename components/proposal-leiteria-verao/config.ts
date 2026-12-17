/**
 * CONFIGURAÇÃO ÚNICA da campanha de lançamento em Atlântida (`/proposta/leiteriaverao`).
 * Página independente de `/proposta/leiteria`: nenhum valor ou regra comercial é compartilhado.
 * Valores monetários em CENTAVOS inteiros.
 */

/**
 * A CONFIRMAR COM O CLIENTE. Enquanto `null`, a página diz "a confirmar" e não cita nenhuma marca.
 * Ao preencher, o roteiro visual do filme 03 e o cronograma passam a exibir o dado.
 */
type Lancamento = {
  /** Nome da operação participante (ou das operações). */
  operacao: string | null;
  /** Data oficial de abertura, já por extenso. */
  abertura: string | null;
};
export const LANCAMENTO: Lancamento = { operacao: null, abertura: null };

export const CAMPANHA = {
  rota: "/proposta/leiteriaverao",
  local: "Atlântida",
  temporada: "Verão 2026–2027",
  /** Captação presencial (ISO, data local). */
  captacao: "2026-12-22",
  investimento: { original: 390_000, especial: 259_000 },
  contato: {
    /** WhatsApp da Procreating: o mesmo das propostas enviadas a clientes. */
    whatsapp: "5551982805917",
    mensagem: "Olá! Gostaria de conversar sobre a campanha de lançamento do Grupo Leiteria em Atlântida.",
  },
} as const;

export const ECONOMIA = CAMPANHA.investimento.original - CAMPANHA.investimento.especial;

/** Valor cheio, sem centavos: "R$ 2.590". */
export const reais = (centavos: number) => `R$\u00a0${Math.round(centavos / 100).toLocaleString("pt-BR")}`;

/** Clipes mudos recortados do filme da retrospectiva (acervo do grupo), sem marca do grupo identificável. */
const clipe = (nome: string) => ({
  src: `/videos/proposta-leiteria-verao/${nome}.mp4`,
  poster: `/images/proposta-leiteria-verao/${nome}.jpg`,
});
export const CLIPES = {
  brasa: clipe("brasa"),
  chapeu: clipe("chapeu"),
  salao: clipe("salao"),
  equipe: clipe("equipe"),
  verao: clipe("verao"),
} as const;
export type NomeClipe = keyof typeof CLIPES;
