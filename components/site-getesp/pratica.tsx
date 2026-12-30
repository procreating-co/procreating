"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type CSSProperties } from "react";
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

/**
 * Registro de abertura: grande, sangrando até a borda direita, com parallax dentro da moldura e um bloco
 * vermelho deslocado que dá profundidade.
 */
function Destaque({ m }: { m: TMidia }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const bloco = useTransform(scrollYProgress, [0, 1], ["10%", "-10%"]);
  return (
    <figure ref={ref} className="relative lg:-mr-[max(3rem,calc((100vw-1360px)/2))]">
      <div className="relative">
        <motion.div aria-hidden="true" style={{ y: bloco }} className="absolute -left-3 -top-5 h-[52%] w-[38%] bg-[var(--vermelho)] sm:-left-5 sm:-top-7 lg:-left-7 lg:-top-9" />
        <div className="ge-foto relative aspect-[10/7] overflow-hidden bg-[var(--azul-2)] lg:aspect-[16/10]">
          <div className="ge-foto-interno absolute inset-0">
            <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-[7%]">
              <Midia midia={m} sizes="(min-width: 1024px) 66vw, 100vw" />
            </motion.div>
          </div>
        </div>
      </div>
      {m.legenda && (
        <figcaption className="mt-5 flex items-center gap-3 text-[13.5px] text-[var(--tinta-suave)]">
          <span aria-hidden="true" className="h-px w-8 bg-[var(--ouro)]" />
          {m.legenda}
        </figcaption>
      )}
    </figure>
  );
}

/** 07 · Experiências dos alunos. Só fotos, vídeos e depoimentos reais e autorizados; sem nenhum, o bloco não existe. */
export function Experiencias() {
  const [primeira, ...fotos] = MIDIAS.galeria;
  const depoimentos = MIDIAS.depoimentos;
  if (!primeira && depoimentos.length === 0) return null;
  return (
    <section id="experiencias" aria-labelledby="exp-t" className={`bg-white ${PX} py-24 sm:py-28 lg:py-36`}>
      <div className={WRAP}>
        <div className="grid gap-14 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <Revela as="header" className="lg:col-span-4">
            <Marcador />
            <p className="ge-rotulo mb-5 text-[var(--tinta-suave)]">Registros de turmas</p>
            <h2 id="exp-t" className="ge-t ge-h2 max-w-[14ch] text-[var(--tinta)]">
              Conhecimento vivido na prática.
            </h2>
            <p className="ge-corpo mt-6 max-w-[40ch] text-[var(--tinta-suave)]">A GETESP em funcionamento: turmas, atividades práticas e certificados entregues, registrados nas capacitações.</p>
          </Revela>
          {primeira && (
            <div className="lg:col-span-8">
              <Destaque m={primeira} />
            </div>
          )}
        </div>
        {fotos.length > 0 && <ul className="mt-20 grid gap-5 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-10">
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
        </ul>}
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
