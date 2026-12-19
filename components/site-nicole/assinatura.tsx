"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ASSINATURA, type Foto } from "./conteudo";
import { modoLeve } from "./camadas";

/** Posição de cada plano no espaço (vw / vh / profundidade em px). Pares alternam lados. */
const LUGAR = [
  { x: -22, y: -6, r: -2 },
  { x: 20, y: 4, r: 1.5 },
  { x: -16, y: 10, r: 1 },
  { x: 24, y: -10, r: -1.5 },
  { x: -24, y: 2, r: 2 },
  { x: 14, y: 8, r: -1 },
];
const PASSO = 900;

/**
 * 3D-3 — momento imersivo da assinatura: um corredor em perspectiva CSS. Os planos de foto
 * ficam em profundidades diferentes e a rolagem leva a "câmera" através deles, com a luz vinho
 * ao fundo. Só CSS 3D + transform (GPU), sem WebGL.
 * Fallback: com movimento reduzido, economia de dados, 2G ou aparelho modesto, vira uma
 * composição estática em grade (o mesmo conteúdo, sem rolagem presa). No mobile, 4 planos.
 */
export function Assinatura() {
  const sec = useRef<HTMLElement>(null);
  const [imersivo, setImersivo] = useState(false);
  const [qtd, setQtd] = useState(ASSINATURA.planos.length);
  const { scrollYProgress } = useScroll({ target: sec, offset: ["start start", "end end"] });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const avaliar = () => {
      setImersivo(!modoLeve());
      setQtd(mq.matches ? ASSINATURA.planos.length : 4);
    };
    avaliar();
    mq.addEventListener("change", avaliar);
    return () => mq.removeEventListener("change", avaliar);
  }, []);

  const planos = ASSINATURA.planos.slice(0, qtd);
  const fundo = (qtd - 1) * PASSO;
  const z = useTransform(scrollYProgress, [0, 0.82], [-PASSO * 0.6, fundo + PASSO * 0.4]);
  const luz = useTransform(scrollYProgress, [0, 0.5, 1], [0.35, 0.8, 1]);
  const texto = useTransform(scrollYProgress, [0.7, 0.92], [0, 1]);
  const textoY = useTransform(scrollYProgress, [0.7, 0.92], [40, 0]);

  return (
    <section ref={sec} id="assinatura" className="sn-ass" data-imersivo={imersivo ? "" : undefined} aria-labelledby="sn-ass-t" style={{ ["--q" as string]: qtd }}>
      <div className="sn-ass__pin">
        <p className="sn-rotulo sn-ass__rotulo">04 · Assinatura</p>
        {imersivo && <motion.div className="sn-ass__luz" style={{ opacity: luz }} aria-hidden="true" />}
        <div className="sn-ass__cena">
          <motion.div className="sn-ass__mundo" style={imersivo ? { z } : undefined}>
            {planos.map((f, i) => (
              <Plano key={f.id} f={f} i={i} z={imersivo ? z : null} />
            ))}
          </motion.div>
        </div>
        <motion.div className="sn-ass__texto" style={imersivo ? { opacity: texto, y: textoY } : undefined}>
          <h2 id="sn-ass-t" className="sn-h2 sn-h2--claro">
            {ASSINATURA.h2.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </h2>
          <p>{ASSINATURA.texto}</p>
        </motion.div>
      </div>
    </section>
  );
}

/** Um plano do corredor: some suavemente ao chegar perto da câmera (e ao longe), sem poluir a cena. */
function Plano({ f, i, z }: { f: Foto; i: number; z: MotionValue<number> | null }) {
  const l = LUGAR[i % LUGAR.length];
  const zero = useTransform(() => 1);
  const perto = useTransform(z ?? zero, (v) => {
    const local = v - i * PASSO;
    if (local > 160) return Math.max(0, 1 - (local - 160) / 420);
    if (local < -2400) return Math.max(0, 1 - (-2400 - local) / 1200);
    return 1;
  });
  return (
    <motion.figure
      className="sn-ass__plano"
      style={z ? { opacity: perto, transform: `translate3d(${l.x}vw, ${l.y}vh, ${-i * PASSO}px) rotate(${l.r}deg)` } : undefined}
    >
      <Image src={f.src} alt={f.alt} width={f.largura} height={f.altura} sizes="(min-width: 900px) 26vw, 46vw" style={{ objectPosition: f.foco }} />
      {f.ia ? <figcaption className="sn-selo">Ilustração gerada por IA · provisória</figcaption> : <figcaption className="sn-selo sn-selo--real">Trabalho da Nicole</figcaption>}
    </motion.figure>
  );
}
