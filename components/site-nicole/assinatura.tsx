"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ASSINATURA } from "./conteudo";
import { modoLeve } from "./camadas";

/**
 * 3D-3 — experiência imersiva da assinatura, em fundo vinho.
 * Dois planos reais em profundidade numa cena com perspectiva CSS (sem WebGL):
 *  · principal: o close do rosto, revelado por máscara enquanto a cena gira para a frente;
 *  · frente: o detalhe das mãos com o perfume, mais próximo, com parallax mais rápido.
 * Tudo guiado pela rolagem natural (a seção não prende a tela). A fotografia nunca é encoberta:
 * os planos chegam ao repouso com o rosto inteiro visível.
 * Fallback: movimento reduzido, economia de dados ou aparelho modesto → composição estática.
 */
export function Assinatura({ eyebrow }: { eyebrow: string }) {
  const sec = useRef<HTMLElement>(null);
  const [vivo, setVivo] = useState(false);
  const [largo, setLargo] = useState(true);
  const { scrollYProgress: p } = useScroll({ target: sec, offset: ["start end", "end start"] });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const avaliar = () => {
      setVivo(!modoLeve());
      setLargo(mq.matches);
    };
    avaliar();
    mq.addEventListener("change", avaliar);
    return () => mq.removeEventListener("change", avaliar);
  }, []);

  const k = largo ? 1 : 0.55; // amplitude menor no mobile
  const rotY = useTransform(p, [0.05, 0.5, 0.95], [-18 * k, 0, 6 * k]);
  const rotX = useTransform(p, [0.05, 0.5, 0.95], [7 * k, 0, -3 * k]);
  const mascara = useTransform(p, [0.08, 0.42], ["inset(22% 18% 22% 18%)", "inset(0% 0% 0% 0%)"]);
  const escala = useTransform(p, [0.08, 0.5], [1.22, 1]);
  const frenteY = useTransform(p, [0, 1], [220 * k, -160 * k]);
  const frenteX = useTransform(p, [0, 1], [-30 * k, 20 * k]);
  const brilho = useTransform(p, [0.1, 0.5], [0, 1]);

  const { principal, frente } = ASSINATURA;
  return (
    <section id="beleza" ref={sec} className="sn-ass" data-tema="vinho" data-vivo={vivo ? "" : undefined} aria-labelledby="sn-ass-t">
      <div className="sn-ass__texto">
        <p className="sn-eyebrow">{eyebrow}</p>
        <h2 id="sn-ass-t" className="sn-h2">
          {ASSINATURA.h2}
        </h2>
        <p className="sn-ass__p">{ASSINATURA.texto}</p>
      </div>

      <div className="sn-ass__cena">
        <motion.div className="sn-ass__mundo" style={vivo ? { rotateY: rotY, rotateX: rotX } : undefined}>
          <motion.div className="sn-ass__plano sn-ass__principal" style={vivo ? { clipPath: mascara } : undefined}>
            <motion.div className="sn-ass__zoom" style={vivo ? { scale: escala } : undefined}>
              <Image src={principal.src} alt={principal.alt} width={principal.largura} height={principal.altura} sizes="(min-width: 900px) 34vw, 74vw" style={{ objectPosition: principal.foco }} />
            </motion.div>
            {vivo && <motion.span className="sn-ass__luz" style={{ opacity: brilho }} />}
          </motion.div>
          <motion.div className="sn-ass__plano sn-ass__frente" style={vivo ? { y: frenteY, x: frenteX, z: 160 } : undefined}>
            <Image src={frente.src} alt="" width={frente.largura} height={frente.altura} sizes="(min-width: 900px) 16vw, 36vw" style={{ objectPosition: frente.foco }} />
          </motion.div>
        </motion.div>
      </div>

      <blockquote className="sn-ass__destaque">
        <p>{ASSINATURA.destaque}</p>
      </blockquote>
    </section>
  );
}
