"use client";

import type { CSSProperties } from "react";
import { MIDIAS, type Midia as TMidia } from "./dados";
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

/** 06 · Experiências reais. Só fotos, vídeos e depoimentos reais e autorizados; sem nenhum, o bloco não existe. */
export function Experiencias() {
  const fotos = MIDIAS.galeria;
  const depoimentos = MIDIAS.depoimentos;
  if (fotos.length === 0 && depoimentos.length === 0) return null;
  return (
    <section id="experiencias" aria-labelledby="exp-t" className={`bg-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={WRAP}>
        <Revela as="header">
          <Marcador />
          <h2 id="exp-t" className="ge-t ge-h2 max-w-[16ch] text-[var(--tinta)]">
            Veja como nossos treinamentos acontecem.
          </h2>
          <p className="ge-corpo mt-6 max-w-[46ch] text-[var(--tinta-suave)]">Registros de aulas, simulações e capacitações realizadas pela GETESP.</p>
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
        {depoimentos.length > 0 && (
          <ul className="mt-20 grid gap-6 lg:grid-cols-2">
            {depoimentos.map((d, i) => (
              <Revela as="li" key={d.nome} atraso={i * 0.08} className="border-t-2 border-[var(--vermelho)] pt-6">
                <blockquote>
                  <p className="ge-t text-[clamp(1.3rem,1rem+0.9vw,1.8rem)] !font-semibold !leading-[1.25] !tracking-[-0.015em] text-[var(--tinta)]">“{d.texto}”</p>
                  <footer className="mt-5 text-[15px] text-[var(--tinta-suave)]">
                    <cite className="not-italic font-semibold text-[var(--tinta)]">{d.nome}</cite>
                    {d.cursos.length > 0 && <span> · {d.cursos.join(", ")}</span>}
                  </footer>
                </blockquote>
              </Revela>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
