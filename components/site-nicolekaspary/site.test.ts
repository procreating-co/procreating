import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CALENDLY_URL, DEPOIMENTOS, HERO, HERO_VIDEO, MARCA, PORTFOLIO, SERVICOS, SEO } from "./content";

const DIR = __dirname;
const ROTA = path.join(DIR, "../../app/clientes/nicolekaspary");
const arquivos = (d: string): string[] =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? arquivos(path.join(d, e.name)) : [path.join(d, e.name)]));
const fontes = [...arquivos(DIR), ...arquivos(ROTA)].filter((f) => /\.(tsx?|css|svg)$/.test(f) && !f.endsWith(".test.ts"));

describe("site Nicole Kaspary — regras de conteúdo", () => {
  it("mantém a H1 aprovada", () => {
    expect(HERO.h1.join(" ").toUpperCase()).toBe("A EXPRESSÃO MÁXIMA DA TUA BELEZA.");
  });

  it("usa 'Maquiadora de Noivas' como descritor (nunca 'Bridal Beauty')", () => {
    expect(MARCA.descritor).toBe("Maquiadora de Noivas");
    for (const f of fontes) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/bridal beauty/i);
  });

  it("não referencia a agência em nenhum arquivo do site", () => {
    for (const f of fontes) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/procreating/i);
  });

  it("não publica preços, depoimentos ou mídia inventados", () => {
    expect(DEPOIMENTOS).toEqual([]);
    for (const s of SERVICOS.itens) expect(`${s.titulo} ${s.texto} ${s.detalhes.join(" ")}`).not.toMatch(/R\$\s?\d/);
    // Nenhuma fotografia/vídeo de outras clientes: só caminhos do acervo da Nicole (ou reservado).
    for (const f of PORTFOLIO) expect(f.src === null || f.src.includes("nicolekaspary/site")).toBe(true);
    for (const v of [HERO_VIDEO.horizontal, HERO_VIDEO.vertical]) expect(v === null || v.mp4.includes("nicolekaspary/site")).toBe(true);
  });

  it("aceita apenas URL https do calendly.com", () => {
    expect(CALENDLY_URL === null || /^https:\/\/([a-z0-9-]+\.)?calendly\.com\//.test(CALENDLY_URL)).toBe(true);
  });

  it("metadados com título e descrição definidos", () => {
    expect(SEO.titulo).toBe("Nicole Kaspary | Maquiagem para Noivas");
    expect(SEO.descricao.length).toBeGreaterThan(50);
  });
});
