/**
 * Simulação de pagamento — aritmética em CENTAVOS inteiros (sem ponto flutuante nos valores).
 *
 * A taxa do cartão incide sobre o valor BRUTO da cobrança. Para a Procreating receber o líquido
 * com repasse integral da taxa:  bruto = líquido / (1 − taxa), arredondado PARA CIMA no centavo.
 * (Usar líquido × (1 + taxa) não preserva o líquido.)
 *
 * Arredondamento (`arredondamento`):
 *  - "parcela" (padrão, proposta GETESP): parcelas iguais — a parcela é o bruto ÷ n arredondado
 *    PARA CIMA no centavo, e o total cobrado = parcela × n.
 *  - "total" (proposta Nicole Kaspary): o total é o bruto arredondado para cima; as parcelas
 *    dividem esse total e os centavos restantes vão nas primeiras (soma = total).
 */

export type Arredondamento = "parcela" | "total";

export type Modalidade = "pix" | "cartao" | "combinado";

export type Simulacao = {
  modalidade: Modalidade;
  /** Valor da proposta (líquido a receber). */
  base: number;
  entradaPix: number;
  /** Parte (líquida) que vai para o cartão. */
  saldoLiquido: number;
  parcelas: number;
  /** Valor bruto cobrado no cartão (0 quando não há cartão). */
  brutoCartao: number;
  /** Valor de cada parcela (todas iguais). */
  valoresParcelas: number[];
  /** Valor da parcela. */
  parcelaAprox: number;
  acrescimo: number;
  totalCliente: number;
  /** `true` quando, na prática, tudo é pago via PIX (sem cartão). */
  soPix: boolean;
};

/** ⌈a / b⌉ para inteiros positivos, sem erro de ponto flutuante. */
export function divisaoParaCima(a: number, b: number) {
  const q = Math.floor(a / b);
  return q * b < a ? q + 1 : q;
}

/** Bruto a cobrar no cartão para receber `liquido` (centavos) com taxa `pontosBase` (399 = 3,99%). */
export function brutoParaLiquido(liquido: number, pontosBase: number) {
  if (liquido <= 0) return 0;
  if (!Number.isInteger(liquido) || !Number.isInteger(pontosBase) || pontosBase < 0 || pontosBase >= 10_000) {
    throw new Error("Valores inválidos para o cálculo do cartão.");
  }
  return divisaoParaCima(liquido * 10_000, 10_000 - pontosBase);
}

/** Divide `total` em `n` parcelas inteiras cuja soma é exatamente `total`. */
export function dividirParcelas(total: number, n: number) {
  const base = Math.floor(total / n);
  const resto = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < resto ? 1 : 0));
}

export function simular({
  modalidade,
  base,
  parcelas,
  entradaPix = 0,
  taxas,
  arredondamento = "parcela",
}: {
  modalidade: Modalidade;
  base: number;
  parcelas: number;
  entradaPix?: number;
  taxas: Record<number, number>;
  arredondamento?: Arredondamento;
}): Simulacao {
  const entrada = modalidade === "pix" ? base : modalidade === "cartao" ? 0 : Math.min(Math.max(0, Math.round(entradaPix)), base);
  const saldoLiquido = base - entrada;
  const soPix = saldoLiquido === 0;
  const n = soPix ? 0 : parcelas;
  const taxa = taxas[n];
  if (!soPix && taxa === undefined) throw new Error(`Sem taxa para ${parcelas}x.`);
  const minimo = soPix ? 0 : brutoParaLiquido(saldoLiquido, taxa);
  const porParcela = arredondamento === "parcela";
  const parcela = soPix ? 0 : porParcela ? divisaoParaCima(minimo, n) : Math.round(minimo / n);
  const brutoCartao = porParcela ? parcela * n : minimo;
  const totalCliente = entrada + brutoCartao;
  return {
    modalidade,
    base,
    entradaPix: entrada,
    saldoLiquido,
    parcelas: n,
    brutoCartao,
    valoresParcelas: soPix ? [] : porParcela ? Array.from({ length: n }, () => parcela) : dividirParcelas(brutoCartao, n),
    parcelaAprox: parcela,
    acrescimo: totalCliente - base,
    totalCliente,
    soPix,
  };
}

/**
 * Lê um valor digitado em reais ("1.500", "1.500,50", "1500.5", "R$ 200") e devolve centavos.
 * `null` = vazio; `NaN` = inválido (letras, negativo, formato estranho).
 */
export function lerReais(texto: string): number | null {
  const t = texto.replace(/R\$|\s| /g, "");
  if (t === "") return null;
  if (!/^[\d.,]+$/.test(t)) return Number.NaN;
  let normal: string;
  if (t.includes(",")) {
    // pt-BR: pontos são milhar, vírgula é decimal
    if (t.indexOf(",") !== t.lastIndexOf(",")) return Number.NaN;
    normal = t.replace(/\./g, "").replace(",", ".");
  } else {
    const pontos = t.split(".").length - 1;
    // "1.500" / "1.500.000" = milhar; "1500.5" / "1500.50" = decimal
    normal = pontos === 1 && /\.\d{1,2}$/.test(t) ? t : t.replace(/\./g, "");
  }
  if (!/^\d+(\.\d+)?$/.test(normal)) return Number.NaN;
  const [inteiro, frac = ""] = normal.split(".");
  const centavos = Number(inteiro) * 100 + Math.round(Number(`0.${frac || "0"}`) * 100);
  return Number.isSafeInteger(centavos) ? centavos : Number.NaN;
}

/** Resumo da escolha, no formato "quero fechar por…" (usado no botão e na mensagem do WhatsApp). */
export function resumoFechamento(s: Simulacao) {
  if (s.soPix) return `por ${brl(s.base)} à vista no PIX`;
  const aprox = new Set(s.valoresParcelas).size > 1 ? "aproximadamente " : "";
  const cartao = `${s.parcelas}x de ${aprox}${brl(s.parcelaAprox)} no cartão`;
  if (s.entradaPix === 0) return `em ${cartao}, totalizando ${brl(s.totalCliente)}`;
  return `com entrada de ${brl(s.entradaPix)} no PIX + ${cartao}, totalizando ${brl(s.totalCliente)}`;
}

/** Mensagem enviada ao WhatsApp ao escolher a condição. */
export function mensagemFechamento(s: Simulacao, destinatario: string, projeto: string) {
  return `Olá, ${destinatario}! Quero fechar o ${projeto} ${resumoFechamento(s)}.`;
}

const FORMATO_BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Centavos → "R$ 3.825,00" (espaço comum, para caber em mensagens de texto). */
export const brl = (centavos: number) => FORMATO_BRL.format(centavos / 100).replace(/ /g, " ");

/** Centavos → "3.825,00" (para o campo de entrada). */
export const reaisSemSimbolo = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
