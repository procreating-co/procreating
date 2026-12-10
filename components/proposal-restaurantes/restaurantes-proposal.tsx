"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { ArrowDown, CalendarDays, Pause, Play } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { whatsappHref, type PropostaRestaurante } from "./config";
import type { Video } from "./data";
import { EstudoPerfil, Formatos, Oportunidades } from "./estudo";
import { Posicionamento } from "./posicionamento";
import { PresencaDigital } from "./presenca-digital";
import { PropostaProvider, Reveal, VideoModal, WhatsappIcon, prefereMenosMovimento, useProposta } from "./primitives";
import { Processo } from "./processo";
import { Projeto2027 } from "./projeto-2027";

/**
 * Proposta criativa para restaurantes — modelo de prospecção 2027.
 * Mesma página para a base (`/proposta/restaurantes`) e para as versões personalizadas
 * (`/proposta/restaurantes/<slug>`): tudo que muda vem de `proposta` (ver `config.ts`).
 *
 * Ordem: Capa → 01 Posicionamento → 02 Seu próximo mês → 03 O que fazemos (estratégia e
 * entregas → investimento → como fazemos, passo a passo) → 04 Encerramento.
 */

const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1400px]";

function rolarPara(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: prefereMenosMovimento() ? "auto" : "smooth", block: "start" });
}

/** Marca fixa no topo: visível no início, some suavemente ao rolar (sem afetar o layout). */
function Topo() {
  const [visivel, setVisivel] = useState(true);
  useEffect(() => {
    const onScroll = () => setVisivel(window.scrollY < 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      aria-hidden={!visivel}
      className={`pointer-events-none fixed left-5 top-5 z-40 flex items-center gap-2 text-white/85 transition-[opacity,transform] duration-500 motion-reduce:transition-none lg:left-9 lg:top-8 ${
        visivel ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
      }`}
    >
      <ProcreatingMark className="size-5" />
      <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating</span>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// CAPA
// ────────────────────────────────────────────────────────────────────────────────────────────

function Capa() {
  const { proposta } = useProposta();
  const { abertura, estudo } = proposta;
  const ref = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);
  const pausadoPeloUsuario = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const autoplay = !prefereMenosMovimento() && !conn?.saveData;
    const onPlay = () => setTocando(true);
    const onPause = () => setTocando(false);
    const onTime = () => {
      if (abertura.fimLoop && v.currentTime >= abertura.fimLoop) v.currentTime = 0;
    };
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("timeupdate", onTime);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && autoplay && !pausadoPeloUsuario.current) v.play().catch(() => setTocando(false));
      else v.pause();
    });
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("timeupdate", onTime);
    };
  }, [abertura.fimLoop]);

  const alternar = () => {
    const v = ref.current;
    if (!v) return;
    pausadoPeloUsuario.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <section className={`relative flex flex-col justify-end overflow-hidden bg-black ${estudo ? "min-h-[82svh] lg:min-h-[86vh]" : "min-h-[100svh]"}`}>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src={abertura.video.src}
        poster={abertura.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className={`absolute inset-0 ${estudo ? "bg-black/55" : "bg-gradient-to-t from-black via-black/40 to-black/20"}`} aria-hidden="true" />
      {estudo && <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black to-transparent" aria-hidden="true" />}

      <div className={`relative ${PX} pb-14 pt-32 sm:pb-20 lg:pb-24`}>
        <div className={WRAP}>
          {proposta.logo && (
            <Reveal>
              <div className="relative mb-8 h-14 w-40">
                <Image src={proposta.logo.src} alt={proposta.logo.alt} fill sizes="160px" className="object-contain object-left" priority />
              </div>
            </Reveal>
          )}
          {estudo ? (
            <>
              <Reveal delay={0.08}>
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-white/70">Procreating Co. | {estudo.rotulo}</p>
              </Reveal>
              <Reveal delay={0.14}>
                <h1 className="mt-6 max-w-[17ch] font-display text-[clamp(2.4rem,6.4vw,5.75rem)] font-light leading-[0.98] tracking-tight text-white">
                  {estudo.capa.titulo}
                </h1>
              </Reveal>
              <Reveal delay={0.22}>
                <p className="mt-6 max-w-[52ch] text-[clamp(1rem,1.6vw,1.25rem)] leading-relaxed text-white/70 sm:mt-8">{estudo.capa.sub}</p>
              </Reveal>
            </>
          ) : (
          <>
          <Reveal delay={0.12}>
            <h1 className="font-display font-light tracking-tight text-white">
              <span className="block break-words text-[clamp(3rem,11vw,9.5rem)] leading-[0.9]">{proposta.nome},</span>{" "}
              <span className="mt-4 block max-w-[22ch] text-[clamp(1.7rem,4.4vw,3.75rem)] leading-[1.05] text-white/90 sm:mt-6">
                sua imagem está à altura da qualidade dos seus pratos?
              </span>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <h2 className="mt-6 max-w-[40ch] font-display text-[clamp(1.1rem,2vw,1.6rem)] font-light leading-snug tracking-tight text-white/70 sm:mt-8">
              A vontade de conhecer seu restaurante começa muito antes da reserva.
            </h2>
          </Reveal>
          </>
          )}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center justify-between gap-6 sm:mt-12"
          >
            <a
              href={estudo ? "#estudo" : "#posicionamento"}
              onClick={(e) => {
                e.preventDefault();
                rolarPara(estudo ? "estudo" : "posicionamento");
              }}
              className="group inline-flex min-h-11 items-center gap-3 text-white/60 transition-colors hover:text-white"
            >
              <span className="h-px w-8 bg-white/40" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.25em]">Role para entender</span>
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none" />
            </a>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-4 right-5 flex items-center gap-3 sm:right-8 lg:right-12">
        {estudo && (
          <span className="hidden font-mono text-[9px] uppercase tracking-[0.18em] text-white/45 sm:inline">
            Imagens: produção Procreating Co. · referência
          </span>
        )}
        <button
          type="button"
          onClick={alternar}
          aria-label={tocando ? "Pausar vídeo de fundo" : "Reproduzir vídeo de fundo"}
          className="flex size-10 items-center justify-center rounded-full border border-white/30 text-white/80 transition-colors hover:border-white hover:text-white"
        >
          {tocando ? <Pause className="size-4" /> : <Play className="size-4 translate-x-[1px]" />}
        </button>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 06 · Encerramento
// ────────────────────────────────────────────────────────────────────────────────────────────

function Encerramento({ n = "03" }: { n?: string }) {
  const { proposta } = useProposta();
  return (
    <section id="encerramento" className={`bg-black ${PX} pb-16 pt-24 text-white lg:pb-20 lg:pt-36`}>
      <div className={WRAP}>
        <Reveal>
          <p className="flex items-center gap-3.5 font-mono text-[0.72rem] uppercase tracking-[0.28em] text-white/75 sm:text-[0.8rem]">
            <span className="h-px w-8 bg-white/35 sm:w-12" aria-hidden="true" />
            {n} — Procreating Co. × {proposta.nome}
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[14ch] font-display text-[clamp(2.6rem,7vw,6.5rem)] font-light leading-[0.98] tracking-tight">
            Vamos começar pela sua história?
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-[34ch] font-display text-[clamp(1.2rem,2.4vw,1.9rem)] font-light leading-snug tracking-tight text-white/65">
            Em uma reunião de alinhamento, desenhamos juntos o próximo mês do seu restaurante.
          </p>
        </Reveal>
        <Reveal delay={0.14}>
          <a
            href={proposta.agendamento}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-12 inline-flex min-h-14 items-center gap-3 bg-white px-7 text-base font-medium text-black transition-colors hover:bg-white/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <CalendarDays className="size-5" />
            Agendar minha primeira produção.
          </a>
          {proposta.estudo && (
            <a
              href={whatsappHref(proposta.whatsapp.digits, proposta.whatsapp.mensagem)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-14 items-center gap-3 border border-white/40 px-7 text-base font-medium text-white transition-colors hover:border-white sm:ml-4"
            >
              <WhatsappIcon className="size-5" />
              Conversar pelo WhatsApp
            </a>
          )}
        </Reveal>

        <footer className="mt-28 border-t border-white/10 pt-10 lg:mt-40">
          <div className="flex items-center gap-2.5 text-white/85">
            <ProcreatingMark className="size-6" />
            <span className="text-sm font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
          </div>
          <p className="mt-5 font-display text-2xl font-light tracking-tight text-white/70 sm:text-3xl">
            Grandes negócios merecem grandeza.
          </p>
        </footer>
      </div>
    </section>
  );
}

/** CTA persistente só no mobile: depois do "Seu próximo mês", fora das seções que já têm CTA ou interação. */
function CtaMovel() {
  const { proposta } = useProposta();
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    let raf = 0;
    const naTela = (id: string) => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return !!r && r.top < window.innerHeight && r.bottom > 0;
    };
    const calc = () => {
      raf = 0;
      const presenca = (document.getElementById("presenca") ?? document.getElementById("estudo"))?.getBoundingClientRect();
      const passou = !!presenca && presenca.bottom < 0;
      setVisivel(passou && !naTela("encerramento") && !naTela("presenca") && !naTela("estudo") && !naTela("investimento"));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(calc);
    };
    calc();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <AnimatePresence>
      {visivel && (
        <motion.a
          href={whatsappHref(proposta.whatsapp.digits, proposta.whatsapp.mensagem)}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-black shadow-[0_2px_12px_rgba(0,0,0,0.25)] md:hidden"
        >
          <WhatsappIcon className="size-4" />
          Conversar
        </motion.a>
      )}
    </AnimatePresence>
  );
}

export function RestaurantesProposal({ proposta }: { proposta: PropostaRestaurante }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const [video, setVideo] = useState<Video | null>(null);

  return (
    <PropostaProvider value={{ proposta, abrirVideo: setVideo }}>
      <MotionConfig reducedMotion="user">
        <main className="relative overflow-x-clip bg-black font-sans text-white">
          <motion.div aria-hidden="true" style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/70" />
          <Topo />

          <Capa />
          {proposta.estudo ? (
            <>
              <EstudoPerfil />
              <Formatos />
              <Projeto2027 n="03" compacto />
              <Oportunidades n="04" />
              <Encerramento n="05" />
            </>
          ) : (
            <>
              <Posicionamento />
              <PresencaDigital />
              <Projeto2027 />
              <Processo />
              <Encerramento />
            </>
          )}

          <CtaMovel />
          <VideoModal video={video} onClose={() => setVideo(null)} />
        </main>
      </MotionConfig>
    </PropostaProvider>
  );
}
