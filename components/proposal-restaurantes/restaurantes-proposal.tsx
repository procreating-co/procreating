"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { ArrowDown, CalendarDays, Pause, Play } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { whatsappHref, type PropostaRestaurante } from "./config";
import type { Video } from "./data";
import { Documentario } from "./documentario";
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
 * Ordem: Capa → 01 Posicionamento → 02 Seu próximo mês → 03 O primeiro passo (documentário
 * gratuito) → 04 Projeto 2027 (com o investimento) → 05 Nosso processo → 06 Encerramento.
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
  const { abertura } = proposta;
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
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-black">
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
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" aria-hidden="true" />

      <div className={`relative ${PX} pb-14 pt-32 sm:pb-20 lg:pb-24`}>
        <div className={WRAP}>
          {proposta.logo && (
            <Reveal>
              <div className="relative mb-8 h-14 w-40">
                <Image src={proposta.logo.src} alt={proposta.logo.alt} fill sizes="160px" className="object-contain object-left" priority />
              </div>
            </Reveal>
          )}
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
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center justify-between gap-6 sm:mt-12"
          >
            <a
              href="#posicionamento"
              onClick={(e) => {
                e.preventDefault();
                rolarPara("posicionamento");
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

function Encerramento() {
  const { proposta } = useProposta();
  return (
    <section id="encerramento" className={`bg-black ${PX} pb-16 pt-24 text-white lg:pb-20 lg:pt-36`}>
      <div className={WRAP}>
        <Reveal>
          <p className="flex items-center gap-3.5 font-mono text-[0.72rem] uppercase tracking-[0.28em] text-white/75 sm:text-[0.8rem]">
            <span className="h-px w-8 bg-white/35 sm:w-12" aria-hidden="true" />
            06 — Procreating Co. × {proposta.nome}
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[14ch] font-display text-[clamp(2.6rem,7vw,6.5rem)] font-light leading-[0.98] tracking-tight">
            Vamos começar pela sua história?
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 font-display text-[clamp(1.2rem,2.4vw,1.9rem)] font-light tracking-tight text-white/65">
            O primeiro vídeo é por nossa conta.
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
        </Reveal>

        <footer className="mt-28 border-t border-white/10 pt-10 lg:mt-40">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-white/85">
                <ProcreatingMark className="size-6" />
                <span className="text-sm font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
              </div>
              <p className="mt-5 font-display text-2xl font-light tracking-tight text-white/70 sm:text-3xl">
                Grandes negócios merecem grandeza.
              </p>
            </div>
            <p className="max-w-xs font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-white/40 sm:text-right">
              Imagens marcadas como ilustrativas ou referência não são trabalhos da Procreating.
            </p>
          </div>
        </footer>
      </div>
    </section>
  );
}

/** CTA persistente só no mobile: depois do documentário, fora das seções que já têm CTA ou interação. */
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
      const doc = document.getElementById("documentario")?.getBoundingClientRect();
      const passou = !!doc && doc.bottom < 0;
      setVisivel(passou && !naTela("encerramento") && !naTela("presenca") && !naTela("investimento"));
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
          href={whatsappHref(proposta.whatsapp.digits, proposta.whatsapp.documentario)}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-black shadow-[0_2px_12px_rgba(0,0,0,0.25)] md:hidden"
        >
          <WhatsappIcon className="size-4" />
          Primeiro vídeo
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
          <Posicionamento />
          <PresencaDigital />
          <Documentario />
          <Projeto2027 />
          <Processo />
          <Encerramento />

          <CtaMovel />
          <VideoModal video={video} onClose={() => setVideo(null)} />
        </main>
      </MotionConfig>
    </PropostaProvider>
  );
}
