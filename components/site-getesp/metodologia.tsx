"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ETAPAS, type Etapa } from "./dados";
import { Capitulo, EASE, Foto, Linhas, PX, Reveal, WRAP } from "./primitivos";

/** Estações que "levantam" do plano na prática e crescem no desenvolvimento (alturas em %). */
const ESTACOES = [
  { left: "16%", h: 18, h2: 10 },
  { left: "43%", h: 28, h2: 22 },
  { left: "70%", h: 38, h2: 36 },
];

/** Progresso fixo de cada etapa na versão sem fixação (mobile e movimento reduzido). */
const PARADA = [0.08, 0.46, 0.95];

/**
 * 05 · Metodologia imersiva (M04 + M05). No desktop, a cena fica fixa e a rolagem conduz a câmera:
 * CONHECER (o plano visto de frente, linhas de estudo) → PRATICAR (o plano tomba em perspectiva e as
 * estações de prática se levantam) → DESENVOLVER (a câmera se afasta e as estações crescem).
 * Com fotos/vídeos reais por etapa (`ETAPAS[].midia`), elas entram por máscara sobre a cena.
 * No mobile e com movimento reduzido: três capítulos empilhados, sem fixação longa.
 */
export function Metodologia({ numero }: { numero: string }) {
  return (
    <section id="metodologia" aria-labelledby="metodo-t" className="relative bg-[var(--azul)] text-white">
      <div className={`${PX} pt-24 lg:pt-36`}>
        <div className={WRAP}>
          <Reveal>
            <Capitulo n={numero}>Metodologia</Capitulo>
          </Reveal>
          <Linhas id="metodo-t" className="ge-display ge-h2 mt-8" linhas={["Da teoria", "à prática."]} />
        </div>
      </div>

      {/* Só CSS decide a versão (sem diferença entre servidor e navegador). */}
      <div className="hidden lg:motion-safe:block">
        <Fixa />
      </div>
      <div className="lg:motion-safe:hidden">
        <Empilhada />
      </div>
    </section>
  );
}

function Fixa() {
  const ref = useRef<HTMLDivElement>(null);
  const cena = useRef<HTMLDivElement>(null);
  const [etapa, setEtapa] = useState(0);
  const [p, setP] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    cena.current?.style.setProperty("--p", v.toFixed(4));
    setP(v);
    setEtapa(v < 0.34 ? 0 : v < 0.68 ? 1 : 2);
  });
  const atual = ETAPAS[etapa];

  return (
    <div ref={ref} className="ge-metodo relative">
      <div className={`sticky top-0 flex h-[100svh] items-center ${PX}`}>
        <div className={`${WRAP} grid h-[78svh] grid-cols-12 gap-10`}>
          <ol className="relative col-span-5 flex flex-col justify-center gap-10">
            {/* linha de progresso vertical */}
            <span aria-hidden="true" className="absolute bottom-[12%] left-0 top-[12%] w-px bg-white/15">
              <span className="absolute inset-x-0 top-0 block bg-[var(--ouro)]" style={{ height: `${p * 100}%` }} />
            </span>
            {ETAPAS.map((e, i) => (
              <li key={e.id} className={`pl-10 transition-[opacity,transform] duration-700 ${i === etapa ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-50"}`} aria-current={i === etapa ? "step" : undefined}>
                <p className="ge-mono text-sm text-[var(--ouro)]">{e.n}</p>
                <h3 className="ge-display mt-2 text-[clamp(2.4rem,4.4vw,4.4rem)]">{e.nome}</h3>
                <p className={`mt-3 max-w-[38ch] text-[17px] leading-relaxed text-white/75 transition-[max-height,opacity] duration-700 ${i === etapa ? "max-h-40 opacity-100" : "max-h-0 overflow-hidden opacity-0"}`}>{e.texto}</p>
              </li>
            ))}
          </ol>
          <div className="relative col-span-7 overflow-hidden rounded-[28px] bg-[radial-gradient(90%_80%_at_50%_30%,#123571_0%,#071b40_70%)] ring-1 ring-white/10">
            <Cena refCena={cena} />
            <MidiaEtapa etapa={atual} />
            <p className="ge-rotulo absolute bottom-6 left-6 text-white/60" aria-hidden="true">
              {atual.n} / {String(ETAPAS.length).padStart(2, "0")} · {atual.nome}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Empilhada() {
  return (
    <ol className={`${PX} mx-auto max-w-[1400px] space-y-16 pb-24 pt-14 lg:grid lg:grid-cols-3 lg:gap-8 lg:space-y-0`}>
      {ETAPAS.map((e, i) => (
        <li key={e.id}>
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-[radial-gradient(90%_80%_at_50%_30%,#123571_0%,#071b40_70%)] ring-1 ring-white/10">
              <Cena p={PARADA[i]} />
              {e.midia && (
                <div className="absolute inset-0">
                  <Foto midia={e.midia} sizes="100vw" />
                </div>
              )}
            </div>
            <p className="ge-mono mt-6 text-sm text-[var(--ouro)]">{e.n}</p>
            <h3 className="ge-display mt-2 text-[2.6rem]">{e.nome}</h3>
            <p className="mt-3 max-w-[40ch] text-[17px] leading-relaxed text-white/75">{e.texto}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/** A cena é só CSS 3D, conduzida pela variável --p (0 a 1). Nenhum equipamento ou procedimento é desenhado. */
function Cena({ p, refCena }: { p?: number; refCena?: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={refCena} aria-hidden="true" className="ge-cena absolute inset-0" style={p === undefined ? undefined : { ["--p" as string]: p }}>
      <div className="ge-plano">
        {[14, 24, 34, 44, 54].map((top, i) => (
          <span key={top} className="ge-texto-linha" style={{ top: `${top}%`, width: `${[62, 48, 70, 40, 56][i]}%` }} />
        ))}
        <span className="ge-texto-linha !bg-[var(--ouro)]" style={{ top: "70%", width: "22%" }} />
        {ESTACOES.map((s) => (
          <span key={s.left} className="ge-estacao-3d" style={{ left: s.left, ["--h" as string]: s.h, ["--h2" as string]: s.h2 }} />
        ))}
        <span className="ge-anel" style={{ width: "70%", aspectRatio: "1" }} />
        <span className="ge-anel" style={{ width: "100%", aspectRatio: "1" }} />
      </div>
    </div>
  );
}

function MidiaEtapa({ etapa }: { etapa: Etapa }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {etapa.midia && (
        <motion.div
          key={etapa.id}
          className="absolute inset-0"
          initial={{ clipPath: "inset(100% 0 0 0)", scale: 1.08 }}
          animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1, ease: EASE }}
        >
          <Foto midia={etapa.midia} sizes="60vw" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
