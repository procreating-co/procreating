import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { CLIENTE, DOCUMENTO, SEM_RESPOSTA, TITULO, resumo, type Diagnostico } from "./exportar";

/**
 * PDF do diagnóstico na identidade da Procreating: capa preta com o símbolo e o batimento, corpo claro,
 * tipografia da marca. O texto do cliente é quebrado em linhas, nunca cortado.
 */
const [L, A] = [595.28, 841.89];
const MARGEM = 56;
const RECUO = 44;
const PRETO = rgb(0.04, 0.04, 0.04);
const BRANCO = rgb(1, 1, 1);
const CINZA = rgb(0.4, 0.4, 0.4);
const TRACO = rgb(0.82, 0.82, 0.82);
const PASTA = path.join(process.cwd(), "lib/reuniao-estrategica/fontes");

type Fonte = { pdf: PDFFont; tem: (c: number) => boolean };
type Trecho = { texto: string; fonte: PDFFont };

/** Invisíveis (seletores de variação, junções, controles): não têm desenho próprio. */
const invisivel = (c: number) => c < 0x20 || (c >= 0x7f && c < 0xa0) || (c >= 0x200b && c <= 0x200f) || c === 0x2060 || c === 0xfeff || (c >= 0xfe00 && c <= 0xfe0f) || (c >= 0x1f3fb && c <= 0x1f3ff);

export async function emPDF(d: Diagnostico): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`${DOCUMENTO} · ${CLIENTE}`, { showInWindowTitleBar: true });
  doc.setAuthor("Procreating Co.");
  doc.setCreator("Procreating Co.");
  doc.setProducer("Procreating Co.");
  doc.setLanguage("pt-BR");
  const abrir = async (arquivo: string): Promise<Fonte> => {
    const bytes = await readFile(path.join(PASTA, arquivo));
    const glifos = fontkit.create(bytes) as unknown as { hasGlyphForCodePoint: (c: number) => boolean };
    return { pdf: await doc.embedFont(bytes, { features: { liga: false, clig: false, calt: false } }), tem: (c) => glifos.hasGlyphForCodePoint(c) };
  };
  const [regular, media, mono] = await Promise.all(["InstrumentSans-Regular.ttf", "InstrumentSans-Medium.ttf", "JetBrainsMono-Regular.ttf"].map(abrir));
  let semDesenho = false;

  /** Separa o texto pela fonte que tem cada caractere; o que nenhuma tem vira um quadrado sinalizado. */
  const trechos = (texto: string, base: Fonte): Trecho[] => {
    const r: Trecho[] = [];
    for (const ch of texto.normalize("NFC")) {
      const c = ch.codePointAt(0)!;
      if (invisivel(c)) continue;
      let f = base;
      let t = ch;
      if (!base.tem(c)) {
        f = mono;
        if (!mono.tem(c)) [t, semDesenho] = ["□", true];
      }
      const ultimo = r.at(-1);
      if (ultimo?.fonte === f.pdf) ultimo.texto += t;
      else r.push({ texto: t, fonte: f.pdf });
    }
    return r;
  };
  const largura = (texto: string, f: Fonte, corpo: number) => trechos(texto, f).reduce((s, t) => s + t.fonte.widthOfTextAtSize(t.texto, corpo), 0);

  /** Quebra por palavra; palavra maior que a linha (um link longo) quebra por caractere. */
  const linhas = (texto: string, f: Fonte, corpo: number, max: number): string[] =>
    texto.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n").flatMap((paragrafo) => {
      const saida: string[] = [];
      let atual = "";
      for (const parte of paragrafo.split(/(?<= )(?! )/)) {
        if (largura((atual + parte).trimEnd(), f, corpo) <= max) {
          atual += parte;
          continue;
        }
        if (atual) saida.push(atual);
        atual = "";
        if (largura(parte.trimEnd(), f, corpo) <= max) {
          atual = parte;
          continue;
        }
        for (const ch of parte) {
          if (atual && largura(atual + ch, f, corpo) > max) {
            saida.push(atual);
            atual = "";
          }
          atual += ch;
        }
      }
      return [...saida, atual];
    });

  const escrever = (p: PDFPage, texto: string, x: number, y: number, f: Fonte, corpo: number, cor: RGB, entre = 0) => {
    for (const t of trechos(texto, f)) {
      if (entre) {
        for (const ch of t.texto) {
          p.drawText(ch, { x, y, size: corpo, font: t.fonte, color: cor });
          x += t.fonte.widthOfTextAtSize(ch, corpo) + entre;
        }
      } else {
        p.drawText(t.texto, { x, y, size: corpo, font: t.fonte, color: cor });
        x += t.fonte.widthOfTextAtSize(t.texto, corpo);
      }
    }
  };

  /** Símbolo oficial, no mesmo desenho de `components/dashboard/procreating-mark.tsx` (460 × 400). */
  const simbolo = (p: PDFPage, x: number, topo: number, altura: number, cor: RGB, fundo: RGB) => {
    const k = altura / 260;
    const y = topo - altura / 2;
    for (const cx of [20, 78]) p.drawEllipse({ x: x + cx * k, y, xScale: 20 * k, yScale: 130 * k, color: cor });
    p.drawSvgPath("M65 0H195A65 65 0 0 1 260 65V195A65 65 0 0 1 195 260H65A65 65 0 0 1 0 195V65A65 65 0 0 1 65 0Z", { x: x + 150 * k, y: topo, scale: k, color: cor });
    p.drawCircle({ x: x + 280 * k, y, size: 90 * k, color: fundo });
  };

  // ── Capa
  const capa = doc.addPage([L, A]);
  capa.drawRectangle({ x: 0, y: 0, width: L, height: A, color: PRETO });
  simbolo(capa, MARGEM, A - 60, 18, BRANCO, PRETO);
  escrever(capa, "PROCREATING CO.", MARGEM + 40, A - 73, media, 8.5, BRANCO, 2.2);
  ["Projeto de", "Posicionamento", "Digital."].forEach((t, k) => escrever(capa, t, MARGEM - 3, A - 270 - k * 60, regular, 62, BRANCO));
  escrever(capa, CLIENTE, MARGEM, A - 440, regular, 21, BRANCO);
  capa.drawSvgPath("M0 60 H520 L548 60 L566 26 L590 104 L612 8 L634 84 L650 60 H1200", { x: 0, y: A - 520, scale: L / 1200, borderColor: BRANCO, borderWidth: 2.4 });
  escrever(capa, DOCUMENTO.toUpperCase(), MARGEM, 128, mono, 9, BRANCO, 1.6);
  escrever(capa, `Exportado em ${d.data}`, MARGEM, 102, regular, 12, rgb(0.75, 0.75, 0.75));
  escrever(capa, resumo(d), MARGEM, 84, regular, 12, rgb(0.75, 0.75, 0.75));

  // ── Corpo
  const base = 74;
  let p!: PDFPage;
  let y = 0;
  const corrido: PDFPage[] = [];
  const pagina = () => {
    p = doc.addPage([L, A]);
    corrido.push(p);
    simbolo(p, MARGEM, A - 40, 11, PRETO, BRANCO);
    const t = `${DOCUMENTO} · ${CLIENTE}`;
    escrever(p, t, L - MARGEM - largura(t, regular, 8.5), A - 49, regular, 8.5, CINZA);
    y = A - 96;
  };
  const garantir = (altura: number) => {
    if (y - altura < base) pagina();
  };

  for (const s of d.secoes) {
    pagina();
    escrever(p, s.n, MARGEM - 2, y - 34, regular, 46, PRETO);
    y -= 66;
    for (const l of linhas(`${s.titulo}.`, regular, 27, L - 2 * MARGEM)) {
      escrever(p, l, MARGEM - 1, y - 12, regular, 27, PRETO);
      y -= 32;
    }
    y -= 12;
    p.drawLine({ start: { x: MARGEM, y }, end: { x: L - MARGEM, y }, thickness: 1, color: PRETO });
    y -= 30;
    for (const q of s.perguntas) {
      const titulo = linhas(q.texto, media, 13, L - 2 * MARGEM - RECUO);
      garantir(titulo.length * 17 + 42); // a pergunta nunca fica sozinha no fim da página
      escrever(p, q.n, MARGEM, y, mono, 9.5, CINZA);
      for (const l of titulo) {
        escrever(p, l, MARGEM + RECUO, y, media, 13, PRETO);
        y -= 17;
      }
      y -= 6;
      for (const l of linhas(q.resposta ?? SEM_RESPOSTA, regular, 11, L - 2 * MARGEM - RECUO)) {
        garantir(12);
        escrever(p, l, MARGEM + RECUO, y, regular, 11, q.resposta === null ? CINZA : PRETO);
        y -= 16.5;
      }
      y -= 10;
      if (y > base) p.drawLine({ start: { x: MARGEM + RECUO, y }, end: { x: L - MARGEM, y }, thickness: 0.5, color: TRACO });
      y -= 24;
    }
  }
  if (semDesenho) {
    garantir(40);
    for (const l of linhas("O símbolo □ marca emojis ou caracteres que a fonte do PDF não desenha. O texto original está completo nas versões .md e .txt.", regular, 9, L - 2 * MARGEM)) {
      escrever(p, l, MARGEM, y, regular, 9, CINZA);
      y -= 12;
    }
  }
  corrido.forEach((pg, k) => {
    const n = `${k + 1} / ${corrido.length}`;
    escrever(pg, `${TITULO}. Exportado em ${d.data}.`, MARGEM, 38, regular, 8.5, CINZA);
    escrever(pg, n, L - MARGEM - largura(n, mono, 8.5), 38, mono, 8.5, CINZA);
  });
  return doc.save();
}
