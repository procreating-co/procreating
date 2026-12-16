import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PROPOSTA_LEITERIA, RETROSPECTIVA_VIDEO_URL } from "./config";
import { MAX_PARCELAS, MIN_PARCELAS, brl, calcularPlano, mensagemPlano, parcelar, pct } from "./pagamento";
import { MARCAS } from "./marcas";

const ler = (f: string) => fs.readFileSync(path.join(__dirname, f), "utf8");

describe("proposta Grupo Leiteria — plano progressivo", () => {
  // [empresas, por empresa, mensal, 3 meses, economia/mês, economia 3 meses, desconto, Reels/mês, Reels 3 meses]
  it.each([
    [1, 3500, 3500, 10500, 0, 0, "0%", 4, 12],
    [2, 2500, 5000, 15000, 2000, 6000, "28,6%", 8, 24],
    [3, 1800, 5400, 16200, 5100, 15300, "48,6%", 12, 36],
    [4, 1400, 5600, 16800, 8400, 25200, "60%", 16, 48],
    [5, 1150, 5750, 17250, 11750, 35250, "67,1%", 20, 60],
    [6, 1000, 6000, 18000, 15000, 45000, "71,4%", 24, 72],
    [7, 1000, 7000, 21000, 17500, 52500, "71,4%", 28, 84],
    [20, 1000, 20000, 60000, 50000, 150000, "71,4%", 80, 240],
  ])("%i empresa(s)", (qtd, unit, mensal, total, ecoMes, ecoTotal, desc, rMes, rTotal) => {
    const p = calcularPlano(qtd);
    expect([p.unitario, p.mensal, p.total, p.economiaMensal, p.economiaTotal].map((v) => v / 100)).toEqual([unit, mensal, total, ecoMes, ecoTotal]);
    expect(pct(p.descontoPct)).toBe(desc);
    expect([p.reelsMes, p.reelsTotal]).toEqual([rMes, rTotal]);
  });

  it("o total mensal sempre cresce ao incluir uma empresa", () => {
    for (let q = 1; q < 30; q++) expect(calcularPlano(q + 1).mensal).toBeGreaterThan(calcularPlano(q).mensal);
    expect(() => calcularPlano(0)).toThrow();
  });

  it("cartão = total ÷ 0,85; parcelas de 2x a 12x somam exatamente o total", () => {
    expect(brl(calcularPlano(6).totalCartao)).toBe("R$ 21.176,47");
    expect(brl(parcelar(calcularPlano(6).totalCartao, 12).parcela)).toBe("R$ 1.764,71");
    for (let q = 1; q <= 12; q++) {
      const { total, totalCartao } = calcularPlano(q);
      expect(totalCartao).toBe(Math.round(total / 0.85));
      for (let n = MIN_PARCELAS; n <= MAX_PARCELAS; n++) {
        const c = parcelar(totalCartao, n);
        expect(c.parcela * (n - 1) + c.ultima).toBe(totalCartao);
        expect(Math.abs(c.ultima - c.parcela)).toBeLessThan(n);
      }
    }
    expect(() => parcelar(100, 13)).toThrow();
  });

  it("mensagem do WhatsApp: três empresas no PIX", () => {
    expect(mensagemPlano({ nomes: ["Espaço Leiteria", "Buteco do Leite", "Leiteria Churrascada"], outras: 0, forma: "pix", parcelas: 12 })).toBe(
      [
        "Olá! Gostaria de conversar sobre a proposta do Grupo Leiteria.",
        "Empresas selecionadas: Espaço Leiteria, Buteco do Leite e Leiteria Churrascada.",
        "Investimento mensal: R$ 5.400,00.",
        "Investimento total de 3 meses: R$ 16.200,00.",
        "Entregas: 12 Reels por mês, 36 Reels no contrato.",
        "Economia em três meses: R$ 15.300,00.",
        "Forma de pagamento: PIX.",
      ].join("\n\n"),
    );
  });

  it("mensagem: uma empresa no cartão (sem economia) e marcas a definir", () => {
    const uma = mensagemPlano({ nomes: ["Espaço Leiteria"], outras: 0, forma: "cartao", parcelas: 12 });
    expect(uma).toContain("Empresa selecionada: Espaço Leiteria.");
    expect(uma).toContain("cartão, 12x de R$ 1.029,41 (total no cartão: R$ 12.352,94)");
    expect(uma).not.toContain("Economia");
    expect(mensagemPlano({ nomes: ["Espaço Leiteria"], outras: 2, forma: "pix", parcelas: 2 })).toContain("Espaço Leiteria e mais duas marcas a definir.");
  });

  it("a página não tem valores comerciais nem quantidades fixas", () => {
    const tudo = ler("proposta-leiteria.tsx") + ler("plano.tsx");
    expect(tudo).not.toMatch(/R\$\s?\d|72 vídeos|seis contas|\b(18|21|45|63)\.000/);
    expect(tudo).not.toMatch(/14\s?%|20\s?%|acr[ée]scimo|taxa operacional/i);
  });

  it("contato, vídeo e marca inicial", () => {
    expect(PROPOSTA_LEITERIA.contato.whatsapp).toBe("5551982805917");
    expect(RETROSPECTIVA_VIDEO_URL).toMatch(/^https:\/\/pub-[a-z0-9]+\.r2\.dev\/.+\.mp4$/);
    expect(MARCAS[0].slug).toBe(PROPOSTA_LEITERIA.marcaInicial);
  });

  it("seis marcas, com três linhas editoriais e foto local cada", () => {
    expect(MARCAS.map((m) => m.nome)).toEqual(["Espaço Leiteria", "Buteco do Leite", "Leiteria Churrascada", "Madre Restaurante", "Ferro Xiseria", "Ferradura Pizzaria"]);
    for (const m of MARCAS) {
      expect(m.editoriais).toHaveLength(3);
      expect(fs.existsSync(path.join(__dirname, "../../public", m.midia!.src))).toBe(true);
    }
  });
});
