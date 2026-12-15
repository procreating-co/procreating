import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CALENDLY_URL, CREDITO, DEPOIMENTOS, HERO, HERO_VIDEO, MARCA, PLANEJAMENTO, PORTFOLIO, PORTFOLIO_SEQUENCIA, RETRATO, SERVICOS, SEO } from "./content";

const DIR = __dirname;
const ROTA = path.join(DIR, "../../app/clientes/nicolekaspary");
const arquivos = (d: string): string[] =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? arquivos(path.join(d, e.name)) : [path.join(d, e.name)]));
const fontes = [...arquivos(DIR), ...arquivos(ROTA)].filter((f) => /\.(tsx?|css|svg)$/.test(f) && !f.endsWith(".test.ts"));

describe("site Nicole Kaspary — regras de conteúdo", () => {
  it("mantém a H1 aprovada", () => {
    expect(HERO.h1.join(" ")).toBe("A expressão máxima da tua beleza.");
    expect(HERO.sub).toBe("Maquiagem e planejamento de beleza para noivas.");
    expect(SEO.ogTitulo).toBe("A expressão máxima da tua beleza.");
  });

  it("usa 'Maquiadora de Noivas' como descritor (nunca 'Bridal Beauty')", () => {
    expect(MARCA.descritor).toBe("Maquiadora de Noivas");
    for (const f of fontes) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/bridal beauty/i);
  });

  it("cita a agência apenas no crédito do rodapé", () => {
    expect(CREDITO).toBe("Developed by Procreating Co.");
    for (const f of fontes) {
      const t = fs.readFileSync(f, "utf8").replace('export const CREDITO = "Developed by Procreating Co.";', "");
      expect(t, f).not.toMatch(/procreating/i);
    }
  });

  it("tem três serviços e quatro etapas de planejamento", () => {
    expect(SERVICOS.itens.map((s) => s.titulo)).toEqual(["Maquiagem para noivas", "Planejamento de beleza", "Atendimento personalizado"]);
    expect(PLANEJAMENTO.etapas.map((e) => e.titulo)).toEqual(["O primeiro encontro.", "O planejamento.", "A definição.", "O grande dia."]);
  });

  it("não publica preços, depoimentos ou mídia inventados", () => {
    expect(DEPOIMENTOS).toEqual([]);
    for (const s of [...SERVICOS.itens, ...PLANEJAMENTO.etapas]) expect(`${s.titulo} ${s.texto}`).not.toMatch(/R\$\s?\d/);
    // Nenhuma fotografia/vídeo de outras clientes: só o acervo do site da Nicole, e os arquivos existem.
    const pub = path.join(DIR, "../../public");
    for (const src of [...PORTFOLIO.map((f) => f.src), ...PORTFOLIO_SEQUENCIA.map((p) => p.foto.src), ...SERVICOS.itens.map((s) => s.foto.src), ...PLANEJAMENTO.etapas.map((e) => e.foto.src), RETRATO.src, HERO_VIDEO.horizontal.mp4, HERO_VIDEO.vertical.mp4, HERO_VIDEO.horizontal.poster, HERO_VIDEO.vertical.poster]) {
      expect(src).toMatch(/nicolekaspary\/site\//);
      expect(fs.existsSync(path.join(pub, src)), src).toBe(true);
    }
  });

  it("aceita apenas URL https do calendly.com", () => {
    expect(CALENDLY_URL === null || /^https:\/\/([a-z0-9-]+\.)?calendly\.com\//.test(CALENDLY_URL)).toBe(true);
  });

  it("metadados com título e descrição definidos", () => {
    expect(SEO.titulo).toBe("Nicole Kaspary | Maquiagem para Noivas");
    expect(SEO.descricao.length).toBeGreaterThan(50);
  });
});
