"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { A_BORDO, ARQUIVO, FOTOS, type Foto } from "./config";
import { Abertura, EASE, ESCURO, WRAP } from "./primitivos";

/**
 * 05 · Nossa história em imagens. Curadoria: frota atual, viagens a bordo (pasta "fotos" do cliente)
 * e o arquivo de viagens do site oficial, sempre identificado como veículo anterior.
 * Grid assimétrico, parallax discreto e ampliação em lightbox com teclado.
 */

type Item = { foto: Foto; legenda: string; grade: string };

const ITENS: Item[] = [
  { foto: FOTOS.frota, legenda: "Frota atual, Porto Alegre", grade: "col-span-2 row-span-2 lg:col-span-8 lg:row-span-4" },
  { foto: ARQUIVO.serra, legenda: "Arquivo · Serra Gaúcha, veículo anterior", grade: "col-span-1 row-span-3 lg:col-span-4 lg:row-span-4" },
  { foto: A_BORDO.tres, legenda: "A bordo", grade: "col-span-1 row-span-3 lg:col-span-5 lg:row-span-4" },
  { foto: ARQUIVO.igreja, legenda: "Arquivo · viagem programada, veículo anterior", grade: "col-span-1 row-span-3 lg:col-span-3 lg:row-span-4" },
  { foto: A_BORDO.grupo, legenda: "A bordo", grade: "col-span-1 row-span-3 lg:col-span-4 lg:row-span-4" },
  { foto: ARQUIVO.novaPetropolis, legenda: "Arquivo · Nova Petrópolis, veículo anterior", grade: "col-span-1 row-span-3 lg:col-span-3 lg:row-span-4" },
  { foto: A_BORDO.senhora, legenda: "A bordo", grade: "col-span-2 row-span-2 lg:col-span-5 lg:row-span-4" },
  { foto: ARQUIVO.rioPardo, legenda: "Arquivo · Rio Pardo, veículo anterior", grade: "col-span-2 row-span-2 lg:col-span-4 lg:row-span-4" },
];

function Quadro({ item, i, abrir }: { item: Item; i: number; abrir: (i: number, el: HTMLButtonElement) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <motion.li
      className={`relative min-h-0 ${item.grade}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-6%" }}
      transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: EASE }}
    >
      <button ref={ref} type="button" onClick={(e) => abrir(i, e.currentTarget)} aria-label={`Ampliar foto: ${item.foto.alt}`} className="tx-foco group absolute inset-0 block overflow-hidden bg-[var(--grafite)] text-left">
        <motion.div style={{ y }} className="absolute -inset-y-[7%] inset-x-0">
          <Image src={item.foto.src} alt="" fill sizes="(min-width: 1024px) 45vw, 50vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
        </motion.div>
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--preto)]/75 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="tx-rotulo absolute bottom-3 left-3 right-3 !text-[10px] text-[var(--papel)] sm:bottom-4 sm:left-4 sm:!text-[11px]">{item.legenda}</span>
        <span aria-hidden="true" className="absolute right-3 top-3 grid size-9 place-items-center bg-[var(--preto)]/60 text-[var(--papel)] opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          +
        </span>
      </button>
    </motion.li>
  );
}

export type ItemLightbox = { foto: Foto; legenda: string };

/** Lightbox acessível (Esc, setas, foco preso, rolagem travada); reaproveitado no bloco 01. */
export function Lightbox({ itens, i, fechar, ir }: { itens: ItemLightbox[]; i: number; fechar: () => void; ir: (d: number) => void }) {
  const fecharRef = useRef<HTMLButtonElement>(null);
  const item = itens[i];
  useEffect(() => {
    fecharRef.current?.focus();
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") fechar();
      else if (e.key === "ArrowRight") ir(1);
      else if (e.key === "ArrowLeft") ir(-1);
      else if (e.key === "Tab") {
        // mantém o foco dentro do lightbox
        const f = [...document.querySelectorAll<HTMLElement>("[data-lightbox] button")];
        const a = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1]?.focus(); }
        else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0]?.focus(); }
      }
    };
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = antes;
      window.removeEventListener("keydown", tecla);
    };
  }, [fechar, ir]);
  return (
    <motion.div
      data-lightbox
      role="dialog"
      aria-modal="true"
      aria-label="Foto ampliada"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[70] flex flex-col bg-[var(--preto)]/95 p-4 text-[var(--papel)] backdrop-blur sm:p-8"
      onClick={(e) => e.target === e.currentTarget && fechar()}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="tx-rotulo text-[var(--cinza)]">
          {String(i + 1).padStart(2, "0")} / {String(itens.length).padStart(2, "0")}
        </span>
        <button ref={fecharRef} type="button" onClick={fechar} className="tx-foco min-h-11 border border-[var(--papel)]/40 px-4 text-[14px] font-semibold hover:bg-[var(--papel)] hover:text-[var(--preto)]">
          Fechar ✕
        </button>
      </div>
      <div className="relative my-4 min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && fechar()}>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.99 }} transition={{ duration: 0.4, ease: EASE }} className="absolute inset-0">
            <Image src={item.foto.src} alt={item.foto.alt} fill loading="eager" sizes="100vw" className="object-contain" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[60ch] text-[15px] leading-snug">
          {item.foto.alt}. <span className="text-[var(--cinza)]">{item.legenda}.</span>
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className="tx-foco grid size-12 place-items-center border border-[var(--papel)]/40 text-[20px] hover:bg-[var(--papel)] hover:text-[var(--preto)]">
            ←
          </button>
          <button type="button" onClick={() => ir(1)} aria-label="Próxima foto" className="tx-foco grid size-12 place-items-center bg-[var(--sol)] text-[20px] text-[var(--preto)]">
            →
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function Galeria() {
  const [aberta, setAberta] = useState<number | null>(null);
  const origem = useRef<HTMLButtonElement | null>(null);
  const abrir = (i: number, el: HTMLButtonElement) => {
    origem.current = el;
    setAberta(i);
  };
  const fechar = useCallback(() => {
    setAberta(null);
    origem.current?.focus();
  }, []);
  const ir = useCallback((d: number) => setAberta((a) => (a === null ? a : (a + d + ITENS.length) % ITENS.length)), []);
  return (
    <section id="galeria" aria-labelledby="galeria-t" className={ESCURO}>
      <div className={WRAP}>
        <Abertura n="05" rotulo="Nossa história em imagens" id="galeria-t" linhas={["Mais do que destinos.", "Histórias."]} />
        <ul className="mt-14 grid auto-rows-[7.5rem] grid-cols-2 gap-2 sm:auto-rows-[9rem] lg:mt-20 lg:auto-rows-[7rem] lg:grid-cols-12 lg:gap-3" aria-label="Galeria de fotos">
          {ITENS.map((item, i) => (
            <Quadro key={item.foto.src} item={item} i={i} abrir={abrir} />
          ))}
        </ul>
        <p className="mt-5 text-[14px] leading-relaxed text-[var(--cinza)]">Fotos “arquivo” mostram o veículo anterior da empresa, em viagens publicadas no site oficial.</p>
      </div>
      <AnimatePresence>{aberta !== null && <Lightbox itens={ITENS} i={aberta} fechar={fechar} ir={ir} />}</AnimatePresence>
    </section>
  );
}
