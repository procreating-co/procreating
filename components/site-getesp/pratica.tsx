"use client";

import Image from "next/image";
import { useState } from "react";
import { DOCENTES, MIDIAS, type Midia as TMidia } from "./dados";
import { Capitulo, Linhas, Midia, PX, Revela, WRAP } from "./primitivos";

/**
 * Na prática: galeria editorial horizontal, proporções alternadas. Só com mídia real (MIDIAS.galeria);
 * vazia, o bloco não existe. Vídeos com controles, sem som automático.
 */
export function Pratica({ numero }: { numero: string }) {
  const itens = MIDIAS.galeria;
  if (!itens.length) return null;
  return (
    <section id="experiencias" aria-labelledby="pratica-t" className="relative bg-[var(--azul)] pb-24 pt-8 text-white lg:pb-32">
      <div className={PX}>
        <div className={WRAP}>
          <Capitulo n={numero}>Na prática</Capitulo>
          <Linhas id="pratica-t" className="ge-titulo ge-h2 mt-7" linhas={["Em sala,", <span key="s" className="ge-serif text-[var(--ouro)]">na prática.</span>]} />
        </div>
      </div>
      <ul className={`ge-galeria mt-12 flex items-end gap-4 overflow-x-auto pb-6 ${PX} lg:mt-16 lg:gap-6`}>
        {itens.map((m, i) => (
          <Item key={m.src} midia={m} i={i} />
        ))}
      </ul>
    </section>
  );
}

function Item({ midia, i }: { midia: TMidia; i: number }) {
  const formato = midia.formato ?? (["retrato", "paisagem", "quadrado"] as const)[i % 3];
  const largura = formato === "retrato" ? "w-[68vw] sm:w-[34vw] lg:w-[24vw]" : formato === "quadrado" ? "w-[78vw] sm:w-[40vw] lg:w-[30vw]" : "w-[88vw] sm:w-[60vw] lg:w-[44vw]";
  const proporcao = formato === "retrato" ? "aspect-[3/4]" : formato === "quadrado" ? "aspect-square" : "aspect-[16/10]";
  return (
    <Revela as="li" className={`shrink-0 ${largura} ${i % 2 ? "lg:mb-14" : ""}`} atraso={Math.min(i, 3) * 0.08}>
      <figure className="m-0">
        <div className={`ge-quadro relative rounded-[4px] ${proporcao}`}>
          <Midia midia={midia} sizes="(min-width:1024px) 44vw, 88vw" />
        </div>
        {midia.legenda && <figcaption className="ge-rotulo mt-3 text-white/60">{midia.legenda}</figcaption>}
      </figure>
    </Revela>
  );
}

/**
 * Quem ensina: retratos e, ao selecionar, formação e credenciais confirmadas. Sem docentes
 * confirmados, o bloco não existe.
 */
export function Docentes({ numero }: { numero: string }) {
  const [sel, setSel] = useState(0);
  if (!DOCENTES.length) return null;
  const atual = DOCENTES[Math.min(sel, DOCENTES.length - 1)];
  return (
    <section id="docentes" aria-labelledby="docentes-t" className={`ge-claro bg-white text-[var(--azul)] ${PX} py-24 lg:py-32`}>
      <div className={WRAP}>
        <Capitulo n={numero} claro>
          Quem ensina
        </Capitulo>
        <Linhas id="docentes-t" className="ge-titulo ge-h2 mt-7" linhas={["Corpo", <span key="s" className="ge-serif">docente.</span>]} />
        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
            {DOCENTES.map((d, i) => (
              <li key={d.id}>
                <button type="button" onClick={() => setSel(i)} aria-pressed={i === sel} className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[4px] bg-[var(--gelo)]">
                  <Image src={d.foto.src} alt={d.foto.alt} fill sizes="(min-width:1024px) 20vw, 45vw" className={`object-cover transition-[filter] duration-700 ${i === sel ? "" : "grayscale group-hover:grayscale-0"}`} />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#040f26]/85 to-transparent p-3 text-left text-[15px] font-semibold text-white">{d.nome}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="lg:col-span-5" aria-live="polite">
            <h3 className="ge-titulo text-[2.4rem]">{atual.nome}</h3>
            {atual.area && <p className="ge-rotulo mt-4 text-[var(--tinta-suave)]">{atual.area}</p>}
            {atual.formacao && <p className="mt-6 text-[18px] leading-relaxed">{atual.formacao}</p>}
            {atual.credenciais.length > 0 && (
              <ul className="mt-6 space-y-2 border-t border-[var(--linha)] pt-6 text-[16px] text-[var(--tinta-suave)]">
                {atual.credenciais.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
