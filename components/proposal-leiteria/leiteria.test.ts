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
    [2, 2600, 5200, 15600, 1800, 5400, "25,7%", 8, 24],
    [3, 2250, 6750, 20250, 3750, 11250, "35,7%", 12, 36],
    [4, 2000, 8000, 24000, 6000, 18000, "42,9%", 16, 48],
    [5, 1800, 9000, 27000, 8500, 25500, "48,6%", 20, 60],
    [6, 1800, 10800, 32400, 10200, 30600, "48,6%", 24, 72],
    [20, 1800, 36000, 108000, 34000, 102000, "48,6%", 80, 240],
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
    expect(brl(calcularPlano(5).totalCartao)).toBe("R$ 31.764,71");
    expect(brl(parcelar(calcularPlano(5).totalCartao, 12).parcela)).toBe("R$ 2.647,06");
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
        "Investimento mensal: R$ 6.750,00.",
        "Investimento total de 3 meses: R$ 20.250,00.",
        "Entregas: 12 Reels por mês, 36 Reels no contrato.",
        "Economia em três meses: R$ 11.250,00.",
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
    expect(tudo).not.toMatch(/R\$\s?\d|72 vídeos|seis (contas|marcas)/i);
    expect(tudo + ler("marcas.ts")).not.toMatch(/madre/i);
    expect(tudo).not.toMatch(/14\s?%|20\s?%|acr[ée]scimo|taxa operacional/i);
  });

  it("contato, vídeo e marca inicial", () => {
    expect(PROPOSTA_LEITERIA.contato.whatsapp).toBe("5551982805917");
    expect(RETROSPECTIVA_VIDEO_URL).toMatch(/^https:\/\/pub-[a-z0-9]+\.r2\.dev\/.+\.mp4$/);
    expect(MARCAS[0].slug).toBe(PROPOSTA_LEITERIA.marcaInicial);
  });

  it("cinco marcas atuais (sem Madre), com três linhas editoriais e foto local cada", () => {
    expect(MARCAS.map((m) => m.nome)).toEqual(["Espaço Leiteria", "Buteco do Leite", "Leiteria Churrascada", "Ferro Xiseria", "Ferradura Pizzaria"]);
    for (const m of MARCAS) {
      expect(m.editoriais).toHaveLength(3);
      expect(fs.existsSync(path.join(__dirname, "../../public", m.midia!.src))).toBe(true);
    }
  });
});
