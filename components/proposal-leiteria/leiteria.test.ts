import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PROPOSTA_LEITERIA, RETROSPECTIVA_VIDEO_URL } from "./config";
import { ACRESCIMO_CARTAO, MENSAL, OPCOES, TOTAL_CARTAO, TOTAL_HABITUAL, TOTAL_SERVICOS, brl, mensagemEscolha, parcela } from "./pagamento";
import { MARCAS } from "./marcas";

describe("proposta Grupo Leiteria — valores", () => {
  it("condição por conta e consolidado", () => {
    expect(PROPOSTA_LEITERIA.investimento.habitualPorConta).toBe(350_000);
    expect(PROPOSTA_LEITERIA.investimento.especialPorConta).toBe(100_000);
    expect(MENSAL).toBe(600_000);
    expect(TOTAL_SERVICOS).toBe(1_800_000);
    expect(TOTAL_HABITUAL).toBe(6_300_000);
  });

  it("cartão: 14% sobre R$ 18.000 = R$ 2.520 → total R$ 20.520", () => {
    expect(ACRESCIMO_CARTAO).toBe(252_000);
    expect(TOTAL_CARTAO).toBe(2_052_000);
    expect(brl(TOTAL_CARTAO)).toBe("R$ 20.520,00");
  });

  it("parcelas exatas e todas somando R$ 20.520", () => {
    expect(parcela(3)).toBe(684_000);
    expect(parcela(6)).toBe(342_000);
    expect(parcela(10)).toBe(205_200);
    expect(parcela(12)).toBe(171_000);
    for (const o of OPCOES.filter((x) => x.tipo === "cartao")) expect(o.parcela * o.parcelas).toBe(TOTAL_CARTAO);
    expect(brl(parcela(12))).toBe("R$ 1.710,00");
  });

  it("PIX é R$ 18.000 sem taxa", () => {
    const pix = OPCOES.find((o) => o.tipo === "pix")!;
    expect(pix.total).toBe(TOTAL_SERVICOS);
    expect(mensagemEscolha(pix)).toContain("R$ 18.000,00 à vista no PIX");
  });

  it("contato oficial da Procreating", () => {
    expect(PROPOSTA_LEITERIA.contato.whatsapp).toBe("5551982805917");
  });

  it("vídeo da retrospectiva: só URL https configurada (nunca inventada)", () => {
    expect(RETROSPECTIVA_VIDEO_URL === null || RETROSPECTIVA_VIDEO_URL.startsWith("https://")).toBe(true);
    const src = fs.readFileSync(path.join(__dirname, "config.ts"), "utf8");
    expect(src).not.toMatch(/https:\/\/pub-[a-z0-9]+\.r2\.dev/);
  });

  it("seis marcas, com três linhas editoriais cada", () => {
    expect(MARCAS.map((m) => m.nome)).toEqual(["Espaço Leiteria", "Buteco do Leite", "Leiteria Churrascada", "Madre Restaurante", "Ferro Xiseria", "Ferradura Pizzaria"]);
    for (const m of MARCAS) expect(m.editoriais).toHaveLength(3);
  });
});
