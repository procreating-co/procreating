import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AGENDAMENTO_PROCREATING,
  NOME_TOKEN,
  PROPOSTA_BASE,
  criarProposta,
  feedPublicacoes,
  rotaDe,
  totalPublicacoes,
  usuarioDe,
  valorReferencia,
  whatsappHref,
} from "./config";
import { AMADOR, COMPARACAO_PADRAO, IMG, SLOP, VID } from "./data";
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

  it("comparação de posicionamento: grades em pares de 9; perfil A 100% gerado por IA", () => {
    expect(COMPARACAO_PADRAO.amador).toHaveLength(9);
    expect(COMPARACAO_PADRAO.profissional).toHaveLength(9);
    expect(COMPARACAO_PADRAO.amador.every((t) => t.midia.origem === "ia")).toBe(true);
    expect(COMPARACAO_PADRAO.profissional.some((t) => t.midia.origem === "ia")).toBe(false);
  });
});

describe("proposta restaurantes · investimento", () => {
  const inv = PROPOSTA_BASE.investimento;

  it("pagamento único de R$ 3.500 abaixo da soma das entregas avulsas", () => {
    expect(inv.valor).toBe(3500);
    expect(valorReferencia(inv)).toBeGreaterThan(inv.valor);
  });

  it("parcelamento de 2x a 12x com o total crescendo a cada parcela", () => {
    expect(inv.parcelas.map((p) => p.n)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const totais = inv.parcelas.map((p) => p.valor * p.n);
    expect(totais[0]).toBeGreaterThan(inv.valor);
    for (let i = 1; i < totais.length; i++) expect(totais[i]).toBeGreaterThan(totais[i - 1]);
    expect(inv.parcelas.at(-1)?.valor).toBe(332.88);
  });
});

describe("proposta restaurantes · personalização", () => {
  const p = criarProposta({ slug: "buffet-vetro", nome: "Buffet Vetro" });

  it("preenche o nome na mensagem de WhatsApp; agendamento vai para o Calendly", () => {
    expect(p.whatsapp.mensagem).toBe("Olá! Recebi a proposta criativa da Procreating para Buffet Vetro e gostaria de conversar sobre o projeto.");
    expect(p.whatsapp.mensagem).not.toContain(NOME_TOKEN);
    expect(p.agendamento).toBe(AGENDAMENTO_PROCREATING);
    expect(new URL(p.agendamento).hostname).toBe("calendly.com");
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
    const url = new URL(whatsappHref(p.whatsapp.digits, p.whatsapp.mensagem));
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/5551982205917");
    expect(url.searchParams.get("text")).toContain("Buffet Vetro");
  });
});

describe("proposta restaurantes · procedência e assets", () => {
  it("vídeos e quadros são da Procreating; imagens de IA nunca são marcadas como autorais", () => {
    for (const v of Object.values(VID)) expect(v.origem).toBe("autoral");
    for (const i of [...Object.values(IMG), ...Object.values(AMADOR)]) expect(i.origem).toBe("autoral");
    for (const i of Object.values(SLOP)) expect(i.origem).toBe("ia");
  });

  it("nenhuma menção a gratuidade ou a referência de terceiros nos textos da proposta", () => {
    const dir = path.join(process.cwd(), "components/proposal-restaurantes");
    const fontes = fs.readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts"));
    for (const f of fontes) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      expect(s, f).not.toMatch(/gratuit|R\$ ?0,00|por nossa conta|Referência criativa|não é trabalho da Procreating/i);
    }
  });

  it("todos os arquivos locais referenciados existem", () => {
    const locais = todas.flatMap((p) => [
      p.abertura.poster,
      p.abertura.video.src,
      ...p.fotos.map((m) => m.src),
      ...p.feed.publicacoes.flatMap((x) => [...x.imagens.map((m) => m.src), ...(x.video ? [x.video.src] : [])]),
      ...p.frentes.map((f) => f.imagem.src),
      ...[...p.comparacao.amador, ...p.comparacao.profissional].map((t) => t.midia.src),
      ...(p.logo ? [p.logo.src] : []),
    ]);
    const extras = [...Object.values(IMG), ...Object.values(AMADOR), ...Object.values(SLOP)].map((m) => m.src);
    for (const src of [...locais, ...extras].filter((s) => s.startsWith("/"))) expect(fs.existsSync(publicPath(src)), src).toBe(true);
  });
});
