import { describe, expect, it } from "vitest";
import { PROPOSTA_MARCELO } from "./config";
import { brl, brutoParaLiquido, dividirParcelas, lerReais, mensagemFechamento, simular } from "./pagamento";

const { taxasCartao: taxas, investimento } = PROPOSTA_MARCELO;
const base = investimento.valor;

/** Tabela "Nubank Link de Pagamento" enviada pela Procreating (R$ 3.825,00 líquidos). [parcela, total]. */
const REFERENCIA: Record<number, [number, number]> = {
  1: [398397, 398397],
  2: [203436, 406872],
  3: [137083, 411249],
  4: [103817, 415268],
  5: [83873, 419365],
  6: [70513, 423078],
  7: [61047, 427329],
  8: [54020, 432160],
  9: [49413, 444717],
  10: [44995, 449950],
  11: [41293, 454223],
  12: [38170, 458040],
};

describe("marcelo · configuração", () => {
  it("valor especial R$ 3.825,00; referência R$ 7.500,00 (redução de 49%, não 50%)", () => {
    expect(base).toBe(382500);
    expect(investimento.referencia).toBe(750000);
    expect(Math.round((1 - base / investimento.referencia) * 100)).toBe(49);
  });

  it("taxas de 1x a 12x, todas entre 0 e 100%", () => {
    expect(Object.keys(taxas).map(Number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const t of Object.values(taxas)) expect(t > 0 && t < 10000).toBe(true);
  });

  it("detalhamento: ainda sem valores, ou soma exatamente o investimento", () => {
    const valores = investimento.detalhamento.map((d) => d.valor);
    if (valores.every((v) => v === null)) return;
    expect(valores.every((v) => typeof v === "number" && v >= 0)).toBe(true);
    expect(valores.reduce<number>((s, v) => s + (v ?? 0), 0)).toBe(base);
  });
});

describe("marcelo · cartão (repasse integral da taxa)", () => {
  it.each(Object.entries(REFERENCIA))("%sx confere com a tabela de referência", (n, [parcela, total]) => {
    const s = simular({ modalidade: "cartao", base, parcelas: Number(n), taxas });
    expect(s.totalCliente).toBe(total);
    expect(s.parcelaAprox).toBe(parcela);
    expect(s.acrescimo).toBe(total - base);
    expect(s.valoresParcelas.reduce((a, b) => a + b, 0)).toBe(total);
  });

  it("o líquido recebido nunca fica abaixo de R$ 3.825,00; parcelas iguais; 1 centavo a menos na parcela não fecha", () => {
    for (let n = 1; n <= 12; n++) {
      const s = simular({ modalidade: "cartao", base, parcelas: n, taxas });
      const liquido = Math.floor((s.brutoCartao * (10000 - taxas[n])) / 10000);
      expect(liquido).toBeGreaterThanOrEqual(base);
      expect(new Set(s.valoresParcelas).size).toBe(1);
      const parcelaMenor = Math.floor((((s.parcelaAprox - 1) * n) * (10000 - taxas[n])) / 10000);
      expect(parcelaMenor).toBeLessThan(base);
    }
  });

  it("não usa líquido × (1 + taxa)", () => {
    expect(brutoParaLiquido(base, 399)).not.toBe(Math.round(base * 1.0399));
  });

  it("parcelas diferem no máximo 1 centavo e somam o total", () => {
    const p = dividirParcelas(427327, 7);
    expect(p.reduce((a, b) => a + b, 0)).toBe(427327);
    expect(Math.max(...p) - Math.min(...p)).toBeLessThanOrEqual(1);
  });
});

describe("marcelo · PIX e PIX + cartão", () => {
  it("PIX: R$ 3.825,00 sem acréscimo", () => {
    const s = simular({ modalidade: "pix", base, parcelas: 1, taxas });
    expect(s.totalCliente).toBe(base);
    expect(s.acrescimo).toBe(0);
    expect(s.soPix).toBe(true);
  });

  it("entrada zero = cartão integral", () => {
    const a = simular({ modalidade: "combinado", base, parcelas: 6, entradaPix: 0, taxas });
    const b = simular({ modalidade: "cartao", base, parcelas: 6, taxas });
    expect(a.totalCliente).toBe(b.totalCliente);
  });

  it("entrada parcial: taxa só sobre a parte do cartão", () => {
    const s = simular({ modalidade: "combinado", base, parcelas: 3, entradaPix: 150000, taxas });
    expect(s.saldoLiquido).toBe(232500);
    expect(s.brutoCartao).toBe(Math.ceil(brutoParaLiquido(232500, 699) / 3) * 3);
    expect(s.totalCliente).toBe(150000 + s.brutoCartao);
    expect(s.acrescimo).toBe(s.totalCliente - base);
    expect(s.parcelaAprox * 3).toBe(s.brutoCartao);
  });

  it("entrada com centavos", () => {
    const s = simular({ modalidade: "combinado", base, parcelas: 2, entradaPix: 100050, taxas });
    expect(s.saldoLiquido).toBe(282450);
    expect(s.totalCliente).toBe(100050 + Math.ceil(brutoParaLiquido(282450, 599) / 2) * 2);
  });

  it("entrada integral (ou maior) = só PIX", () => {
    for (const entradaPix of [base, base + 1, 999999999]) {
      const s = simular({ modalidade: "combinado", base, parcelas: 12, entradaPix, taxas });
      expect(s.soPix).toBe(true);
      expect(s.totalCliente).toBe(base);
      expect(s.acrescimo).toBe(0);
      expect(s.valoresParcelas).toEqual([]);
    }
  });

  it("entrada negativa é tratada como zero no cálculo", () => {
    const s = simular({ modalidade: "combinado", base, parcelas: 4, entradaPix: -500, taxas });
    expect(s.entradaPix).toBe(0);
  });

  it("trocar a quantidade de parcelas recalcula tudo", () => {
    const a = simular({ modalidade: "combinado", base, parcelas: 2, entradaPix: 100000, taxas });
    const b = simular({ modalidade: "combinado", base, parcelas: 12, entradaPix: 100000, taxas });
    expect(b.totalCliente).toBeGreaterThan(a.totalCliente);
    expect(b.parcelaAprox).toBeLessThan(a.parcelaAprox);
  });
});

describe("marcelo · leitura do valor digitado", () => {
  it.each([
    ["", null],
    ["1500", 150000],
    ["1.500", 150000],
    ["1.500,50", 150050],
    ["1500,5", 150050],
    ["1500.50", 150050],
    ["R$ 2.000,00", 200000],
    ["0,99", 99],
    ["3.825,00", 382500],
  ])("%j → %s", (txt, esperado) => {
    expect(lerReais(txt)).toBe(esperado);
  });

  it.each(["-100", "abc", "1,2,3", "12a"])("%j é inválido", (txt) => {
    expect(Number.isNaN(lerReais(txt) as number)).toBe(true);
  });

  it("formata em pt-BR", () => {
    expect(brl(382500)).toBe("R$ 3.825,00");
    expect(brl(41293)).toBe("R$ 412,93");
  });
});

describe("marcelo · mensagem de fechamento (WhatsApp)", () => {
  const msg = (o: Parameters<typeof simular>[0]) => mensagemFechamento(simular(o), "Santiago", PROPOSTA_MARCELO.projeto);
  it("número oficial", () => {
    expect(PROPOSTA_MARCELO.contato.whatsapp).toBe("5551982805917");
  });
  it("PIX", () => {
    expect(msg({ modalidade: "pix", base, parcelas: 1, taxas })).toBe(
      "Olá, Santiago! Quero fechar o Projeto de Posicionamento da GETESP por R$ 3.825,00 à vista no PIX.",
    );
  });
  it("cartão 12x", () => {
    expect(msg({ modalidade: "cartao", base, parcelas: 12, taxas })).toBe(
      "Olá, Santiago! Quero fechar o Projeto de Posicionamento da GETESP em 12x de R$ 381,70 no cartão, totalizando R$ 4.580,40.",
    );
  });
  it("PIX + cartão", () => {
    const s = simular({ modalidade: "combinado", base, parcelas: 6, entradaPix: 200000, taxas });
    expect(mensagemFechamento(s, "Santiago", PROPOSTA_MARCELO.projeto)).toBe(
      `Olá, Santiago! Quero fechar o Projeto de Posicionamento da GETESP com entrada de R$ 2.000,00 no PIX + 6x de ${brl(s.parcelaAprox)} no cartão, totalizando ${brl(s.totalCliente)}.`,
    );
  });
  it("PIX + cartão com entrada zero vira mensagem de cartão", () => {
    expect(msg({ modalidade: "combinado", base, parcelas: 12, entradaPix: 0, taxas })).toBe(
      "Olá, Santiago! Quero fechar o Projeto de Posicionamento da GETESP em 12x de R$ 381,70 no cartão, totalizando R$ 4.580,40.",
    );
  });
});
