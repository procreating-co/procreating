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

/** O que compõe o valor: a soma destes itens é o total que a página calcula e corta. */
export const ITENS = [
  { marca: "+", nome: "Transporte", valor: 50_000 },
  { marca: "06h", nome: "Captação de foto e vídeo", valor: 200_000 },
  { marca: "03", nome: "Vídeos editados", valor: 150_000 },
] as const;

export const CAMPANHA = {
  rota: "/proposta/leiteriaverao",
  local: "Atlântida",
  temporada: "Verão 2026–2027",
  /** Captação presencial (ISO, data local). */
  captacao: "2026-12-22",
  horario: "das 09h às 15h",
  investimento: { original: ITENS.reduce((t, i) => t + i.valor, 0), especial: 259_000 },
  contato: {
    /** WhatsApp da Procreating: o mesmo das propostas enviadas a clientes. */
    whatsapp: "5551982805917",
    mensagem: "Olá! Gostaria de conversar sobre a campanha de lançamento do Grupo Leiteria em Atlântida.",
  },
} as const;

/** Valor cheio, sem centavos: "R$ 2.590". */
export const reais = (centavos: number) => `R$\u00a0${Math.round(centavos / 100).toLocaleString("pt-BR")}`;

/**
 * Referências visuais mudas (brasa, pizza, burger, chopp e praia), de banco de vídeo: Mixkit, "Stock Video
 * Free License" conferida na página de cada clipe. Não são imagens do grupo nem da captação.
 * Ids: fogo 2780, garrafa 8703, palmeira 44499, burger 372, fatia 44002, bar 44540, surfe 1045,
 * pizza 42476, grelha 2777, chopp 8710.
 */
const clipe = (nome: string) => ({
  src: `/videos/proposta-leiteria-verao/${nome}.mp4`,
  poster: `/images/proposta-leiteria-verao/${nome}.jpg`,
});
export const CLIPES = {
  fogo: clipe("fogo"),
  garrafa: clipe("garrafa"),
  palmeira: clipe("palmeira"),
  burger: clipe("burger"),
  fatia: clipe("fatia"),
  bar: clipe("bar"),
  surfe: clipe("surfe"),
  pizza: clipe("pizza"),
  grelha: clipe("grelha"),
  chopp: clipe("chopp"),
} as const;
export type NomeClipe = keyof typeof CLIPES;
