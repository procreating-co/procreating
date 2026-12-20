"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { JORNADA } from "./conteudo";
import { reduzMovimento } from "./camadas";

const pad = (n: number) => String(n).padStart(2, "0");
const N = JORNADA.etapas.length;

/**
 * J2 — scroll cinematográfico em quatro capítulos.
 * Desktop (≥ 900 × 600, sem movimento reduzido): o palco fixa; uma fotografia principal fica em
 * destaque e troca a cada capítulo (escala, profundidade e perspectiva), o texto evolui ao lado
 * e o indicador marca 01/04 — 04/04. A rolagem é a natural da página (sem scroll artificial).
 * Mobile / movimento reduzido / sem JS: capítulos em sequência, com revelação suave de imagem.
 */
export function Jornada({ numero }: { numero: string }) {
  const palco = useRef<HTMLDivElement>(null);
  const [fixo, setFixo] = useState(false);
  const [ativa, setAtiva] = useState(0);
  const { scrollYProgress } = useScroll({ target: palco, offset: ["start start", "end end"] });
  const giro = useTransform(scrollYProgress, [0, 1], [-5, 5]);
  // modo em sequência: a linha do tempo da Leiteria Verão ("Datas") — preenche com spring e um ponto acompanha
  const lista = useRef<HTMLOListElement>(null);
  const { scrollYProgress: pl } = useScroll({ target: lista, offset: ["start 65%", "end 65%"] });
  const linha = useSpring(pl, { stiffness: 140, damping: 30, mass: 0.3 });
  const ponto = useTransform(linha, (v) => `${Math.min(1, Math.max(0, v)) * 100}%`);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (min-height: 600px)");
    const avaliar = () => setFixo(mq.matches && !reduzMovimento());
    avaliar();
    mq.addEventListener("change", avaliar);
    return () => mq.removeEventListener("change", avaliar);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (fixo) setAtiva(Math.min(N - 1, Math.max(0, Math.floor(p * N * 0.9999))));
  });

  return (
    <section id="experiencia" className="sn-j2" data-tema="claro" data-fixo={fixo ? "" : undefined} aria-labelledby="sn-j2-t">
      <header className="sn-j2__abre">
        <p className="sn-rot">
          <span>{numero}</span> A experiência
        </p>
        <h2 id="sn-j2-t" className="sn-h2">
          {JORNADA.h2}
        </h2>
        <p className="sn-j2__intro">{JORNADA.texto}</p>
      </header>

      <div ref={palco} className="sn-j2__palco" style={{ ["--n" as string]: N }}>
        <div className="sn-j2__pin">
          <motion.div className="sn-j2__quadro" style={fixo ? { rotateY: giro } : undefined} aria-hidden={fixo ? true : undefined}>
            {fixo &&
              JORNADA.etapas.map((e, i) => (
                <div key={e.rotulo} className="sn-j2__img" data-estado={i === ativa ? "ativa" : i < ativa ? "passou" : "vem"} data-pb={e.pb ? "" : undefined}>
                  <Image src={e.foto.src} alt="" width={e.foto.largura} height={e.foto.altura} sizes="40vw" style={{ objectPosition: e.foto.foco }} />
                </div>
              ))}
          </motion.div>

          {!fixo && (
            <div className="sn-j2__linha" aria-hidden="true">
              <motion.span className="sn-j2__linha-cheia" style={{ scaleY: linha }} />
              <motion.span className="sn-j2__ponto" style={{ top: ponto }} />
            </div>
          )}
          <ol ref={lista} className="sn-j2__lista">
            {JORNADA.etapas.map((e, i) => (
              <li key={e.rotulo} className="sn-j2__cap" data-estado={!fixo ? undefined : i === ativa ? "ativa" : i < ativa ? "passou" : "vem"} aria-current={fixo && i === ativa ? "step" : undefined}>
                {!fixo && (
                  <figure className="sn-j2__foto" data-pb={e.pb ? "" : undefined} data-revela="">
                    <Image src={e.foto.src} alt={e.foto.alt} width={e.foto.largura} height={e.foto.altura} sizes="(min-width: 900px) 40vw, 92vw" style={{ objectPosition: e.foto.foco }} />
                  </figure>
                )}
                <div className="sn-j2__texto">
                  <p className="sn-j2__num">
                    <span>{pad(i + 1)}</span>/{pad(N)} <span className="sn-j2__rot">{e.rotulo}</span>
                  </p>
                  <h3 className="sn-j2__t">{e.titulo}</h3>
                  <p className="sn-j2__p">{e.texto}</p>
                </div>
              </li>
            ))}
          </ol>

          {fixo && <Progresso p={scrollYProgress} ativa={ativa} />}
        </div>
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
      <span className="sn-j2__cont">
        {pad(ativa + 1)}/{pad(N)}
      </span>
      <div className="sn-j2__segs">
        {JORNADA.etapas.map((e, i) => (
          <Segmento key={e.rotulo} p={p} i={i} />
        ))}
      </div>
    </div>
  );
}
