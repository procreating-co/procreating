"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MIDIAS } from "./dados";
import { useReduzido } from "./movimento";
import { Acao, Marca, PX, tracoVital } from "./primitivos";

const i = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

/**
 * Fundo enquanto não existe vídeo: grade técnica, luz no azul da marca e o traço vital. Composição
 * gráfica, não fotografia (a foto real da turma não é mais usada no hero).
 */
function Composicao() {
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-[var(--azul-2)]">
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1600 1000">
        <defs>
          <pattern id="ge-hero-grade" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M50 0H0V50" fill="none" stroke="#fff" strokeOpacity="0.045" />
          </pattern>
          <radialGradient id="ge-hero-luz" cx="0.72" cy="0.38" r="0.75">
            <stop offset="0" stopColor="#000080" stopOpacity="0.8" />
            <stop offset="1" stopColor="#000080" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#ge-hero-luz)" />
        <rect width="1600" height="1000" fill="url(#ge-hero-grade)" />
        <path className="ge-traco" data-desenha="carga" pathLength={1} d={tracoVital({ largura: 1600, base: 330, batidas: 3, amplitude: 1.4, inicio: 0.6 })} fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/**
 * Vídeo de fundo: autoplay, muted, loop, playsInline, poster e object-fit cover.
 *  · movimento reduzido → não toca sozinho (fica o poster; a pessoa pode dar play);
 *  · autoplay bloqueado ou erro → fica o poster, sem quebrar nada;
 *  · botão discreto de pausa/reprodução (WCAG 2.2.2), acima de todas as camadas.
 * O estado vem dos eventos do próprio elemento (o autoplay pode começar antes da hidratação).
 */
function useVideoFundo() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduzido = useReduzido();
  const [tocando, setTocando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sinc = () => setTocando(!v.paused);
    const erro = () => setFalhou(true);
    v.addEventListener("play", sinc);
    v.addEventListener("pause", sinc);
    v.addEventListener("error", erro);
    if (reduzido) v.pause();
    else v.play().catch(sinc);
    sinc();
    return () => {
      v.removeEventListener("play", sinc);
      v.removeEventListener("pause", sinc);
      v.removeEventListener("error", erro);
    };
  }, [reduzido]);
  const alternar = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setFalhou(true));
    else v.pause();
  };
  return { ref, reduzido, tocando, falhou, alternar };
}

function VideoFundo({ src, poster, controle }: { src: string; poster: string; controle: ReturnType<typeof useVideoFundo> }) {
  return (
    <video
      ref={controle.ref}
      className="absolute inset-0 size-full object-cover"
      src={controle.falhou ? undefined : src}
      poster={poster}
      muted
      loop
      playsInline
      autoPlay={!controle.reduzido}
      preload="metadata"
      aria-hidden="true"
    />
  );
}

function BotaoVideo({ controle }: { controle: ReturnType<typeof useVideoFundo> }) {
  if (controle.falhou) return null;
  return (
    <button type="button" onClick={controle.alternar} aria-label={controle.tocando ? "Pausar vídeo de fundo" : "Reproduzir vídeo de fundo"} className="ge-hero-pausa">
      {controle.tocando ? (
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
          <path d="M3 1.5v9M9 1.5v9" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      ) : (
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
          <path d="M3 1.5l7.5 4.5L3 10.5z" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}

/**
 * 01 · Hero. Mídia em tela cheia (vídeo quando houver), véu escuro e uma única mensagem.
 * Entrada: a mídia abre por máscara; o H1 sobe por linhas; o subtítulo e o CTA vêm depois.
 * Rolagem: a mídia aproxima e o palco se recolhe num quadro, entregando a página à agenda.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReduzido();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const escala = useTransform(p, [0, 1], [1, 1.12]);
  const sobe = useTransform(p, [0, 1], ["0%", "-16%"]);
  const some = useTransform(p, [0, 0.6], [1, 0]);
  const recolhe = useTransform(p, [0.1, 0.95], [0, 1]);
  const clip = useTransform(recolhe, (v) => `inset(0% ${(v * 3).toFixed(2)}% ${(v * 7).toFixed(2)}% ${(v * 3).toFixed(2)}% round 0 0 ${(v * 24).toFixed(1)}px ${(v * 24).toFixed(1)}px)`);
  const video = MIDIAS.heroVideo;
  const controle = useVideoFundo();

  return (
    <section ref={ref} id="inicio" aria-labelledby="hero-t" className="relative bg-white">
      <motion.div style={reduzir ? undefined : { clipPath: clip }} className="relative min-h-[100svh] overflow-hidden bg-[var(--azul-3)] text-white">
        <div className="ge-hero-quadro absolute inset-0">
          <motion.div style={reduzir ? undefined : { scale: escala }} className="absolute inset-0 will-change-transform">
            {video ? <VideoFundo src={video.src} poster={video.poster} controle={controle} /> : <Composicao />}
          </motion.div>
          <div aria-hidden="true" className="ge-hero-veu pointer-events-none absolute inset-0" />
        </div>

        <motion.div style={reduzir ? undefined : { y: sobe, opacity: some }} className={`relative z-10 flex min-h-[100svh] flex-col ${PX} pb-12 pt-8 sm:pt-10 lg:pb-16 lg:pl-[max(3rem,calc((100vw-1360px)/2))] lg:pt-12`}>
          <div className="ge-logo-revela">
            <Marca tamanho="pequena" prioridade />
          </div>

          <div className="mt-auto max-w-[1000px] pt-40">
            <p className="ge-rotulo ge-entra text-white/70" style={i(0)}>
              GETESP — Educação em saúde
            </p>
            <h1 id="hero-t" className="ge-t ge-h1 mt-6 !text-[clamp(2.9rem,1rem+6.4vw,7.4rem)] !leading-[0.9]">
              {["Cursos e Treinamentos", "em Saúde."].map((l, n) => (
                <span key={l} className="ge-entra-linha">
                  <span style={i(n * 1.6)}>{l}</span>
                  {n === 0 && " "}
                </span>
              ))}
            </h1>
            <h2 className="ge-entra mt-8 max-w-[40ch] text-[clamp(1.05rem,0.95rem+0.4vw,1.3rem)] font-normal leading-snug text-white/80" style={i(6)}>
              Conhecimento que se desenvolve na prática.
            </h2>
            <div className="ge-entra mt-10" style={i(8)}>
              <Acao href="#turmas" evento={["getesp_cta", { local: "hero", destino: "turmas" }]}>
                Explorar cursos
              </Acao>
            </div>
          </div>
        </motion.div>

        {video && <BotaoVideo controle={controle} />}
        {video?.provisorio && <p className="absolute bottom-4 right-16 z-10 text-[11px] text-white/45">Imagem ilustrativa{video.credito ? ` · ${video.credito}` : ""}</p>}
      </motion.div>
    </section>
  );
}
