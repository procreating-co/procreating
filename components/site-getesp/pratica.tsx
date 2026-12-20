"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { DOCENTES, MIDIAS, type Midia as TMidia } from "./dados";
import { Marcador, Midia, PX, Revela, WRAP } from "./primitivos";

/** Posições da galeria editorial: composição assimétrica que se repete a cada cinco itens. */
const POSICOES = [
  "lg:col-span-7 aspect-[4/3]",
  "lg:col-span-4 lg:col-start-9 lg:mt-24 aspect-[3/4]",
  "lg:col-span-5 lg:col-start-2 aspect-[3/4]",
  "lg:col-span-6 lg:col-start-7 lg:mt-32 aspect-[4/3]",
  "lg:col-span-8 lg:col-start-3 aspect-[16/9]",
];

const formato = (m: TMidia, i: number) =>
  m.formato === "retrato" ? POSICOES[i % 5].replace(/aspect-\[[^\]]+\]/, "aspect-[3/4]") : m.formato === "paisagem" ? POSICOES[i % 5].replace(/aspect-\[[^\]]+\]/, "aspect-[4/3]") : POSICOES[i % 5];

/** 05 · A GETESP na prática. Só fotos e vídeos reais e autorizados; sem nenhum, o bloco não existe. */
export function Experiencias() {
  const fotos = MIDIAS.galeria;
  if (fotos.length === 0) return null;
  return (
    <section id="experiencias" aria-labelledby="exp-t" className={`bg-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={WRAP}>
        <Revela as="header">
          <Marcador />
          <h2 id="exp-t" className="ge-t ge-h2 text-[var(--tinta)]">
            A GETESP na prática.
          </h2>
        </Revela>
        <ul className="mt-14 grid gap-5 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-10">
          {fotos.map((m, i) => (
            <li key={m.src} className={`${formato(m, i).replace(/aspect-\[[^\]]+\]/, "")} ${i % 2 ? "ge-deriva" : ""}`}>
              <figure>
                <div className={`ge-foto relative overflow-hidden ${/aspect-\[[^\]]+\]/.exec(formato(m, i))?.[0] ?? ""} rounded-[2px] bg-[var(--azul-2)]`} style={{ ["--d" as string]: `${(i % 2) * 0.12}s` } as CSSProperties}>
                  <div className="ge-foto-interno absolute inset-0">
                    <Midia midia={m} sizes="(min-width: 1024px) 60vw, 100vw" />
                  </div>
                </div>
                {m.legenda && <figcaption className="mt-3 text-[13px] text-[var(--tinta-suave)]">{m.legenda}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** 06 · Nossos instrutores. Só profissionais confirmados, com foto real; sem dados, o bloco não existe. */
export function Docentes() {
  if (DOCENTES.length === 0) return null;
  return (
    <section id="instrutores" aria-labelledby="doc-t" className={`bg-[var(--papel)] ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={WRAP}>
        <Revela as="header">
          <Marcador />
          <h2 id="doc-t" className="ge-t ge-h2 text-[var(--tinta)]">
            Nossos instrutores.
          </h2>
        </Revela>
        <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {DOCENTES.map((d, i) => (
            <li key={d.id} className={i % 3 === 1 ? "lg:mt-20" : ""}>
              <div className="ge-foto relative aspect-[4/5] overflow-hidden rounded-[2px] bg-[var(--azul-2)]" style={{ ["--d" as string]: `${(i % 3) * 0.1}s` } as CSSProperties}>
                <div className="ge-foto-interno absolute inset-0">
                  <Image src={d.foto.src} alt={d.foto.alt} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
              </div>
              <h3 className="ge-t mt-5 text-[24px] text-[var(--tinta)]">{d.nome}</h3>
              {d.area && <p className="mt-1.5 text-[15px] text-[var(--tinta-suave)]">{d.area}</p>}
              {(d.formacao || d.credenciais.length > 0) && (
                <ul className="mt-4 space-y-1 border-t border-[var(--linha)] pt-4 text-[14px] text-[var(--tinta)]">
                  {d.formacao && <li>{d.formacao}</li>}
                  {d.credenciais.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
