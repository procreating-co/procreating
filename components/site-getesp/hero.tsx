"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import { MIDIAS } from "./dados";
import { Acao, Marca, Midia, PX, tracoVital } from "./primitivos";

const i = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

/**
 * Quadro do hero enquanto não há fotografia ou vídeo real de treinamento: grade técnica, luz no azul da
 * marca e o traço de sinais vitais desenhado na entrada. É uma composição gráfica, não uma foto.
 */
function Composicao() {
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-[var(--azul-2)]">
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1600 1000">
        <defs>
          <pattern id="ge-hero-grade" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M50 0H0V50" fill="none" stroke="#fff" strokeOpacity="0.05" />
          </pattern>
          <radialGradient id="ge-hero-luz" cx="0.78" cy="0.36" r="0.7">
            <stop offset="0" stopColor="#000080" stopOpacity="0.85" />
            <stop offset="1" stopColor="#000080" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#ge-hero-luz)" />
        <rect width="1600" height="1000" fill="url(#ge-hero-grade)" />
        <path
          className="ge-traco"
          data-desenha="carga"
          pathLength={1}
          d={tracoVital({ largura: 1600, base: 300, batidas: 4, amplitude: 1.6, inicio: 0.55 })}
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * 01 · Hero. A imagem ocupa a tela inteira; ao rolar, a "câmera" aproxima (escala) e desce devagar,
 * enquanto o texto sobe e se despede, conduzindo aos cursos. Sem animação, tudo continua legível.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const escala = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const desce = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const sobe = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const some = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const m = MIDIAS.hero;

  return (
    <section ref={ref} id="inicio" aria-labelledby="hero-t" className="relative min-h-[100svh] overflow-hidden bg-[var(--azul)] text-white">
      {/* Imagem: cortina na entrada (CSS) + câmera no scroll (framer-motion) */}
      <div className="ge-hero-quadro absolute inset-0">
        <div className="ge-hero-interno absolute inset-0">
          <motion.div style={{ scale: escala, y: desce }} className="absolute inset-0 will-change-transform">
            {m ? <Midia midia={m} sizes="100vw" prioridade /> : <Composicao />}
          </motion.div>
        </div>
        <div aria-hidden="true" className="ge-hero-veu absolute inset-0" />
      </div>

      <motion.div style={{ y: sobe, opacity: some }} className={`relative z-10 flex min-h-[100svh] flex-col ${PX} pb-10 pt-8 sm:pt-10 lg:pb-12 lg:pl-[max(3rem,calc((100vw-1360px)/2))] lg:pt-12`}>
        <div className="ge-logo-revela">
          <Marca prioridade />
        </div>

        <div className="mt-auto max-w-[920px] pt-40 lg:pt-24">
          <p className="ge-rotulo ge-entra flex items-center gap-3 text-white/80" style={i(0)}>
            <span aria-hidden="true" className="h-px w-8 bg-[var(--ouro)]" />
            GETESP — Ensino e treinamento em saúde
          </p>
          <h1 id="hero-t" className="ge-t ge-h1 mt-6">
            {["Cursos e Treinamentos", "em Saúde."].map((l, n) => (
              <span key={l} className="ge-entra-linha">
                <span style={i(n)}>{l}</span>
              </span>
            ))}
          </h1>
          {/* H2 discreto: apoio ao H1, nunca competindo com ele. */}
          <h2 className="ge-entra ge-corpo mt-7 max-w-[54ch] !font-normal text-white/85" style={i(4)}>
            <span className="font-semibold text-white">Aprenda com quem atua na saúde.</span> Desenvolva habilidades com treinamento prático e orientação especializada.
          </h2>
          <div className="ge-entra mt-9 flex flex-wrap gap-3" style={i(5)}>
            <Acao href="#agenda" evento={["getesp_cta", { local: "hero", destino: "agenda" }]}>
              Ver próximas turmas
            </Acao>
            <Acao href="#sobre" tipo="contorno" evento={["getesp_cta", { local: "hero", destino: "sobre" }]}>
              Conhecer a GETESP
            </Acao>
          </div>
        </div>

        <div aria-hidden="true" className="ge-entra mt-12 hidden items-center gap-4 lg:flex" style={i(8)}>
          <span className="ge-rolar block" />
        </div>
      </motion.div>
    </section>
  );
}
