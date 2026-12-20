"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { DIRECAO, DOCENTES, MIDIAS, type Midia as TMidia } from "./dados";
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

/** 07 · Corpo docente e direção. Só profissionais confirmados, com foto real; sem dados, o bloco não existe. */
export function Docentes() {
  if (DOCENTES.length === 0 && DIRECAO.length === 0) return null;
  return (
    <section id="instrutores" aria-labelledby="doc-t" className={`bg-[var(--papel)] ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={WRAP}>
        <Revela as="header">
          <Marcador />
          <h2 id="doc-t" className="ge-t ge-h2 max-w-[18ch] text-[var(--tinta)]">
            Por trás de cada curso, profissionais que ensinam.
          </h2>
        </Revela>
        {DIRECAO.map((d) => (
          <div key={d.id} className="mt-14 grid gap-10 border-b border-[var(--linha)] pb-16 lg:grid-cols-12 lg:items-end">
            <div className="ge-foto relative aspect-[4/5] overflow-hidden rounded-[2px] bg-[var(--azul-2)] lg:col-span-5">
              <div className="ge-foto-interno absolute inset-0">
                <Image src={d.foto.src} alt={d.foto.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              </div>
            </div>
            <Revela className="lg:col-span-6 lg:col-start-7">
              <p className="ge-rotulo text-[var(--vermelho)]">{d.cargo}</p>
              <h3 className="ge-t ge-h3 mt-4 text-[var(--tinta)]">{d.nome}</h3>
              {d.trajetoria && <p className="ge-corpo mt-5 max-w-[48ch] text-[var(--tinta-suave)]">{d.trajetoria}</p>}
              {d.video && (
                <div className="relative mt-8 aspect-video overflow-hidden rounded-[2px] bg-[var(--azul)]">
                  <Midia midia={d.video} sizes="(min-width: 1024px) 45vw, 100vw" />
                </div>
              )}
            </Revela>
          </div>
        ))}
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
