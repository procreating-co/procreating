import { PROPOSTA_LEITERIA } from "./config";

/**
 * Números da proposta Grupo Leiteria — tudo derivado de `config.ts`, em CENTAVOS inteiros.
 * Modelo: R$ 18.000 é o valor à vista no PIX. O valor no cartão é aquele do qual o PIX fica
 * 15% abaixo (PIX ÷ 0,85 = R$ 21.176,47), parcelável de 2x a 12x sem juros.
 * A página nunca menciona taxa — só "PIX com 15% de desconto sobre o valor no cartão".
 */

const I = PROPOSTA_LEITERIA.investimento;

/** R$ 1.000 × 6 contas = R$ 6.000 por mês. */
export const MENSAL = I.especialPorConta * I.contas;
/** R$ 6.000 × 3 meses = R$ 18.000 — investimento total em serviços, valor à vista no PIX. */
export const TOTAL_SERVICOS = MENSAL * I.meses;
export const TOTAL_PIX = TOTAL_SERVICOS;
/** Referência habitual: R$ 3.500 × 6 contas × 3 meses = R$ 63.000. */
export const TOTAL_HABITUAL = I.habitualPorConta * I.contas * I.meses;
/** Valor no cartão: o PIX é 15% abaixo dele → R$ 21.176,47. */
export const TOTAL_CARTAO = Math.round((TOTAL_PIX * 10_000) / (10_000 - I.descontoPixBp));
/** Economia escolhendo o PIX: R$ 3.176,47. */
export const ECONOMIA_PIX = TOTAL_CARTAO - TOTAL_PIX;
export const DESCONTO_PIX_PCT = I.descontoPixBp / 100;
export const MIN_PARCELAS = I.parcelasMin;
export const MAX_PARCELAS = I.parcelasMax;

export type Opcao = { id: string; tipo: "pix" | "cartao"; parcelas: number; parcela: number; total: number };

/** Parcela fixa sem juros: total no cartão ÷ n, arredondada ao centavo para cima. */
export function parcela(n: number) {
  if (!Number.isInteger(n) || n < MIN_PARCELAS || n > MAX_PARCELAS) throw new Error("Número de parcelas fora da condição.");
  return Math.ceil(TOTAL_CARTAO / n);
}

export const PIX: Opcao = { id: "pix", tipo: "pix", parcelas: 1, parcela: TOTAL_PIX, total: TOTAL_PIX };
export const cartao = (n: number): Opcao => ({ id: `${n}x`, tipo: "cartao", parcelas: n, parcela: parcela(n), total: TOTAL_CARTAO });
export const OPCOES: Opcao[] = [PIX, ...Array.from({ length: MAX_PARCELAS - MIN_PARCELAS + 1 }, (_, k) => cartao(MIN_PARCELAS + k))];

const FORMATO = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
/** Centavos → "R$ 1.764,71" (espaço comum). */
export const brl = (centavos: number) => FORMATO.format(centavos / 100).replace(/\s/g, " ");
/** Centavos → "R$ 1.000" (sem centavos, para títulos). */
export const brlInteiro = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(centavos / 100).replace(/\s/g, " ");

/** Texto da escolha, usado no resumo e na mensagem do WhatsApp. */
export function resumo(o: Opcao) {
  if (o.tipo === "pix") return `${brl(o.total)} à vista no PIX`;
  return `${o.parcelas}x de ${brl(o.parcela)} sem juros no cartão (total ${brl(o.total)})`;
}

export function mensagemEscolha(o: Opcao) {
  return `Olá! Gostaríamos de conversar sobre a proposta de posicionamento e marketing para o Grupo Leiteria, na condição de ${resumo(o)}.`;
}
