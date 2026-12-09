import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NOME_TOKEN, PROPOSTA_BASE, criarProposta, feedPublicacoes, rotaDe, totalPublicacoes, usuarioDe, whatsappHref } from "./config";
import { AMADOR, CASES_AUTORAIS, COMPARACAO_PADRAO, IMG, VID } from "./data";
import { PROPOSTAS, propostaPorSlug } from "./propostas";

const publicPath = (src: string) => path.join(process.cwd(), "public", src);
const todas = [PROPOSTA_BASE, ...PROPOSTAS];

describe("proposta restaurantes · coerência da oferta", () => {
  it.each(todas.map((p) => [p.slug ?? "base", p] as const))("%s: Reels + posts = publicações planejadas", (_, p) => {
    const pubs = p.feed.publicacoes;
    expect(pubs).toHaveLength(totalPublicacoes(p.oferta));
    expect(pubs.filter((x) => x.formato === "reel")).toHaveLength(p.oferta.reels);
    expect(pubs.filter((x) => x.formato !== "reel")).toHaveLength(p.oferta.postsCarrosseis);
  });

  it("padrão: 6 Reels + 15 posts = 21 publicações em 30 dias, com 9 dias livres", () => {
    const p = PROPOSTA_BASE;
    expect(totalPublicacoes(p.oferta)).toBe(21);
    const dias = p.feed.publicacoes.map((x) => x.dia);
    expect(new Set(dias).size).toBe(dias.length);
    expect(dias.every((d) => d >= 1 && d <= p.oferta.duracaoDias)).toBe(true);
    expect(p.oferta.duracaoDias - dias.length).toBe(9);
  });

  it("Reels têm vídeo; carrosséis têm 2+ imagens; fotos têm 1 imagem", () => {
    for (const x of PROPOSTA_BASE.feed.publicacoes) {
      if (x.formato === "reel") expect(x.video, x.titulo).toBeDefined();
      if (x.formato === "carrossel") expect(x.imagens.length, x.titulo).toBeGreaterThanOrEqual(2);
      if (x.formato === "foto") expect(x.imagens, x.titulo).toHaveLength(1);
    }
  });

  it("feed mostra as mais recentes primeiro, sem capas repetidas", () => {
    const feed = feedPublicacoes(PROPOSTA_BASE);
    expect(feed).toHaveLength(12);
    expect(feed[0].dia).toBe(30);
    const capas = feed.map((x) => x.imagens[0].src);
    expect(new Set(capas).size).toBe(capas.length);
  });

  it("comparação de posicionamento: grades em pares de 9", () => {
    expect(COMPARACAO_PADRAO.amador).toHaveLength(9);
    expect(COMPARACAO_PADRAO.profissional).toHaveLength(9);
  });
});

describe("proposta restaurantes · personalização", () => {
  const p = criarProposta({ slug: "buffet-vetro", nome: "Buffet Vetro" });

  it("preenche o nome nas mensagens de WhatsApp", () => {
    expect(p.whatsapp.documentario).toBe(
      "Olá! Recebi a proposta criativa para Buffet Vetro e gostaria de conversar sobre a produção do vídeo documental gratuito.",
    );
    expect(p.whatsapp.encerramento).toBe(
      "Olá! Conheci o projeto da Procreating para Buffet Vetro em 2027 e gostaria de conversar sobre a produção do nosso primeiro vídeo documental.",
    );
    expect(p.whatsapp.documentario).not.toContain(NOME_TOKEN);
  });

  it("deriva rota, usuário do feed e metadados", () => {
    expect(rotaDe(p)).toBe("/proposta/restaurantes/buffet-vetro");
    expect(usuarioDe("Nikō Bā")).toBe("nikoba");
    expect(p.feed.usuario).toBe("buffetvetro");
    expect(p.meta.titulo).toContain("Buffet Vetro");
    expect(p.meta.indexavel).toBe(false);
    expect(PROPOSTA_BASE.meta.indexavel).toBe(true);
    expect(rotaDe(PROPOSTA_BASE)).toBe("/proposta/restaurantes");
  });

  it("registro: slugs únicos, resolvíveis e com URL válida", () => {
    const slugs = PROPOSTAS.map((x) => x.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const x of PROPOSTAS) {
      expect(x.slug).toMatch(/^[a-z0-9-]+$/);
      expect(propostaPorSlug(x.slug as string)).toBe(x);
    }
    expect(propostaPorSlug("nao-existe")).toBeNull();
  });

  it("CTAs abrem o WhatsApp oficial com a mensagem pré-preenchida", () => {
    const url = new URL(whatsappHref(p.whatsapp.digits, p.whatsapp.documentario));
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/5551982205917");
    expect(url.searchParams.get("text")).toContain("Buffet Vetro");
  });
});

describe("proposta restaurantes · procedência e assets", () => {
  it("mídias de terceiros nunca são marcadas como autorais; portfólio só autoral", () => {
    for (const v of Object.values(VID)) expect(v.origem).not.toBe("autoral");
    for (const i of [...Object.values(IMG), ...Object.values(AMADOR)]) expect(i.origem).not.toBe("autoral");
    expect(CASES_AUTORAIS.every((c) => c.video.origem === "autoral")).toBe(true);
  });

  it("todos os arquivos locais referenciados existem", () => {
    const locais = todas.flatMap((p) => [
      p.abertura.poster,
      p.abertura.video.src,
      p.documentario.referencia.src,
      ...p.documentario.frames.map((m) => m.src),
      ...p.fotos.map((m) => m.src),
      ...p.feed.publicacoes.flatMap((x) => [...x.imagens.map((m) => m.src), ...(x.video ? [x.video.src] : [])]),
      ...p.frentes.map((f) => f.imagem.src),
      ...p.portfolio.map((c) => c.video.poster),
      ...[...p.comparacao.amador, ...p.comparacao.profissional].flatMap((t) => (t.tipo === "foto" ? [t.midia.src] : [])),
      ...(p.logo ? [p.logo.src] : []),
    ]);
    const extras = [...Object.values(IMG), ...Object.values(AMADOR)].map((m) => m.src);
    for (const src of [...locais, ...extras].filter((s) => s.startsWith("/"))) expect(fs.existsSync(publicPath(src)), src).toBe(true);
  });
});
