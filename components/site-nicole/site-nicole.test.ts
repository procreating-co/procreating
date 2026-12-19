import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ASSINATURA, CASES, CREDITO, FOTOS_REAIS, GALERIA, HISTORIAS, IA, JORNADA, MARCA, RETRATO, indiceGaleria } from "./conteudo";
import { urlCalendly } from "./agenda";

const DIR = __dirname;
const fontes = fs
  .readdirSync(DIR)
  .filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith(".test.ts"))
  .map((f) => path.join(DIR, f));
const semComentarios = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

describe("site /site/nicole", () => {
  it("rota e fase de aprovação", () => {
    expect(MARCA.rota).toBe("/site/nicole");
    expect(MARCA.emAprovacao).toBe(true);
  });

  it("nunca usa o antigo título em inglês do bloco 02", () => {
    for (const f of fontes) expect(semComentarios(fs.readFileSync(f, "utf8")), f).not.toMatch(/selected brides/i);
  });

  it("toda ilustração de IA é marcada e identificada no texto alternativo", () => {
    for (const f of Object.values(IA)) {
      expect(f.ia).toBe(true);
      expect(f.src).toMatch(/^\/images\/site-nicole\/ia\//);
      expect(f.alt).toMatch(/gerada por IA/);
    }
    for (const f of [...Object.values(FOTOS_REAIS), RETRATO]) {
      expect(f.ia).toBe(false);
      expect(f.src).not.toMatch(/\/ia\//);
    }
  });

  it("o retrato da artista e a foto da transição são reais", () => {
    expect(RETRATO.ia).toBe(false);
    expect(GALERIA[0]).toBe(FOTOS_REAIS.noiva);
  });

  it("cases: placeholders, sem vídeo inventado", () => {
    expect(CASES).toHaveLength(3);
    for (const c of CASES) {
      expect(c.titulo).toMatch(/^\[.*\]$/);
      expect(c.video).toBeNull();
      expect(indiceGaleria(c.capa)).toBeGreaterThan(-1);
      expect(indiceGaleria(c.detalhe)).toBeGreaterThan(-1);
    }
  });

  it("jornada com 4 capítulos na ordem do briefing", () => {
    expect(JORNADA.etapas.map((e) => e.nome)).toEqual(["Reunião inicial", "Planejamento", "Definição da beleza", "O grande dia"]);
  });

  it("assinatura tem planos suficientes para o 3D-3", () => {
    expect(ASSINATURA.planos.length).toBeGreaterThanOrEqual(4);
  });

  it("histórias reais vazias (sem depoimentos fictícios)", () => {
    expect(HISTORIAS.itens).toHaveLength(0);
  });

  it("nenhuma URL do Calendly escrita no código", () => {
    for (const f of fontes) expect(semComentarios(fs.readFileSync(f, "utf8")), f).not.toMatch(/(?<!assets\.)calendly\.com\/[a-z0-9]/i);
  });

  it("urlCalendly acrescenta parâmetros sem perder a base", () => {
    const u = new URL(urlCalendly("https://calendly.com/exemplo/reuniao", false));
    expect(u.origin + u.pathname).toBe("https://calendly.com/exemplo/reuniao");
    expect(u.searchParams.get("hide_gdpr_banner")).toBe("1");
    expect(u.searchParams.get("primary_color")).toBe("920929");
  });

  it("crédito só no rodapé", () => {
    expect(CREDITO).toBe("Developed by Procreating Co.");
    for (const f of fontes) {
      const t = semComentarios(fs.readFileSync(f, "utf8")).replace(`export const CREDITO = "${CREDITO}";`, "");
      expect(t, f).not.toMatch(/procreating/i);
    }
  });

  it("as imagens de IA existem no public", () => {
    for (const f of Object.values(IA)) expect(fs.existsSync(path.join(DIR, "../../public", f.src)), f.src).toBe(true);
  });
});
