"use client";

import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { MIDIAS } from "./dados";
import { Acao, Foto, PX, WRAP } from "./primitivos";

/** Camadas do túnel: profundidade (z) e tom. A câmera atravessa todas com a rolagem. */
const CAMADAS: { z: number; tom?: "ouro" | "cheia" }[] = [
  { z: -2600, tom: "cheia" },
  { z: -2250 },
  { z: -1900, tom: "ouro" },
  { z: -1550 },
  { z: -1200 },
  { z: -850, tom: "ouro" },
  { z: -500 },
  { z: -150 },
];

const H1 = ["O conhecimento prepara.", "A prática transforma."];

/**
 * 01 · Hero imersivo (M04). Sequência cinematográfica ligada à rolagem: a câmera avança por camadas
 * até o núcleo; com mídia real (vídeo/foto de treinamento), uma janela se abre até a tela inteira.
 * O título e os botões são HTML estático: legíveis e clicáveis desde o primeiro quadro, sem JS.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [pausado, setPausado] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => ref.current?.style.setProperty("--p", v.toFixed(4)));
  const midia = MIDIAS.hero;

  return (
    <section ref={ref} id="inicio" aria-labelledby="hero-t" className="ge-palco text-white">
      <div className="ge-pin">
        <div aria-hidden="true" className="ge-grade" />
        <div aria-hidden="true" className="ge-tunel">
          <div className="ge-tunel-mundo">
            {CAMADAS.map((c, i) => (
              <div key={i} className="ge-camada" data-tom={c.tom} style={{ ["--z" as string]: c.z }}>
                {c.tom === "cheia" && (
                  <div className="ge-nucleo">
                    <span className="ge-cruz" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {midia && (
          <div className="ge-janela" ref={(el) => void (videoRef.current = el?.querySelector("video") ?? null)}>
            <Foto midia={midia} sizes="100vw" prioridade />
          </div>
        )}
        <div className="ge-veu" />

        <div className={`ge-hero-conteudo ${PX}`}>
          <div className={`${WRAP} relative flex h-full flex-col justify-end pb-10 pt-28 lg:pb-14`}>
            <p aria-hidden="true" className="ge-conceito ge-display pointer-events-none absolute inset-x-0 top-[34%] text-center text-[clamp(2.2rem,6vw,5.6rem)] text-white">
              Do conhecimento
              <br />
              <span className="text-[var(--ouro)]">à prática.</span>
            </p>

            <div className="ge-hero-texto">
              <p className="ge-rotulo ge-entra mb-6 text-[var(--gelo)] lg:mb-8" style={{ ["--d" as string]: "0.1s" }}>
                <span className="text-[var(--ouro)]">GETESP</span> / Ensino e treinamento em saúde
              </p>
              <h1 id="hero-t" className="ge-display ge-h1 max-w-[12ch]">
                {H1.map((l, i) => (
                  <span key={l} className="ge-linha">
                    <span className="ge-sobe" style={{ ["--i" as string]: i }}>
                      {i === 1 ? (
                        <>
                          A prática <span className="text-[var(--ouro)]">transforma.</span>
                        </>
                      ) : (
                        l
                      )}
                    </span>
                  </span>
                ))}
              </h1>
              <div className="mt-8 grid gap-7 lg:mt-10 lg:grid-cols-12 lg:items-end">
                <p className="ge-entra ge-lead max-w-[44ch] text-white/80 lg:col-span-6" style={{ ["--d" as string]: "0.7s" }}>
                  Cursos e treinamentos em saúde que conectam aprendizado, desenvolvimento técnico e experiências práticas de capacitação.
                </p>
                <div className="ge-entra flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end" style={{ ["--d" as string]: "0.85s" }}>
                  <Acao href="#cronograma">Ver próximos cursos</Acao>
                  <Acao href="#escola" tipo="contorno" className="text-white">
                    Conheça a GETESP
                  </Acao>
                </div>
              </div>
            </div>

            <div className="mt-10 flex items-center gap-4 lg:mt-12">
              <span className="ge-rotulo shrink-0 text-white/55">Role</span>
              <span aria-hidden="true" className="relative h-px flex-1 bg-white/15">
                <span className="ge-fio absolute inset-0 bg-[var(--ouro)]" />
              </span>
              {midia?.tipo === "video" && (
                <button
                  type="button"
                  onClick={() => {
                    const v = videoRef.current;
                    if (!v) return;
                    if (v.paused) void v.play();
                    else v.pause();
                    setPausado(v.paused);
                  }}
                  className="ge-rotulo rounded-full border border-white/30 px-4 py-2 text-white/80"
                >
                  {pausado ? "Reproduzir vídeo" : "Pausar vídeo"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
