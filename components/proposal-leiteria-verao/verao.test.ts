import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { brl } from "../proposal-leiteria/pagamento";
import { CAMPANHA, CLIPES, ECONOMIA, LANCAMENTO } from "./config";

const fontes = ["config.ts", "sol.tsx", "tela.tsx", "proposta-verao.tsx"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
const rota = path.join(process.cwd(), "app/proposta/leiteriaverao");
const tudo = fontes + fs.readdirSync(rota).map((f) => fs.readFileSync(path.join(rota, f), "utf8")).join("\n");

describe("campanha de verão em Atlântida", () => {
  it("valores e economia", () => {
    expect([CAMPANHA.investimento.original, CAMPANHA.investimento.especial, ECONOMIA].map((v) => brl(v).replace(/\s/g, " "))).toEqual(["R$ 3.990,00", "R$ 2.790,00", "R$ 1.200,00"]);
  });

  it("a captação, 22/12/2026, é uma terça-feira", () => {
    expect(new Date(`${CAMPANHA.captacao}T12:00:00`).getDay()).toBe(2);
  });

  it("nenhuma operação é citada enquanto não houver confirmação", () => {
    if (LANCAMENTO.operacao === null) expect(tudo).not.toMatch(/ferro|xiseria|ferradura|pizzaria|buteco|churrascada/i);
    expect(tudo).not.toMatch(/madre/i);
  });

  it("sem parcelas, percentuais ou informações internas", () => {
    expect(fontes).not.toMatch(/sem juros|\d+x de|deslocamento|margem de lucro|terceiriz|freelanc/i);
  });

  it("todos os clipes e pôsteres existem e são leves", () => {
    let total = 0;
    for (const c of Object.values(CLIPES)) {
      expect(fs.existsSync(path.join(process.cwd(), "public", c.poster))).toBe(true);
      total += fs.statSync(path.join(process.cwd(), "public", c.src)).size;
    }
    expect(total).toBeLessThan(1_500_000);
  });
});
