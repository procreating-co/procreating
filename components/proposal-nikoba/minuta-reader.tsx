"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Download, Loader2, X } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";

/**
 * Leitor da minuta de contrato do Nikō Bā — páginas passáveis (flip) renderizadas no navegador
 * com PDF.js. Além de ler e baixar, o cliente pode "Aprovar Minuta": informa seus dados e baixa a
 * minuta já preenchida (cláusula do CONTRATANTE), via pdf-lib. A aprovação fica salva
 * (localStorage) e marca o passo "Assinatura de contrato" como concluído no mapa de ação.
 */
const PDF_URL = "/docs/nikoba/minuta-niko-ba.pdf";
const PDFJS_VERSION = "3.11.174";
const PDFJS_SRC = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`;
const PDFJS_WORKER = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`;
const MINUTA_APROVADA_KEY = "nikoba-minuta-aprovada";
const MINUTA_DADOS_KEY = "nikoba-minuta-dados";

/* eslint-disable @typescript-eslint/no-explicit-any */
type PdfDoc = { numPages: number; getPage: (n: number) => Promise<any> };

type Dados = { nome: string; doc: string; endereco: string; email: string; repNome: string; repCpf: string };
const DADOS_VAZIO: Dados = { nome: "", doc: "", endereco: "", email: "", repNome: "", repCpf: "" };

function loadPdfJs(): Promise<any> {
  const w = window as any;
  if (w.pdfjsLib) return Promise.resolve(w.pdfjsLib);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${PDFJS_SRC}"]`);
    const onReady = () => {
      if (w.pdfjsLib) {
        w.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
        resolve(w.pdfjsLib);
      } else reject(new Error("pdfjsLib indisponível"));
    };
    if (existing) {
      existing.addEventListener("load", onReady);
      existing.addEventListener("error", () => reject(new Error("falha ao carregar PDF.js")));
      return;
    }
    const s = document.createElement("script");
    s.src = PDFJS_SRC;
    s.async = true;
    s.onload = onReady;
    s.onerror = () => reject(new Error("falha ao carregar PDF.js"));
    document.head.appendChild(s);
  });
}

// Só o alfabeto Latin-1 (WinAnsi) é suportado pela fonte padrão do PDF; macra (ō/ā) viram o/a.
function sanitize(s: string): string {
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

/** Gera a minuta preenchida: cobre a cláusula do CONTRATANTE e reescreve com os dados. */
async function gerarMinutaPreenchida(d: Dados): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const buf = await (await fetch(PDF_URL)).arrayBuffer();
  const pdf = await PDFDocument.load(buf);
  const page = pdf.getPages()[0];
  const { width } = page.getSize();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const marginX = 40;
  const maxW = width - 2 * marginX;

  const wrap = (text: string, size: number): string[] => {
    const words = sanitize(text).split(" ");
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

  const digits = (d.doc || "").replace(/\D/g, "");
  const pj = digits.length > 11;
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

function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

export function MinutaReader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pdfRef = useRef<PdfDoc | null>(null);
  const renderTaskRef = useRef<any>(null);
  const seqRef = useRef(0);
  const touchX = useRef<number | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [rendering, setRendering] = useState(true);

  const [painelAberto, setPainelAberto] = useState(false);
  const [dados, setDados] = useState<Dados>(DADOS_VAZIO);
  const [gerando, setGerando] = useState(false);
  const [aprovada, setAprovada] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const isCNPJ = onlyDigits(dados.doc).length > 11;

  // Estado salvo da aprovação.
  useEffect(() => {
    try {
      setAprovada(window.localStorage.getItem(MINUTA_APROVADA_KEY) === "true");
      const salvo = window.localStorage.getItem(MINUTA_DADOS_KEY);
      if (salvo) setDados({ ...DADOS_VAZIO, ...JSON.parse(salvo) });
    } catch {
      /* ignora */
    }
  }, []);

  const renderPage = useCallback(async (n: number) => {
    const pdf = pdfRef.current;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!pdf || !canvas || !container) return;
    const mySeq = ++seqRef.current;
    setRendering(true);
    try {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          /* noop */
        }
      }
      const pageObj = await pdf.getPage(n);
      if (mySeq !== seqRef.current) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const base = pageObj.getViewport({ scale: 1 });
      const targetWidth = Math.min(container.clientWidth, 760);
      const scale = targetWidth / base.width;
      const viewport = pageObj.getViewport({ scale: scale * dpr });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${targetWidth}px`;
      canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const task = pageObj.render({ canvasContext: ctx, viewport });
      renderTaskRef.current = task;
      await task.promise;
      if (mySeq === seqRef.current) setRendering(false);
    } catch (err: any) {
      if (err?.name !== "RenderingCancelledException" && mySeq === seqRef.current) setRendering(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const pdfjsLib = await loadPdfJs();
        const doc: PdfDoc = await pdfjsLib.getDocument(PDF_URL).promise;
        if (cancelled) return;
        pdfRef.current = doc;
        setNumPages(doc.numPages);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (status !== "ready") return;
    renderPage(page);
    let t: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => renderPage(page), 180);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, [status, page, renderPage]);

  const go = useCallback(
    (d: number) => setPage((p) => Math.min(Math.max(p + d, 1), Math.max(numPages, 1))),
    [numPages],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (painelAberto) {
        if (e.key === "Escape") setPainelAberto(false);
        return;
      }
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, painelAberto]);

  const setCampo = (k: keyof Dados, v: string) => setDados((d) => ({ ...d, [k]: v }));

  const aprovar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    if (!dados.nome.trim() || !dados.doc.trim() || !dados.endereco.trim() || !dados.email.trim()) {
      setErro("Preencha nome, CPF/CNPJ, endereço e e-mail.");
      return;
    }
    if (isCNPJ && (!dados.repNome.trim() || !dados.repCpf.trim())) {
      setErro("Para CNPJ, informe nome e CPF de quem vai assinar pela empresa.");
      return;
    }
    setGerando(true);
    try {
      const bytes = await gerarMinutaPreenchida(dados);
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = sanitize(dados.nome).replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "contratante";
      a.href = url;
      a.download = `Minuta-Niko-Ba-${slug}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      try {
        window.localStorage.setItem(MINUTA_APROVADA_KEY, "true");
        window.localStorage.setItem(MINUTA_DADOS_KEY, JSON.stringify(dados));
      } catch {
        /* ignora */
      }
      setAprovada(true);
      setPainelAberto(false);
    } catch {
      setErro("Não foi possível gerar a minuta preenchida. Tente novamente.");
    } finally {
      setGerando(false);
    }
  };

  const inputCls =
    "w-full rounded-md border border-black/15 bg-white px-3.5 py-2.5 text-[15px] text-[#0a0a0a] outline-none transition-colors placeholder:text-black/30 focus:border-black/60";
  const labelCls = "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-black/50";

  return (
    <div className="flex min-h-[100svh] flex-col bg-[#0a0a0a] font-sans text-white">
      <header className="flex items-center justify-between px-6 py-5 lg:px-10">
        <Link
          href="/proposta/nikoba"
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white/55 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
          Voltar à proposta
        </Link>
        <div className="flex items-center gap-2 text-white/70">
          <ProcreatingMark className="size-5" />
          <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[900px] flex-1 flex-col px-6 pb-16 pt-6 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">Minuta de Contrato</span>
            <h1 className="mt-3 font-display text-[clamp(1.75rem,5vw,3rem)] font-light leading-[1.02] tracking-tight">
              Nikō Bā · Projeto Audiovisual
            </h1>
            {aprovada && (
              <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                <Check className="size-3.5" strokeWidth={3} />
                Minuta aprovada
              </span>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href={PDF_URL}
              download
              className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-white"
            >
              <Download className="size-4" />
              Baixar PDF
            </a>
            <button
              type="button"
              onClick={() => {
                setErro(null);
                setPainelAberto(true);
              }}
              className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#0a0a0a] transition-colors hover:bg-white/85"
            >
              {aprovada ? "Revisar aprovação" : "Aprovar Minuta"}
            </button>
          </div>
        </div>

        {/* Área do documento */}
        <div ref={containerRef} className="relative mt-8 flex-1">
          {status === "error" ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 px-6 py-20 text-center">
              <p className="max-w-md text-base leading-relaxed text-white/60">
                Não foi possível carregar o visualizador. Você ainda pode{" "}
                <a href={PDF_URL} target="_blank" rel="noreferrer" className="text-white underline underline-offset-4">
                  abrir a minuta em PDF
                </a>
                .
              </p>
            </div>
          ) : (
            <>
              <div
                className="relative mx-auto flex w-full max-w-[760px] items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-white"
                onTouchStart={(e) => {
                  touchX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchX.current === null) return;
                  const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
                  if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
                  touchX.current = null;
                }}
              >
                <canvas
                  ref={canvasRef}
                  className="block h-auto w-full transition-opacity duration-200"
                  style={{ opacity: rendering ? 0.35 : 1 }}
                />
                {(status === "loading" || rendering) && (
                  <span className="absolute inset-0 flex items-center justify-center text-[#0a0a0a]/50">
                    <Loader2 className="size-7 animate-spin" />
                  </span>
                )}
              </div>

              <div className="mx-auto mt-6 flex max-w-[760px] items-center justify-between">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  disabled={page <= 1}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors enabled:hover:border-white disabled:opacity-30"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/55">
                  {numPages ? `${page} / ${numPages}` : "—"}
                </span>
                <button
                  type="button"
                  onClick={() => go(1)}
                  disabled={numPages > 0 && page >= numPages}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors enabled:hover:border-white disabled:opacity-30"
                  aria-label="Próxima página"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Painel de aprovação */}
      {painelAberto && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={() => setPainelAberto(false)}
        >
          <div
            className="max-h-[92svh] w-full max-w-[560px] overflow-y-auto rounded-t-2xl bg-[#f4f3f1] p-6 text-[#0a0a0a] sm:rounded-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-black/50">Aprovar minuta</span>
                <h2 className="mt-2 font-display text-2xl font-light tracking-tight sm:text-3xl">Seus dados</h2>
                <p className="mt-2 text-sm leading-relaxed text-black/55">
                  Ao aprovar, a minuta é baixada já preenchida com os dados do contratante para a assinatura.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPainelAberto(false)}
                className="shrink-0 rounded-full border border-black/15 p-2 text-black/60 transition-colors hover:border-black/40 hover:text-black"
                aria-label="Fechar"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={aprovar} className="mt-6 flex flex-col gap-4">
              <div>
                <label className={labelCls} htmlFor="m-nome">
                  Nome completo ou razão social
                </label>
                <input id="m-nome" className={inputCls} value={dados.nome} onChange={(e) => setCampo("nome", e.target.value)} autoComplete="name" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls} htmlFor="m-doc">
                    CPF ou CNPJ
                  </label>
                  <input id="m-doc" className={inputCls} value={dados.doc} onChange={(e) => setCampo("doc", e.target.value)} inputMode="numeric" placeholder="000.000.000-00" />
                </div>
                <div>
                  <label className={labelCls} htmlFor="m-email">
                    E-mail para assinatura
                  </label>
                  <input id="m-email" className={inputCls} value={dados.email} onChange={(e) => setCampo("email", e.target.value)} type="email" autoComplete="email" placeholder="voce@email.com" />
                </div>
              </div>
              <div>
                <label className={labelCls} htmlFor="m-end">
                  Endereço completo com CEP
                </label>
                <input id="m-end" className={inputCls} value={dados.endereco} onChange={(e) => setCampo("endereco", e.target.value)} placeholder="Rua, nº, bairro, cidade/UF, CEP" />
              </div>

              {isCNPJ && (
                <div className="grid gap-4 rounded-lg border border-black/10 bg-white/60 p-4 sm:grid-cols-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-black/50 sm:col-span-2">
                    Assinatura pela empresa (CNPJ)
                  </p>
                  <div>
                    <label className={labelCls} htmlFor="m-rep">
                      Nome de quem assina
                    </label>
                    <input id="m-rep" className={inputCls} value={dados.repNome} onChange={(e) => setCampo("repNome", e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="m-repcpf">
                      CPF de quem assina
                    </label>
                    <input id="m-repcpf" className={inputCls} value={dados.repCpf} onChange={(e) => setCampo("repCpf", e.target.value)} inputMode="numeric" placeholder="000.000.000-00" />
                  </div>
                </div>
              )}

              {erro && <p className="text-sm text-red-600">{erro}</p>}

              <button
                type="submit"
                disabled={gerando}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-[#0a0a0a] px-5 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-black disabled:opacity-60"
              >
                {gerando ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Gerando…
                  </>
                ) : (
                  <>
                    <Check className="size-4" strokeWidth={3} />
                    Aprovar e baixar minuta
                  </>
                )}
              </button>
              <p className="text-center font-mono text-[10px] uppercase tracking-[0.15em] text-black/40">
                Os dados preenchem a minuta e ficam salvos neste dispositivo.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
