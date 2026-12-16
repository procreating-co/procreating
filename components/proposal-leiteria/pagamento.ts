import { PROPOSTA_LEITERIA } from "./config";

/**
 * Cálculo da proposta Grupo Leiteria — fonte única de todos os números da página, em CENTAVOS inteiros.
 * Tudo parte da QUANTIDADE de empresas escolhidas (`calcularPlano`) e da forma de pagamento (`calcularPagamento`).
 * A economia comercial compara serviços com serviços (habitual × contratado), nunca PIX × cartão.
 */

const I = PROPOSTA_LEITERIA.investimento;

export const MESES_CONTRATO = I.meses;
export const REELS_MES = I.reelsPorMes;
export const PRECO_HABITUAL = I.precoPorEmpresa[0];
export const PRECO_PISO = I.precoPorEmpresa[I.precoPorEmpresa.length - 1];
/** Quantidade a partir da qual vale o melhor preço (5). */
export const QTD_PISO = I.precoPorEmpresa.length;
export const DESCONTO_PIX_PCT = I.descontoPixBp / 100;
export const MIN_PARCELAS = I.parcelasMin;
export const MAX_PARCELAS = I.parcelasMax;

/** Preço por empresa / mês para uma quantidade (5 ou mais → piso). */
export function precoUnitario(qtd: number): number {
  if (!Number.isInteger(qtd) || qtd < 1) throw new Error("Quantidade de empresas inválida.");
  return I.precoPorEmpresa[Math.min(qtd, QTD_PISO) - 1];
}

export function calcularPlano(qtd: number) {
  const unitario = precoUnitario(qtd);
  const mensal = qtd * unitario;
  const total = mensal * I.meses;
  const habitualMensal = qtd * PRECO_HABITUAL;
  const economiaMensal = habitualMensal - mensal;
  return {
    qtd,
    unitario,
    mensal,
    /** Serviços nos três meses = valor no PIX. */
    total,
    habitualMensal,
    economiaMensal,
    economiaTotal: economiaMensal * I.meses,
    descontoPct: (1 - unitario / PRECO_HABITUAL) * 100,
    reelsMes: qtd * I.reelsPorMes,
    reelsTotal: qtd * I.reelsPorMes * I.meses,
    totalCartao: Math.round((total * 10_000) / (10_000 - I.descontoPixBp)),
  };
}
export type Plano = ReturnType<typeof calcularPlano>;

export type Forma = "pix" | "cartao";

/** Parcelas iguais arredondadas ao centavo; a última absorve a diferença e a soma é exatamente o total. */
export function parcelar(total: number, n: number) {
  if (!Number.isInteger(n) || n < MIN_PARCELAS || n > MAX_PARCELAS) throw new Error("Número de parcelas fora da condição.");
  const parcela = Math.round(total / n);
  return { n, parcela, ultima: total - parcela * (n - 1) };
}

const FORMATO = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const FORMATO_INTEIRO = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
/** Centavos → "R$ 1.764,71" (espaço comum). */
export const brl = (centavos: number) => FORMATO.format(centavos / 100).replace(/\s/g, " ");
/** Centavos → "R$ 1.000" (sem centavos, para títulos). */
export const brlInteiro = (centavos: number) => FORMATO_INTEIRO.format(centavos / 100).replace(/\s/g, " ");
/** 71.43 → "71,4%"; 60 → "60%". */
export const pct = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

const EXTENSO = ["", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
export const extenso = (n: number) => EXTENSO[n] ?? String(n);
export const empresas = (n: number) => (n === 1 ? "empresa" : "empresas");

/** ["A","B","C"] → "A, B e C". */
export const listar = (nomes: string[]) => (nomes.length < 2 ? nomes.join("") : `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`);

/** Mensagem do WhatsApp: reflete exatamente a seleção e a forma de pagamento. */
export function mensagemPlano({ nomes, outras, forma, parcelas }: { nomes: string[]; outras: number; forma: Forma; parcelas: number }) {
  const p = calcularPlano(nomes.length + outras);
  const lista = outras > 0 ? [...nomes, outras === 1 ? "mais uma marca a definir" : `mais ${extenso(outras)} marcas a definir`] : nomes;
  const c = parcelar(p.totalCartao, parcelas);
  return [
    "Olá! Gostaria de conversar sobre a proposta do Grupo Leiteria.",
    `${p.qtd === 1 ? "Empresa selecionada" : "Empresas selecionadas"}: ${listar(lista)}.`,
    `Investimento mensal: ${brl(p.mensal)}.`,
    `Investimento total de ${I.meses} meses: ${brl(p.total)}.`,
    `Entregas: ${p.reelsMes} Reels por mês, ${p.reelsTotal} Reels no contrato.`,
    ...(p.economiaTotal > 0 ? [`Economia em três meses: ${brl(p.economiaTotal)}.`] : []),
    forma === "pix" ? "Forma de pagamento: PIX." : `Forma de pagamento: cartão, ${c.n}x de ${brl(c.parcela)} (total no cartão: ${brl(p.totalCartao)}).`,
  ].join("\n\n");
}
