"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { DOCENTES, MIDIAS, type Docente, type Midia } from "./dados";
import { Capitulo, EASE, Linhas, PX, Reveal, WRAP } from "./primitivos";

/**
 * 06 · Na prática: galeria editorial horizontal com proporções diferentes e parallax entre planos.
 * Só aparece com mídia real (MIDIAS.galeria). Vídeos têm controles e nunca tocam com som sozinhos.
 */
export function Pratica({ numero }: { numero: string }) {
  return MIDIAS.galeria.length ? <Galeria numero={numero} /> : null;
}

function Galeria({ numero }: { numero: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const deriva = useTransform(scrollYProgress, [0, 1], ["4%", "-10%"]);
  const itens = MIDIAS.galeria;

  return (
    <section ref={ref} id="experiencias" aria-labelledby="pratica-t" className="relative overflow-hidden bg-[var(--azul)] pb-24 pt-10 text-white lg:pb-36">
      <div className={PX}>
        <div className={`${WRAP} grid gap-8 lg:grid-cols-12 lg:items-end`}>
          <div className="lg:col-span-8">
            <Reveal>
              <Capitulo n={numero}>Na prática</Capitulo>
            </Reveal>
            <Linhas id="pratica-t" className="ge-display ge-h2 mt-8" linhas={["Conhecimento", "em movimento."]} />
          </div>
        </div>
      </div>
      <motion.ul style={{ x: deriva }} className={`ge-galeria mt-14 flex items-end gap-4 overflow-x-auto pb-6 ${PX} lg:mt-20 lg:gap-6`}>
        {itens.map((m, i) => (
          <ItemGaleria key={m.src} midia={m} i={i} />
        ))}
      </motion.ul>
    </section>
  );
}

function ItemGaleria({ midia, i }: { midia: Midia; i: number }) {
  const formato = midia.formato ?? (["retrato", "paisagem", "quadrado"] as const)[i % 3];
  const largura = formato === "retrato" ? "w-[68vw] sm:w-[34vw] lg:w-[24vw]" : formato === "quadrado" ? "w-[78vw] sm:w-[40vw] lg:w-[30vw]" : "w-[88vw] sm:w-[60vw] lg:w-[44vw]";
  const proporcao = formato === "retrato" ? "aspect-[3/4]" : formato === "quadrado" ? "aspect-square" : "aspect-[16/10]";
  return (
    <motion.li
      className={`shrink-0 ${largura} ${i % 2 ? "lg:mb-16" : ""}`}
      initial={{ clipPath: "inset(18% 0 18% 0 round 22px)", opacity: 0.4 }}
      whileInView={{ clipPath: "inset(0% 0 0% 0 round 22px)", opacity: 1 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <figure className="m-0">
        <div className={`relative overflow-hidden rounded-[22px] bg-[var(--azul-2)] ${proporcao}`}>
          {midia.tipo === "video" ? (
            <video src={midia.src} poster={midia.poster} controls muted playsInline preload="none" aria-label={midia.alt} className="absolute inset-0 size-full object-cover" />
          ) : (
            <Image src={midia.src} alt={midia.alt} fill sizes="(min-width:1024px) 44vw, 88vw" className="object-cover transition-transform duration-[1.2s] hover:scale-[1.04]" />
          )}
        </div>
        {midia.legenda && <figcaption className="ge-rotulo mt-3 text-white/60">{midia.legenda}</figcaption>}
      </figure>
    </motion.li>
  );
}

/**
 * 07 · Quem ensina: retratos em planos; as informações surgem ao selecionar. Só com docentes
 * confirmados (nome, foto e credenciais): sem dados, o bloco não aparece.
 */
export function Docentes({ numero }: { numero: string }) {
  const [sel, setSel] = useState(0);
  if (!DOCENTES.length) return null;
  const atual: Docente = DOCENTES[Math.min(sel, DOCENTES.length - 1)];
  return (
    <section id="docentes" aria-labelledby="docentes-t" className={`ge-claro bg-white text-[var(--azul)] ${PX} py-24 lg:py-36`}>
      <div className={WRAP}>
        <Reveal>
          <Capitulo n={numero} claro>
            Quem ensina
          </Capitulo>
        </Reveal>
        <Linhas id="docentes-t" className="ge-display mt-8 max-w-[18ch] text-[clamp(2.3rem,5.6vw,5.2rem)]" linhas={["Conhecimento compartilhado", "por quem vive a prática."]} />
        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
            {DOCENTES.map((d, i) => (
              <li key={d.id}>
                <button type="button" onClick={() => setSel(i)} aria-pressed={i === sel} className={`group relative block aspect-[3/4] w-full overflow-hidden rounded-[18px] transition-transform duration-500 ${i === sel ? "-translate-y-1" : ""}`}>
                  <Image src={d.foto.src} alt={d.foto.alt} fill sizes="(min-width:1024px) 20vw, 45vw" className={`object-cover transition-[filter,transform] duration-700 ${i === sel ? "" : "grayscale-[60%] group-hover:grayscale-0"}`} />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#040f26]/85 to-transparent p-3 text-left text-[15px] font-semibold text-white">{d.nome}</span>
                </button>
              </li>
            ))}
          </ul>
          <motion.div key={atual.id} className="lg:col-span-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} aria-live="polite">
            <h3 className="ge-display text-[2.6rem]">{atual.nome}</h3>
            {atual.area && <p className="ge-rotulo mt-4 text-[var(--tinta-suave)]">{atual.area}</p>}
            {atual.formacao && <p className="mt-6 text-[18px] leading-relaxed">{atual.formacao}</p>}
            {atual.credenciais.length > 0 && (
              <ul className="mt-6 space-y-2 border-t border-[var(--azul)]/15 pt-6 text-[16px] text-[var(--tinta-suave)]">
                {atual.credenciais.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
