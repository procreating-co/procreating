"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import { MIDIAS } from "./dados";
import { TituloCinetico, useReduzido } from "./movimento";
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
 * 01 · Hero cinematográfico.
 *  · Entrada: o quadro abre por cortina, a fotografia real surge por máscara vertical e assenta (escala),
 *    o H1 entra palavra por palavra (máscara + escala + desfoque) e o traço vital se desenha. Sem preloader:
 *    o conteúdo é HTML desde o primeiro byte e os CTAs ficam clicáveis durante toda a animação.
 *  · Profundidade: grade, fotografia e texto andam em velocidades diferentes ao rolar.
 *  · Saída: o palco azul se recolhe num quadro com cantos arredondados, revelando o branco da agenda.
 * Com `MIDIAS.hero` (vídeo ou foto ampla de treinamento), a mídia ocupa a tela inteira; até lá, a única
 * foto real disponível entra como "janela documental", sem ser esticada além da sua resolução.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const escala = useTransform(p, [0, 1], [1, 1.14]);
  const desce = useTransform(p, [0, 1], ["0%", "12%"]);
  const sobe = useTransform(p, [0, 1], ["0%", "-18%"]);
  const some = useTransform(p, [0, 0.7], [1, 0]);
  const fotoY = useTransform(p, [0, 1], ["0%", "-22%"]);
  const fotoEscala = useTransform(p, [0, 1], [1, 1.12]);
  // Recolhimento do palco: inset e cantos crescem com a rolagem.
  const recolhe = useTransform(p, [0.08, 0.9], [0, 1]);
  const clip = useTransform(recolhe, (v) => `inset(0% ${(v * 3).toFixed(2)}% ${(v * 6).toFixed(2)}% ${(v * 3).toFixed(2)}% round 0 0 ${(v * 28).toFixed(1)}px ${(v * 28).toFixed(1)}px)`);
  // Movimento reduzido: nada acompanha a rolagem (o hero fica estático e inteiro).
  const reduzir = useReduzido();
  const amplo = MIDIAS.hero;
  const janela = amplo ? null : (MIDIAS.galeria.find((g) => g.tipo === "imagem") ?? null);

  return (
    <section ref={ref} id="inicio" aria-labelledby="hero-t" className="relative min-h-[100svh] bg-white">
      <motion.div style={reduzir ? undefined : { clipPath: clip }} className="ge-hero-palco relative min-h-[100svh] overflow-hidden bg-[var(--azul)] text-white">
        <div className="ge-hero-quadro absolute inset-0">
          <div className="ge-hero-interno absolute inset-0">
            <motion.div style={reduzir ? undefined : { scale: escala, y: desce }} className="absolute inset-0 will-change-transform">
              {amplo ? <Midia midia={amplo} sizes="100vw" prioridade /> : <Composicao />}
            </motion.div>
          </div>
          <div aria-hidden="true" className="ge-hero-veu absolute inset-0" />
        </div>

        {janela && (
          <motion.figure style={reduzir ? undefined : { y: fotoY }} className="ge-hero-janela absolute right-[max(3rem,calc((100vw-1360px)/2))] top-[16%] z-[5] hidden w-[min(40vw,600px)] lg:block">
            <div className="ge-hero-janela-quadro relative aspect-[1072/751] overflow-hidden">
              <motion.div style={reduzir ? undefined : { scale: fotoEscala }} className="absolute inset-0">
                <div className="ge-hero-janela-foto absolute inset-0">
                  <Midia midia={janela} sizes="(min-width: 1024px) 40vw, 0px" prioridade />
                </div>
              </motion.div>
            </div>
            <figcaption className="ge-entra mt-4 flex items-baseline gap-3 text-[12.5px] text-white/60" style={i(9)}>
              <span className="ge-num font-semibold text-[var(--ouro)]">GETESP</span>
              {janela.legenda}
            </figcaption>
          </motion.figure>
        )}

        <motion.div style={reduzir ? undefined : { y: sobe, opacity: some }} className={`relative z-10 flex min-h-[100svh] flex-col ${PX} pb-10 pt-8 sm:pt-10 lg:pb-12 lg:pl-[max(3rem,calc((100vw-1360px)/2))] lg:pt-12`}>
          <div className="ge-logo-revela">
            <Marca prioridade />
          </div>

          {janela && (
            <figure className="ge-hero-janela mt-10 lg:hidden">
              <div className="ge-hero-janela-quadro relative aspect-[1072/751] overflow-hidden">
                <div className="ge-hero-janela-foto absolute inset-0">
                  <Midia midia={janela} sizes="(max-width: 1023px) 100vw, 0px" />
                </div>
              </div>
            </figure>
          )}

          <div className={`mt-auto max-w-[920px] ${janela ? "pt-10 lg:max-w-[52vw] lg:pt-24" : "pt-40 lg:pt-24"}`}>
            <p className="ge-rotulo ge-entra flex items-center gap-3 text-white/80" style={i(0)}>
              <span aria-hidden="true" className="h-px w-8 bg-[var(--ouro)]" />
              GETESP — Ensino e treinamento em saúde
            </p>
            <TituloCinetico id="hero-t" className="ge-t ge-h1 mt-6" linhas={["Cursos e Treinamentos", "em Saúde."]} />
            {/* H2 discreto: apoio ao H1, nunca competindo com ele. */}
            <h2 className="ge-entra ge-corpo mt-7 max-w-[54ch] !font-normal text-white/85" style={i(6)}>
              <span className="font-semibold text-white">Aprenda com quem atua na saúde.</span> Desenvolva habilidades com treinamento prático e orientação especializada.
            </h2>
            <div className="ge-entra mt-9 flex flex-wrap gap-3" style={i(7)}>
              <Acao href="#agenda" evento={["getesp_cta", { local: "hero", destino: "agenda" }]}>
                Ver próximas turmas
              </Acao>
              <Acao href="#sobre" tipo="contorno" evento={["getesp_cta", { local: "hero", destino: "sobre" }]}>
                Conhecer a GETESP
              </Acao>
            </div>
          </div>

          <div aria-hidden="true" className="ge-entra mt-12 hidden items-center gap-4 lg:flex" style={i(10)}>
            <span className="ge-rolar block" />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
