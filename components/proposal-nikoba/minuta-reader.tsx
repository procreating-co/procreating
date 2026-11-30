"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";

/**
 * Leitor da minuta de contrato do Nikō Bā — páginas passáveis (flip), teclado e toque.
 * `PAGES` recebe as imagens das páginas da minuta (ex.: `/images/nikoba/minuta/pagina-01.png`).
 * Enquanto o documento oficial não é enviado, o leitor mostra um estado de "em preparação".
 */
const PAGES: string[] = [];

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir >= 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir >= 0 ? -60 : 60 }),
};

export function MinutaReader() {
  const total = PAGES.length;
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(0);

  const go = useCallback(
    (d: number) => {
      setDir(d);
      setIndex((i) => Math.min(Math.max(i + d, 0), Math.max(total - 1, 0)));
    },
    [total],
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
      {/* Topo */}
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

      <main className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col px-6 pb-16 pt-6 lg:px-10">
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">Minuta de Contrato</span>
        <h1 className="mt-4 font-display text-[clamp(2rem,6vw,3.75rem)] font-light leading-[1.02] tracking-tight">
          Nikō Bā · Projeto Audiovisual
        </h1>

        {total > 0 ? (
          <>
            {/* Leitor de páginas */}
            <div className="relative mt-10 flex-1">
              <div className="relative mx-auto aspect-[1/1.414] w-full max-w-[720px] overflow-hidden rounded-lg border border-white/10 bg-white">
                <AnimatePresence custom={dir} initial={false} mode="popLayout">
                  <motion.img
                    key={index}
                    src={PAGES[index]}
                    alt={`Minuta — página ${index + 1}`}
                    custom={dir}
                    variants={slide}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                </AnimatePresence>
              </div>

              {/* Controles */}
              <div className="mx-auto mt-6 flex max-w-[720px] items-center justify-between">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  disabled={index === 0}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors enabled:hover:border-white disabled:opacity-30"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/55">
                  {index + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={() => go(1)}
                  disabled={index === total - 1}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors enabled:hover:border-white disabled:opacity-30"
                  aria-label="Próxima página"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Estado "em preparação" — enquanto a minuta oficial não é enviada */
          <div className="mt-12 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 px-6 py-20 text-center">
            <span className="flex size-14 items-center justify-center rounded-xl bg-white/10 text-white/80">
              <FileText className="size-7" />
            </span>
            <h2 className="mt-6 font-display text-2xl font-light tracking-tight sm:text-3xl">Minuta em preparação</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/55">
              O documento para leitura e assinatura estará disponível aqui em breve. Assim que a minuta for liberada,
              você poderá folhear as páginas e seguir para a assinatura.
            </p>
            <Link
              href="/proposta/nikoba"
              className="mt-8 inline-flex items-center gap-2 rounded-md border border-white/20 px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-white"
            >
              <ArrowLeft className="size-4" />
              Voltar à proposta
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
