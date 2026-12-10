import { describe, expect, it } from "vitest";
import { brl, mensagemFechamento, simular } from "../proposal-marcelogomes/pagamento";
import { PROPOSTA_NICOLE } from "./config";
import { mensagemFormanda, totalMaquiagens, type Evento } from "./formandas";

const { taxasCartao: taxas, investimento, arredondamento } = PROPOSTA_NICOLE;
const base = investimento.valor;
const sim = (o: { modalidade: "pix" | "cartao" | "combinado"; parcelas: number; entradaPix?: number }) =>
  simular({ ...o, base, taxas, arredondamento });

/** Tabela de referência do briefing (R$ 3.500,00 líquidos). [parcela exibida, total]. */
const REFERENCIA: Record<number, [number, number]> = {
  1: [364546, 364546],
  2: [186151, 372301],
  3: [125435, 376304],
  4: [94995, 379981],
  5: [76746, 383730],
  6: [64521, 387126],
  7: [55860, 391018],
  8: [49430, 395436],
  9: [45214, 406930],
  10: [41172, 411717],
  11: [37784, 415628],
  12: [34926, 419112],
};

describe("nicole · configuração", () => {
  it("R$ 3.500,00, sem valor de referência inventado", () => {
    expect(base).toBe(350000);
    expect("referencia" in investimento).toBe(false);
  });
  it("taxas Nu Empresas Link de Pagamento 1x–12x", () => {
    expect(taxas).toEqual({ 1: 399, 2: 599, 3: 699, 4: 789, 5: 879, 6: 959, 7: 1049, 8: 1149, 9: 1399, 10: 1499, 11: 1579, 12: 1649 });
  });
  it("WhatsApp oficial", () => {
    expect(PROPOSTA_NICOLE.contato.whatsapp).toBe("5551982805917");
  });
  it("calendário com 6 etapas, sem datas inventadas", () => {
    expect(PROPOSTA_NICOLE.calendario).toHaveLength(6);
    expect(PROPOSTA_NICOLE.calendario.every((e) => e.data === null)).toBe(true);
  });
});

describe("nicole · cartão (repasse integral)", () => {
  it.each(Object.entries(REFERENCIA))("%sx confere com a tabela de referência", (n, [parcela, total]) => {
    const s = sim({ modalidade: "cartao", parcelas: Number(n) });
    expect(s.totalCliente).toBe(total);
    expect(s.parcelaAprox).toBe(parcela);
    expect(s.acrescimo).toBe(total - base);
    expect(s.valoresParcelas.reduce((a, b) => a + b, 0)).toBe(total);
    expect(Math.max(...s.valoresParcelas) - Math.min(...s.valoresParcelas)).toBeLessThanOrEqual(1);
  });

  it("o líquido nunca fica abaixo de R$ 3.500,00 e o bruto é o mínimo possível", () => {
    for (let n = 1; n <= 12; n++) {
      const s = sim({ modalidade: "cartao", parcelas: n });
      expect(Math.floor((s.brutoCartao * (10000 - taxas[n])) / 10000)).toBeGreaterThanOrEqual(base);
      expect(Math.floor(((s.brutoCartao - 1) * (10000 - taxas[n])) / 10000)).toBeLessThan(base);
    }
  });
});

describe("nicole · PIX e PIX + cartão", () => {
  it("PIX = R$ 3.500,00 sem acréscimo", () => {
    const s = sim({ modalidade: "pix", parcelas: 12 });
    expect(s.totalCliente).toBe(base);
    expect(s.acrescimo).toBe(0);
  });
  it("taxa só sobre o saldo do cartão", () => {
    const s = sim({ modalidade: "combinado", parcelas: 6, entradaPix: 100000 });
    expect(s.saldoLiquido).toBe(250000);
    expect(s.brutoCartao).toBe(Math.ceil((250000 * 10000) / (10000 - 959)));
    expect(s.totalCliente).toBe(100000 + s.brutoCartao);
  });
  it("entrada integral ou maior vira só PIX; negativa vira zero", () => {
    expect(sim({ modalidade: "combinado", parcelas: 3, entradaPix: 999999 }).soPix).toBe(true);
    expect(sim({ modalidade: "combinado", parcelas: 3, entradaPix: -50 }).entradaPix).toBe(0);
  });
});

describe("nicole · mensagem do WhatsApp", () => {
  const msg = (o: Parameters<typeof sim>[0]) => mensagemFechamento(sim(o), "Santiago", PROPOSTA_NICOLE.projeto);
  it("PIX", () => {
    expect(msg({ modalidade: "pix", parcelas: 1 })).toBe(
      "Olá, Santiago! Quero fechar o projeto de desenvolvimento dos dois sites e produção dos três vídeos por R$ 3.500,00 à vista no PIX.",
    );
  });
  it("cartão com parcelas iguais (12x)", () => {
    expect(msg({ modalidade: "cartao", parcelas: 12 })).toBe(
      "Olá, Santiago! Quero fechar o projeto de desenvolvimento dos dois sites e produção dos três vídeos em 12x de R$ 349,26 no cartão, totalizando R$ 4.191,12.",
    );
  });
  it("cartão com centavos distribuídos (2x) diz 'aproximadamente'", () => {
    expect(msg({ modalidade: "cartao", parcelas: 2 })).toBe(
      "Olá, Santiago! Quero fechar o projeto de desenvolvimento dos dois sites e produção dos três vídeos em 2x de aproximadamente R$ 1.861,51 no cartão, totalizando R$ 3.723,01.",
    );
  });
  it("PIX + cartão", () => {
    const m = msg({ modalidade: "combinado", parcelas: 5, entradaPix: 150000 });
    expect(m).toMatch(/^Olá, Santiago! Quero fechar o projeto de desenvolvimento dos dois sites e produção dos três vídeos com entrada de R\$ 1\.500,00 no PIX \+ 5x de /);
    expect(m).toMatch(/totalizando R\$ [\d.]+,\d{2}\.$/);
  });
});

describe("nicole · demonstração de formandas", () => {
  const eventos: Evento[] = [
    { id: 1, data: "", horario: "", servico: "express", cabelo: true },
    { id: 2, data: "2027-03-20", horario: "18:30", servico: "blindada", cabelo: false },
  ];
  it("soma só as maquiagens (exemplo do briefing: R$ 550,00)", () => {
    expect(totalMaquiagens(eventos)).toBe(55000);
  });
  it("evento sem maquiagem não soma", () => {
    expect(totalMaquiagens([...eventos, { id: 3, data: "", horario: "", servico: null, cabelo: true }])).toBe(55000);
  });
  it("mensagem com eventos, cabelo sem valor e aviso de confirmação", () => {
    const m = mensagemFormanda(eventos);
    expect(m).toContain("EVENTO 01\nData: a informar\nMaquiagem Express — R$ 200,00\nInteresse em cabelo: Sim.");
    expect(m).toContain("EVENTO 02\nData: 20/03/2027 · Horário pretendido: 18:30\nPele Blindada — R$ 350,00\nInteresse em cabelo: Não.");
    expect(m).toContain("TOTAL DAS MAQUIAGENS: R$ 550,00");
    expect(m).toContain("Cabelo: valor e disponibilidade a confirmar");
  });
});

describe("empilhamento de valor", () => {
  const integral = PROPOSTA_NICOLE.integral.reduce((t, x) => t + x.valor, 0);
  it("soma R$ 8.600,00 e mantém a base de cálculo em R$ 3.500,00", () => {
    expect(integral).toBe(860_000);
    expect(PROPOSTA_NICOLE.investimento.valor).toBe(350_000);
    expect(brl(integral - PROPOSTA_NICOLE.investimento.valor)).toBe(brl(510_000));
    expect((((integral - 350_000) / integral) * 100).toFixed(1)).toBe("59.3");
  });
  it("o simulador nunca usa o valor integral", () => {
    const s = sim({ modalidade: "pix", parcelas: 1 });
    expect(s.base).toBe(350_000);
    expect(s.totalCliente).toBe(350_000);
  });
});
