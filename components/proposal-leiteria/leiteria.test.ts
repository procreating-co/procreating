import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PROPOSTA_LEITERIA, RETROSPECTIVA_VIDEO_URL } from "./config";
import { ECONOMIA_PIX, MENSAL, OPCOES, TOTAL_CARTAO, TOTAL_HABITUAL, TOTAL_PIX, brl, mensagemEscolha, parcela } from "./pagamento";
import { MARCAS } from "./marcas";

describe("proposta Grupo Leiteria — valores", () => {
  it("condição por conta e consolidado", () => {
    expect(PROPOSTA_LEITERIA.investimento.habitualPorConta).toBe(350_000);
    expect(PROPOSTA_LEITERIA.investimento.especialPorConta).toBe(100_000);
    expect(MENSAL).toBe(600_000);
    expect(TOTAL_PIX).toBe(1_800_000);
    expect(TOTAL_HABITUAL).toBe(6_300_000);
  });

  it("PIX R$ 18.000 é 15% abaixo do valor no cartão (R$ 21.176,47)", () => {
    expect(brl(TOTAL_CARTAO)).toBe("R$ 21.176,47");
    expect(Math.abs(TOTAL_PIX / TOTAL_CARTAO - 0.85)).toBeLessThan(0.00001);
    expect(brl(ECONOMIA_PIX)).toBe("R$ 3.176,47");
  });

  it("cartão de 2x a 12x sem juros, parcelas cobrindo o total", () => {
    const cartoes = OPCOES.filter((o) => o.tipo === "cartao");
    expect(cartoes.map((o) => o.parcelas)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const o of cartoes) {
      expect(o.parcela * o.parcelas).toBeGreaterThanOrEqual(TOTAL_CARTAO);
      expect(o.parcela * o.parcelas - TOTAL_CARTAO).toBeLessThan(o.parcelas);
    }
    expect(brl(parcela(12))).toBe("R$ 1.764,71");
    expect(() => parcela(13)).toThrow();
  });

  it("nenhuma taxa ou acréscimo aparece no texto da página", () => {
    const pagina = fs.readFileSync(path.join(__dirname, "proposta-leiteria.tsx"), "utf8");
    expect(pagina).not.toMatch(/14\s?%|20\s?%|acr[ée]scimo|taxa operacional/i);
    const pix = OPCOES[0];
    expect(mensagemEscolha(pix)).toContain("R$ 18.000,00 à vista no PIX");
    expect(mensagemEscolha(OPCOES.at(-1)!)).not.toMatch(/taxa|acr[ée]scimo/i);
  });

  it("contato oficial da Procreating", () => {
    expect(PROPOSTA_LEITERIA.contato.whatsapp).toBe("5551982805917");
  });

  it("vídeo da retrospectiva: URL https pública do R2", () => {
    expect(RETROSPECTIVA_VIDEO_URL).toMatch(/^https:\/\/pub-[a-z0-9]+\.r2\.dev\/.+\.mp4$/);
  });

  it("seis marcas, com três linhas editoriais e foto local cada", () => {
    expect(MARCAS.map((m) => m.nome)).toEqual(["Espaço Leiteria", "Buteco do Leite", "Leiteria Churrascada", "Madre Restaurante", "Ferro Xiseria", "Ferradura Pizzaria"]);
    for (const m of MARCAS) {
      expect(m.editoriais).toHaveLength(3);
      expect(m.midia).not.toBeNull();
      expect(fs.existsSync(path.join(__dirname, "../../public", m.midia!.src))).toBe(true);
    }
  });
});
