"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { MIDIAS } from "./dados";
import { useReduzido } from "./movimento";
import { Linhas, Marcador, Midia, PX, Revela, WRAP } from "./primitivos";

/**
 * Papéis declarados pelo próprio Marcelo no diagnóstico estratégico (5.1, 2026-12-30):
 * "fundador, enfermeiro, instrutor e gestor com experiência na área da saúde".
 * Nenhuma titulação, registro profissional, ano ou instituição além disso.
 */
const PAPEIS = ["Fundador", "Enfermeiro", "Instrutor", "Gestor"];
const NOME = ["Marcelo", "Dell'Aglio Gomes"];

/**
 * 06 · Marcelo Gomes. Bloco editorial de autoridade, sem arrogância: nome grande, papéis e uma apresentação
 * curta. Com `MIDIAS.marcelo` (foto profissional real), o retrato entra por máscara à esquerda; sem ela, a
 * composição é tipográfica. A equipe de professores vem logo abaixo (`Equipe`), só com perfis validados.
 */
/**
 * Faixa cinética: o nome atravessa a tela acompanhando a rolagem (texto inteiro e uma versão vazada).
 * Decorativa (aria-hidden): o nome legível está no H3 abaixo.
 */
function FaixaNome() {
  const ref = useRef<HTMLDivElement>(null);
  const reduzir = useReduzido();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(p, [0, 1], ["4%", "-28%"]);
  const x2 = useTransform(p, [0, 1], ["-30%", "2%"]);
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none mt-20 select-none overflow-hidden whitespace-nowrap lg:mt-28">
      <motion.p style={reduzir ? undefined : { x: x1 }} className="ge-t w-max text-[clamp(4.5rem,2rem+11vw,13rem)] !leading-[0.88] !tracking-[-0.05em] text-white [text-wrap:nowrap]">
        Marcelo Dell&apos;Aglio Gomes · Marcelo Dell&apos;Aglio Gomes
      </motion.p>
      <motion.p style={reduzir ? undefined : { x: x2 }} className="ge-t w-max text-[clamp(4.5rem,2rem+11vw,13rem)] !leading-[0.88] !tracking-[-0.05em] text-transparent [text-wrap:nowrap] [-webkit-text-stroke:1.5px_rgba(255,255,255,0.28)]">
        Fundador · Enfermeiro · Instrutor · Gestor · Fundador · Enfermeiro
      </motion.p>
    </div>
  );
}

export function Marcelo() {
  const foto = MIDIAS.marcelo;
  return (
    <section id="marcelo" aria-labelledby="marcelo-t" className={`relative overflow-hidden bg-[var(--azul-3)] text-white py-24 sm:py-32 lg:py-40`}>
      <div className={PX}>
      <div className={WRAP}>
        <div className="max-w-[880px]">
          <Marcador />
          <p className="ge-rotulo mb-5 text-white/60">Quem ensina na GETESP</p>
          <Linhas id="marcelo-t" className="ge-t ge-h2" linhas={["Quem ensina também", "conhece a prática."]} />
        </div>
      </div>
      </div>

      <FaixaNome />

      <div className={PX}>
      <div className={WRAP}>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-x-8">
          {foto && (
            <div className="lg:col-span-5">
              <div className="ge-foto relative aspect-[4/5] overflow-hidden bg-[var(--azul-2)]">
                <div className="ge-foto-interno absolute inset-0">
                  <Midia midia={foto} sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-[50%_25%]" />
                </div>
              </div>
            </div>
          )}

          <div className={foto ? "lg:col-span-6 lg:col-start-7 lg:self-end" : "lg:col-span-12"}>
            <Revela>
              <h3 className="ge-t text-[clamp(2.2rem,1.2rem+3vw,4.4rem)] !leading-[0.95] !tracking-[-0.035em]">
                {NOME.map((n, i) => (
                  <span key={n} className={`block ${i === 1 ? "text-white/45" : ""}`}>
                    {n}
                  </span>
                ))}
              </h3>
            </Revela>

            <div className={`mt-12 grid gap-10 ${foto ? "" : "lg:grid-cols-12 lg:gap-x-8"}`}>
              <Revela atraso={0.1} className={foto ? "" : "lg:col-span-5"}>
                <ul aria-label="Atuação" className="flex flex-wrap border-t border-white/15">
                  {PAPEIS.map((p, i) => (
                    <li key={p} style={{ ["--k" as string]: i } as React.CSSProperties} className="ge-papel flex w-1/2 items-center gap-3 border-b border-white/15 py-4 text-[16px] font-semibold sm:w-1/4 lg:w-1/2">
                      <span className="ge-num text-[12px] font-semibold text-[var(--ouro)]">{String(i + 1).padStart(2, "0")}</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </Revela>
              <Revela atraso={0.18} className={foto ? "" : "lg:col-span-6 lg:col-start-7"}>
                <p className="ge-t text-[clamp(1.2rem,1rem+0.7vw,1.6rem)] !font-semibold !leading-[1.3] !tracking-[-0.012em]">
                  Fundador da GETESP, Marcelo reúne a experiência de enfermeiro, instrutor e gestor na área da saúde.
                </p>
                <p className="ge-corpo mt-6 max-w-[52ch] text-white/70">
                  Em sala, o compromisso é compartilhar conhecimento de forma clara, didática e aplicável à realidade profissional, ao lado de uma equipe de professores com experiência assistencial.
                </p>
              </Revela>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
