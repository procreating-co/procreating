import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CASES_AUTORAIS,
  CASES_GASTRONOMIA,
  FEED_QTD,
  FRENTES,
  HERO,
  IMG,
  INVESTIMENTO,
  OFERTA,
  PUBLICACOES,
  VID,
  feedPublicacoes,
  totalPublicacoes,
  whatsappHref,
} from "./data";

const publicPath = (src: string) => path.join(process.cwd(), "public", src);

describe("proposta restaurantes · coerência da oferta", () => {
  it("6 Reels + 15 publicações fotográficas = 21 publicações planejadas", () => {
    expect(totalPublicacoes()).toBe(21);
    expect(PUBLICACOES).toHaveLength(totalPublicacoes());
    expect(PUBLICACOES.filter((p) => p.formato === "reel")).toHaveLength(OFERTA.reels);
    expect(PUBLICACOES.filter((p) => p.formato !== "reel")).toHaveLength(OFERTA.publicacoesFotograficas);
  });

  it("calendário de 30 dias com 9 dias sem publicação e no máximo uma publicação por dia", () => {
    const dias = PUBLICACOES.map((p) => p.dia);
    expect(new Set(dias).size).toBe(dias.length);
    expect(dias.every((d) => d >= 1 && d <= OFERTA.duracaoDias)).toBe(true);
    expect(OFERTA.duracaoDias - dias.length).toBe(9);
  });

  it("Reels têm vídeo; carrosséis têm 2+ imagens; fotos têm 1 imagem", () => {
    for (const p of PUBLICACOES) {
      if (p.formato === "reel") expect(p.video, p.titulo).toBeDefined();
      if (p.formato === "carrossel") expect(p.imagens.length, p.titulo).toBeGreaterThanOrEqual(2);
      if (p.formato === "foto") expect(p.imagens, p.titulo).toHaveLength(1);
    }
  });

  it("o feed mostra as publicações mais recentes, sem capas repetidas", () => {
    const feed = feedPublicacoes();
    expect(feed).toHaveLength(FEED_QTD);
    expect(feed[0].dia).toBe(Math.max(...PUBLICACOES.map((p) => p.dia)));
    const capas = feed.map((p) => p.imagens[0].src);
    expect(new Set(capas).size).toBe(capas.length);
  });

  it("cinco frentes criativas, cada uma com imagem e vídeo", () => {
    expect(FRENTES).toHaveLength(5);
    for (const f of FRENTES) {
      expect(f.imagem.src).toBeTruthy();
      expect(f.video.src).toBeTruthy();
    }
  });

  it("investimento permanece oculto sem valor aprovado", () => {
    expect(INVESTIMENTO).toBeNull();
  });

  it("não há case gastronômico inventado; cases exibidos são autorais", () => {
    expect(CASES_GASTRONOMIA).toHaveLength(0);
    expect(CASES_AUTORAIS.every((c) => c.video.origem === "autoral")).toBe(true);
  });

  it("mídias de terceiros nunca são marcadas como autorais", () => {
    for (const v of Object.values(VID)) expect(v.origem).not.toBe("autoral");
    for (const i of Object.values(IMG)) expect(i.origem).not.toBe("autoral");
  });

  it("todos os arquivos locais referenciados existem", () => {
    const locais = [
      ...Object.values(IMG).map((i) => i.src),
      ...Object.values(VID).flatMap((v) => [v.src, v.poster]),
      HERO.poster,
      ...CASES_AUTORAIS.map((c) => c.video.poster),
    ].filter((s) => s.startsWith("/"));
    for (const src of locais) expect(fs.existsSync(publicPath(src)), src).toBe(true);
  });

  it("CTA abre o WhatsApp oficial com a mensagem pré-preenchida", () => {
    const url = new URL(whatsappHref());
    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/5551982205917");
    expect(url.searchParams.get("text")).toContain("Conheci a proposta da Procreating para restaurantes");
  });
});
