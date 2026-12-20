import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as C from "./conteudo";
import { urlCalendly } from "./agenda";

const DIR = __dirname;
const fontes = fs
  .readdirSync(DIR)
  .filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith(".test.ts"))
  .map((f) => path.join(DIR, f));
const semComentarios = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const codigo = () => fontes.map((f) => [f, semComentarios(fs.readFileSync(f, "utf8"))] as const);

/** Todo texto visível vindo do conteúdo. */
function textos(o: unknown, acc: string[] = []): string[] {
  if (typeof o === "string") acc.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textos(x, acc));
  else if (o && typeof o === "object") Object.values(o).forEach((x) => textos(x, acc));
  return acc;
}
const semFotos = (o: object) => JSON.parse(JSON.stringify(o, (k, v) => (k === "foto" || k === "principal" ? undefined : v)));
const COPY = textos([C.HERO, C.CTA, C.EXPOSICAO, C.TRABALHOS, C.JORNADA, C.ASSINATURA, C.DETALHES, C.ARTISTA, C.HISTORIAS, C.AGENDA, C.FAQ, C.NAV, C.SEO].map(semFotos)).filter((t) => !t.startsWith("/"));

describe("site /site/nicole — reconstrução visual", () => {
  it("rota, title e description do briefing", () => {
    expect(C.MARCA.rota).toBe("/site/nicole");
    expect(C.SEO.titulo).toBe("Nicole Kaspary | Maquiagem para Noivas");
    expect(C.SEO.descricao).toBe("Beleza pensada para seu grande dia. Conheça o trabalho de Nicole Kaspary em maquiagem para noivas e agende sua reunião.");
  });

  it("H1 exatamente como aprovado", () => {
    expect(C.HERO.h1.join(" ")).toBe("Beleza pensada para seu grande dia.");
    expect(C.H1_TEXTO).toBe("Beleza pensada para seu grande dia.");
  });

  it("sem placeholders nem textos provisórios", () => {
    for (const t of COPY) expect(t, t).not.toMatch(/\[|\]|lorem|placeholder|a inserir|provis[óo]ri/i);
  });

  it("tratamento por você (sem tu/teu/tua/contigo)", () => {
    for (const t of COPY) expect(t, t).not.toMatch(/\b(tu|teu|tua|teus|tuas|contigo)\b/i);
  });

  it("sem frases genéricas proibidas", () => {
    for (const t of COPY) expect(t, t).not.toMatch(/realize seus sonhos|princesa|melhor versão|mágica e inesquecível/i);
  });

  it("nunca usa o antigo título em inglês", () => {
    for (const [f, t] of codigo()) expect(t, f).not.toMatch(/selected brides/i);
  });

  it("trabalhos da Nicole: somente fotografias reais", () => {
    const fotos = [...Object.values(C.F), C.RETRATO, ...C.GALERIA, ...C.TRABALHOS.itens.map((t) => t.foto)];
    for (const f of fotos) {
      expect(f.src, f.src).toMatch(/^\/images\/(nicolekaspary\/site|site-nicole\/real)\//);
      expect(fs.existsSync(path.join(DIR, "../../public", f.src)), f.src).toBe(true);
    }
    for (const [f, t] of codigo()) expect(t, f).not.toMatch(/site-nicole\/ia\/|gerada por IA/i);
  });

  it("fotografias editoriais: locais, creditadas, com página da licença e fora da galeria de trabalhos", () => {
    const ed = Object.values(C.E);
    expect(C.CREDITOS_FOTOS).toHaveLength(ed.length);
    for (const f of ed) {
      expect(f.src, f.src).toMatch(/^\/images\/site-nicole\/editorial\//);
      expect(fs.existsSync(path.join(DIR, "../../public", f.src)), f.src).toBe(true);
      expect(f.autor.length, f.id).toBeGreaterThan(1);
      expect(f.pagina, f.id).toMatch(/^https:\/\/unsplash\.com\/photos\/[\w-]{11}$/);
      expect(C.indiceGaleria(f), f.id).toBe(-1);
    }
    expect(C.AVISO_EDITORIAL).toMatch(/Não são trabalhos de Nicole Kaspary/);
  });

  it("toda foto editorial do disco está em uso e creditada", () => {
    const disco = fs.readdirSync(path.join(DIR, "../../public/images/site-nicole/editorial"));
    const usadas = Object.values(C.E).map((f) => path.basename(f.src));
    expect(disco.sort()).toEqual([...usadas].sort());
  });

  it("jornada: 4 capítulos com os títulos aprovados", () => {
    expect(C.JORNADA.etapas.map((e) => e.titulo)).toEqual(["Primeiro, vamos nos conhecer.", "Cada detalhe tem seu lugar.", "Uma beleza pensada para você.", "Chegou o seu momento."]);
  });

  it("títulos compostos em linhas preservam o texto aprovado", () => {
    expect(C.AGENDA.linhas.join(" ")).toBe(C.AGENDA.h2);
    expect(C.ASSINATURA.h2.join(" ")).toBe("No seu grande dia, o mais importante é ser você.");
  });

  it("detalhes: pele, olhar, lábios e acabamento", () => {
    expect(C.DETALHES.itens.map((d) => d.rotulo)).toEqual(["Pele", "Olhar", "Lábios", "Acabamento"]);
  });

  it("todo trabalho real clicável está na visualização ampliada", () => {
    for (const t of C.TRABALHOS.itens) expect(C.indiceGaleria(t.foto), t.foto.id).toBeGreaterThanOrEqual(0);
  });

  it("títulos na Jost da LP (nunca a serif Bodoni Moda)", () => {
    for (const [f, t] of codigo()) expect(t, f).not.toMatch(/Bodoni/i);
    expect(fs.readFileSync(path.join(DIR, "../../app/site/nicole/page.tsx"), "utf8")).toMatch(/Jost\(/);
  });

  it("sem menu no topo", () => {
    expect(fs.existsSync(path.join(DIR, "cabecalho.tsx"))).toBe(false);
    for (const [f, t] of codigo()) expect(t, f).not.toMatch(/sn-cab\b|<header className="sn-cab/);
  });

  it("FAQ com as 5 perguntas", () => {
    expect(C.FAQ.itens).toHaveLength(5);
  });

  it("histórias reais vazias → bloco oculto e numeração ajustada", () => {
    expect(C.HISTORIAS.itens).toHaveLength(0);
    const n = C.numeracao(false);
    expect(["hero", "exposicao", "assinatura", "detalhes", "experiencia", "artista", "agenda", "faq"].map(n)).toEqual(["01", "02", "03", "04", "05", "06", "07", "08"]);
    const m = C.numeracao(true);
    expect([m("historias"), m("agenda"), m("faq")]).toEqual(["07", "08", "09"]);
  });

  it("nenhuma URL do Calendly escrita no código", () => {
    for (const [f, t] of codigo()) expect(t, f).not.toMatch(/(?<!assets\.)calendly\.com\/[a-z0-9]/i);
  });

  it("urlCalendly acrescenta parâmetros sem perder a base", () => {
    const u = new URL(urlCalendly("https://calendly.com/exemplo/reuniao"));
    expect(u.origin + u.pathname).toBe("https://calendly.com/exemplo/reuniao");
    expect(u.searchParams.get("hide_gdpr_banner")).toBe("1");
    expect(u.searchParams.get("primary_color")).toBe("920929");
  });

  it("crédito só no rodapé", () => {
    expect(C.CREDITO).toBe("Developed by Procreating Co.");
    for (const [f, t] of codigo()) expect(t.replace(`export const CREDITO = "${C.CREDITO}";`, ""), f).not.toMatch(/procreating/i);
  });
});
