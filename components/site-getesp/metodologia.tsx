"use client";

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useId, useRef, useState } from "react";
import { ETAPAS } from "./dados";
import { Linhas, Marcador, Midia, PX, Revela, WRAP, tracoVital } from "./primitivos";

const N = ETAPAS.length;
const TRACO = tracoVital({ largura: 1000, base: 470, batidas: N, amplitude: 2, inicio: 0.32 });
const TONS = ["#0c2552", "#0a2050", "#0b1d6b"];

function Grade() {
  const id = `ge-met-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1000 700">
      <defs>
        <pattern id={id} width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M50 0H0V50" fill="none" stroke="#fff" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <rect width="1000" height="700" fill={`url(#${id})`} />
    </svg>
  );
}

/** Faixa [início, fim] do capítulo i no progresso 0–1 da cena. */
const faixa = (i: number) => [i / N, (i + 1) / N] as const;

/** Camada visual de um capítulo: entra por máscara (de baixo para cima) quando o capítulo começa. */
function Camada({ p, i }: { p: MotionValue<number>; i: number }) {
  const [a] = faixa(i);
  const corte = useTransform(p, i === 0 ? [0, 1] : [a - 0.08, a + 0.04], i === 0 ? [0, 0] : [100, 0]);
  const clip = useTransform(corte, (v) => `inset(${v}% 0 0 0)`);
  const y = useTransform(p, [0, 1], ["6%", "-6%"]);
  const e = ETAPAS[i];
  return (
    <motion.div style={{ clipPath: clip, backgroundColor: TONS[i % TONS.length] }} className="absolute inset-0">
      {e.midia ? (
        <motion.div style={{ y }} className="absolute -inset-y-[8%] inset-x-0">
          <Midia midia={e.midia} sizes="55vw" />
        </motion.div>
      ) : (
        <motion.span
          aria-hidden="true"
          style={{ y }}
          className="ge-t ge-num absolute -right-[2%] top-[4%] select-none text-[clamp(12rem,20vw,22rem)] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.18)]"
        >
          {e.n}
        </motion.span>
      )}
    </motion.div>
  );
}

/** Texto de um capítulo: troca sequencial (sai um, entra o outro), sem sobreposição. */
function Texto({ i, ativa }: { i: number; ativa: number }) {
  const e = ETAPAS[i];
  return (
    <li data-estado={i === ativa ? "ativo" : i < ativa ? "antes" : "depois"} aria-current={i === ativa ? "step" : undefined} className="ge-met-texto absolute inset-0 flex flex-col justify-center">
      <p className="ge-num text-[14px] font-semibold text-[var(--ouro)]">{e.n}</p>
      <h3 className="ge-t mt-3 text-[clamp(2.4rem,1.6rem+2.4vw,4rem)]">{e.nome}</h3>
      <p className="ge-corpo mt-5 max-w-[34ch] text-white/80">{e.texto}</p>
    </li>
  );
}

function Barra({ p, i }: { p: MotionValue<number>; i: number }) {
  const [a, b] = faixa(i);
  const x = useTransform(p, [a, b], [0, 1]);
  return (
    <span className="relative h-[3px] w-10 overflow-hidden bg-white/20">
      <motion.span style={{ scaleX: x }} className="absolute inset-0 origin-left bg-[var(--vermelho)]" />
    </span>
  );
}

/** Cena fixa (desktop, com movimento): três capítulos no mesmo quadro. */
function Cena() {
  const trilho = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: trilho, offset: ["start start", "end end"] });
  const linha = useTransform(p, [0.02, 0.96], [0.04, 1]);
  const gradeY = useTransform(p, [0, 1], ["0%", "-4%"]);
  const comFotos = ETAPAS.some((e) => e.midia);
  const [ativa, setAtiva] = useState(0);
  useMotionValueEvent(p, "change", (v) => setAtiva(Math.min(N - 1, Math.max(0, Math.floor(v * N)))));

  return (
    <div ref={trilho} className="ge-met-cena relative hidden lg:block" style={{ height: `${N * 80 + 100}svh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className={`${WRAP} grid grid-cols-12 items-center gap-8`}>
          <div className="relative col-span-7 aspect-[10/7] overflow-hidden rounded-[2px] bg-[var(--azul-2)] [perspective:1200px]">
            {ETAPAS.map((e, i) => (
              <Camada key={e.id} p={p} i={i} />
            ))}
            <motion.div style={{ y: gradeY }} className="absolute -inset-y-[4%] inset-x-0">
              <Grade />
            </motion.div>
            {!comFotos && (
              <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1000 700">
                <path d={TRACO} fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="3" strokeLinejoin="round" />
                <motion.path style={{ pathLength: linha }} d={TRACO} fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
              </svg>
            )}
            <div className="absolute inset-x-7 bottom-6 flex items-center justify-end gap-1.5" aria-hidden="true">
              {ETAPAS.map((e, i) => (
                <Barra key={e.id} p={p} i={i} />
              ))}
            </div>
          </div>
          <ol className="relative col-span-4 col-start-9 h-[22rem]">
            {ETAPAS.map((e, i) => (
              <Texto key={e.id} i={i} ativa={ativa} />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/**
 * 04 · Estrutura e metodologia. No desktop, scroll cinematográfico: a cena fica fixa e os três capítulos
 * trocam por máscara, com camadas em profundidades diferentes e o traço vital completando-se com a rolagem.
 * No mobile (e com movimento reduzido), os capítulos ficam empilhados, sem cena fixa.
 */
export function Metodologia() {
  return (
    <section id="metodologia" aria-labelledby="metodo-t" className={`relative bg-[var(--azul)] text-white ${PX} pt-24 sm:pt-28 lg:pt-36`}>
      <div className={`${WRAP} grid gap-8 lg:grid-cols-12 lg:items-end`}>
        <div className="lg:col-span-8">
          <Marcador />
          <Linhas id="metodo-t" className="ge-t ge-h2" linhas={["Não basta conhecer o procedimento.", "É preciso praticar."]} />
        </div>
        <Revela atraso={0.15} className="lg:col-span-4">
          <p className="ge-corpo max-w-[40ch] text-white/75">Os treinamentos da GETESP combinam conhecimento técnico, orientação profissional e atividades práticas que aproximam o aluno da realidade da assistência em saúde.</p>
        </Revela>
      </div>

      <Cena />

      <ol className={`ge-met-lista ${WRAP} mt-14 pb-20 lg:hidden`}>
        {ETAPAS.map((e, i) => (
          <Revela as="li" key={e.id} atraso={0.05} className="border-t border-white/15 py-10">
            <div className="relative mb-7 aspect-[16/10] overflow-hidden rounded-[2px]" style={{ backgroundColor: TONS[i % TONS.length] }}>
              {e.midia ? (
                <Midia midia={e.midia} sizes="100vw" />
              ) : (
                <>
                  <Grade />
                  <span aria-hidden="true" className="ge-t ge-num absolute -right-2 -top-4 text-[11rem] leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.2)]">
                    {e.n}
                  </span>
                </>
              )}
            </div>
            <p className="ge-num text-[14px] font-semibold text-[var(--ouro)]">{e.n}</p>
            <h3 className="ge-t mt-3 text-[clamp(2rem,1.4rem+2.2vw,3rem)]">{e.nome}</h3>
            <p className="ge-corpo mt-4 max-w-[34ch] text-white/75">{e.texto}</p>
          </Revela>
        ))}
      </ol>
      <div aria-hidden="true" className="hidden h-24 lg:block" />
    </section>
  );
}
