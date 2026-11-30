/**
 * Geração da minuta preenchida do Nikō Bā (client-side, via pdf-lib).
 * Compartilhado entre a página da minuta (`/proposta/nikoba/minuta`) e o mapa de ação da
 * proposta principal — ambos geram/baixam o mesmo contrato preenchido com os dados do cliente.
 *
 * Só usa APIs de navegador dentro das funções (nunca no topo do módulo), então é seguro importar
 * em componentes client sem quebrar o SSR.
 */

export const MINUTA_PDF_URL = "/docs/nikoba/minuta-niko-ba.pdf";
export const MINUTA_APROVADA_KEY = "nikoba-minuta-aprovada";
export const MINUTA_DADOS_KEY = "nikoba-minuta-dados";

export type MinutaDados = {
  nome: string;
  doc: string;
  endereco: string;
  email: string;
  repNome: string;
  repCpf: string;
};

export const MINUTA_DADOS_VAZIO: MinutaDados = { nome: "", doc: "", endereco: "", email: "", repNome: "", repCpf: "" };

// A fonte padrão do PDF só cobre Latin-1 (WinAnsi); mácrons (ō/ā) viram o/a.
export function sanitizeMinuta(s: string): string {
  return String(s)
    .normalize("NFC")
    .replace(/[ŌŎ]/g, "O")
    .replace(/[ōŏ]/g, "o")
    .replace(/[ĀĂ]/g, "A")
    .replace(/[āă]/g, "a")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, "...")
    .replace(/[^\x00-\xFF–—]/g, "?");
}

export function isCNPJ(doc: string): boolean {
  return doc.replace(/\D/g, "").length > 11;
}

/** Carrega a minuta, cobre a cláusula do CONTRATANTE e reescreve com os dados informados. */
export async function gerarMinutaPreenchida(d: MinutaDados): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const buf = await (await fetch(MINUTA_PDF_URL)).arrayBuffer();
  const pdf = await PDFDocument.load(buf);
  const page = pdf.getPages()[0];
  const { width } = page.getSize();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const marginX = 40;
  const maxW = width - 2 * marginX;

  const wrap = (text: string, size: number): string[] => {
    const words = sanitizeMinuta(text).split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const t = cur ? `${cur} ${w}` : w;
      if (font.widthOfTextAtSize(t, size) > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  };

  const pj = isCNPJ(d.doc);
  let frase = `CONTRATANTE — ${d.nome}, ${pj ? "CNPJ" : "CPF"} nº ${d.doc}, com endereço em ${d.endereco}, responsável pelo estabelecimento Nikō Bā`;
  if (pj && d.repNome.trim()) frase += `, representada por ${d.repNome}, CPF nº ${d.repCpf}`;
  frase += `. E-mail para assinatura: ${d.email}.`;

  let size = 10.5;
  let lines = wrap(frase, size);
  for (; size >= 8; size -= 0.5) {
    lines = wrap(frase, size);
    if (lines.length <= 4) break;
  }
  const lineH = size * 1.42;
  page.drawRectangle({ x: 24, y: 652, width: width - 48, height: 80, color: rgb(1, 1, 1) });
  let y = 724;
  for (const ln of lines) {
    page.drawText(ln, { x: marginX, y: y - size, size, font, color: rgb(0.05, 0.05, 0.05) });
    y -= lineH;
  }
  return pdf.save();
}

/** Gera e dispara o download da minuta preenchida. */
export async function baixarMinutaPreenchida(d: MinutaDados): Promise<void> {
  const bytes = await gerarMinutaPreenchida(d);
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug =
    sanitizeMinuta(d.nome)
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 40) || "contratante";
  a.href = url;
  a.download = `Minuta-Niko-Ba-${slug}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
