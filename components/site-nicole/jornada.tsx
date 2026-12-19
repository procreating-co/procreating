"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { JORNADA } from "./conteudo";
import { reduzMovimento } from "./camadas";

const pad = (n: number) => String(n).padStart(2, "0");
const N = JORNADA.etapas.length;

/**
 * J2 — jornada em 4 capítulos.
 * Desktop (≥ 900px, sem movimento reduzido): a seção fixa a tela e a rolagem avança os capítulos
 * (imagem abre por clip-path, texto troca, barra em 4 segmentos acompanha).
 * Mobile / movimento reduzido / sem JS: sequência linear comum, sem prender a rolagem.
 */
export function Jornada() {
  const sec = useRef<HTMLElement>(null);
  const [fixo, setFixo] = useState(false);
  const [ativa, setAtiva] = useState(0);
  const { scrollYProgress } = useScroll({ target: sec, offset: ["start start", "end end"] });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (min-height: 560px)");
    const avaliar = () => setFixo(mq.matches && !reduzMovimento());
    avaliar();
    mq.addEventListener("change", avaliar);
    return () => mq.removeEventListener("change", avaliar);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (fixo) setAtiva(Math.min(N - 1, Math.max(0, Math.floor(p * N * 0.999))));
  });

  return (
    <section ref={sec} id="jornada" className="sn-j2" data-fixo={fixo ? "" : undefined} aria-labelledby="sn-j2-t" style={{ ["--n" as string]: N }}>
      <div className="sn-j2__pin">
        <header className="sn-j2__topo">
          <p className="sn-rotulo">03 · Jornada</p>
          <h2 id="sn-j2-t" className="sn-h2">
            {JORNADA.h2.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </h2>
        </header>

        {fixo && <Progresso p={scrollYProgress} ativa={ativa} />}

        <ol className="sn-j2__lista">
          {JORNADA.etapas.map((e, i) => (
            <li
              key={e.nome}
              className="sn-j2__etapa"
              data-estado={!fixo ? undefined : i === ativa ? "ativa" : i < ativa ? "passou" : "vem"}
              aria-hidden={fixo && i !== ativa ? true : undefined}
            >
              <figure className="sn-j2__foto">
                <Image src={e.foto.src} alt={e.foto.alt} width={e.foto.largura} height={e.foto.altura} sizes="(min-width: 900px) 34vw, 88vw" style={{ objectPosition: e.foto.foco }} />
                {e.foto.ia && <figcaption className="sn-selo">Ilustração gerada por IA · provisória</figcaption>}
              </figure>
              <div className="sn-j2__texto">
                <p className="sn-j2__num" aria-hidden="true">
                  {pad(i + 1)}
                </p>
                <h3 className="sn-j2__nome">
                  <span className="sn-sr">Etapa {i + 1} de {N}: </span>
                  {e.nome}
                </h3>
                <p className="sn-j2__p">{e.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Segmento({ p, i }: { p: MotionValue<number>; i: number }) {
  const s = useTransform(p, [i / N, (i + 1) / N], [0, 1], { clamp: true });
  return (
    <span className="sn-j2__seg">
      <motion.span style={{ scaleX: s }} />
    </span>
  );
}

function Progresso({ p, ativa }: { p: MotionValue<number>; ativa: number }) {
  return (
    <div className="sn-j2__prog" aria-hidden="true">
      {JORNADA.etapas.map((e, i) => (
        <div key={e.nome} className="sn-j2__marco" data-ativo={i === ativa ? "" : undefined}>
          <Segmento p={p} i={i} />
          <span>
            {pad(i + 1)} {e.nome}
          </span>
        </div>
      ))}
    </div>
  );
}
