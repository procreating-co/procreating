"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";

/**
 * Leitor da minuta de contrato do Nikō Bā — páginas passáveis (flip), teclado e toque.
 * O PDF (hospedado em `public/docs/nikoba`) é renderizado página a página no navegador com
 * PDF.js (canvas), sem depender de rasterização prévia. Permite também baixar o documento.
 */
const PDF_URL = "/docs/nikoba/minuta-niko-ba.pdf";
const PDFJS_VERSION = "3.11.174";
const PDFJS_SRC = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`;
const PDFJS_WORKER = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`;

/* eslint-disable @typescript-eslint/no-explicit-any */
type PdfDoc = { numPages: number; getPage: (n: number) => Promise<any> };

function loadPdfJs(): Promise<any> {
  const w = window as any;
  if (w.pdfjsLib) return Promise.resolve(w.pdfjsLib);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${PDFJS_SRC}"]`);
    const onReady = () => {
      if (w.pdfjsLib) {
        w.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
        resolve(w.pdfjsLib);
      } else {
        reject(new Error("pdfjsLib indisponível"));
      }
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
      if (err?.name !== "RenderingCancelledException" && mySeq === seqRef.current) {
        setRendering(false);
      }
    }
  }, []);

  // Carrega o PDF uma vez.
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

  // Renderiza ao ficar pronto, ao trocar de página e ao redimensionar.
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
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">Minuta de Contrato</span>
            <h1 className="mt-3 font-display text-[clamp(1.75rem,5vw,3rem)] font-light leading-[1.02] tracking-tight">
              Nikō Bā · Projeto Audiovisual
            </h1>
          </div>
          <a
            href={PDF_URL}
            download
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-white/20 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-white"
          >
            <Download className="size-4" />
            Baixar PDF
          </a>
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

              {/* Controles */}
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
    </div>
  );
}
