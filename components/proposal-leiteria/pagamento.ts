import { PROPOSTA_LEITERIA } from "./config";

/**
 * Números da proposta Grupo Leiteria — tudo derivado de `config.ts`, em CENTAVOS inteiros.
 * Modelo: o cartão tem acréscimo operacional FIXO de 14% sobre o total dos serviços
 * (R$ 18.000 → R$ 20.520) e esse total ajustado é dividido em parcelas iguais, sem juros adicionais.
 */

const I = PROPOSTA_LEITERIA.investimento;

/** R$ 1.000 × 6 contas = R$ 6.000 por mês. */
export const MENSAL = I.especialPorConta * I.contas;
/** R$ 6.000 × 3 meses = R$ 18.000 (serviços, antes da taxa do cartão; valor do PIX). */
export const TOTAL_SERVICOS = MENSAL * I.meses;
/** Referência habitual: R$ 3.500 × 6 contas × 3 meses = R$ 63.000. */
export const TOTAL_HABITUAL = I.habitualPorConta * I.contas * I.meses;
/** Acréscimo operacional do cartão: 14% de R$ 18.000 = R$ 2.520. */
export const ACRESCIMO_CARTAO = Math.round((TOTAL_SERVICOS * I.acrescimoCartaoBp) / 10_000);
/** Total no cartão: R$ 20.520. */
export const TOTAL_CARTAO = TOTAL_SERVICOS + ACRESCIMO_CARTAO;
/** Maior número de parcelas oferecido. */
export const MAX_PARCELAS = Math.max(...I.parcelas);

export type Opcao = { id: string; tipo: "pix" | "cartao"; parcelas: number; parcela: number; total: number };

/** Valor de cada parcela (parcelas iguais — o total é sempre exatamente TOTAL_CARTAO). */
export function parcela(n: number) {
  if (!Number.isInteger(n) || n < 1) throw new Error("Número de parcelas inválido.");
  if (TOTAL_CARTAO % n !== 0) throw new Error(`R$ ${TOTAL_CARTAO / 100} não se divide em ${n} parcelas iguais.`);
  return TOTAL_CARTAO / n;
}

export const OPCOES: Opcao[] = [
  ...(I.pix ? [{ id: "pix", tipo: "pix" as const, parcelas: 1, parcela: TOTAL_SERVICOS, total: TOTAL_SERVICOS }] : []),
  ...I.parcelas.map((n) => ({ id: `${n}x`, tipo: "cartao" as const, parcelas: n, parcela: parcela(n), total: parcela(n) * n })),
];

const FORMATO = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
/** Centavos → "R$ 1.710,00" (espaço comum). */
export const brl = (centavos: number) => FORMATO.format(centavos / 100).replace(/\s/g, " ");
/** Centavos → "R$ 1.000" (sem centavos, para títulos). */
export const brlInteiro = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(centavos / 100).replace(/\s/g, " ");

/** Texto da escolha, usado no resumo e na mensagem do WhatsApp. */
export function resumo(o: Opcao) {
  if (o.tipo === "pix") return `${brl(o.total)} à vista no PIX`;
  return `${o.parcelas}x de ${brl(o.parcela)} no cartão, totalizando ${brl(o.total)}`;
}

export function mensagemEscolha(o: Opcao) {
  return `Olá! Gostaríamos de conversar sobre a proposta de posicionamento e marketing para o Grupo Leiteria, na condição de ${resumo(o)}.`;
}
