"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import {
  CASES_AUTORAIS,
  CASES_GASTRONOMIA,
  CONTATO,
  ENTREGAVEIS,
  ESCOPO_COMPLEMENTAR,
  ETAPAS,
  FRENTES,
  HERO,
  IMG,
  INVESTIMENTO,
  OFERTA,
  POSICIONAMENTO_IMAGENS,
  PROCESSO_IMAGENS,
  PUBLICACOES,
  ROTULO_ORIGEM,
  pad2,
  totalPublicacoes,
  whatsappHref,
  type Case,
  type Midia,
  type Video,
} from "./data";
import { OrigemNota, Reveal, SectionLabel, VideoModal, WhatsappIcon } from "./primitives";
import { PresencaDigital } from "./presenca-digital";

/**
 * `/proposta/restaurantes` — proposta comercial da Procreating Co. para gastronomia
 * (restaurantes, bares, cafeterias, hotéis). Reutilizável para qualquer casa: nada aqui é
 * específico de um cliente. Mesma linguagem das propostas `nikoba`/`urbancompany` (preto e
 * off-white, display light, rótulos mono numerados, `Reveal` no scroll, barra de progresso).
 *
 * Todo conteúdo editável (quantidades, frentes, feed/calendário, portfólio, contato,
 * investimento) está em `./data.ts`.
 */

const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1400px]";

const reduzMovimento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function rolarPara(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: reduzMovimento() ? "auto" : "smooth", block: "start" });
}

/** Imagem editorial com nota de procedência opcional abaixo. */
function Foto({ m, className, sizes, priority, nota = true, tone = "light" }: { m: Midia; className: string; sizes: string; priority?: boolean; nota?: boolean; tone?: "light" | "dark" }) {
  return (
    <figure>
      <div className={`relative overflow-hidden bg-black/10 ${className}`}>
        <Image src={m.src} alt={m.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
      {nota && ROTULO_ORIGEM[m.origem] && (
        <figcaption className="mt-2">
          <OrigemNota origem={m.origem} tone={tone} />
        </figcaption>
      )}
    </figure>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// HERO
// ────────────────────────────────────────────────────────────────────────────────────────────

function Hero() {
  const ref = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);
  const pausadoPeloUsuario = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const autoplay = !reduzMovimento() && !conn?.saveData;

    const tentarTocar = () => {
      if (pausadoPeloUsuario.current) return;
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => setTocando(false));
    };
    const onPlay = () => setTocando(true);
    const onPause = () => setTocando(false);
    // Corta o loop antes da assinatura de marca no fim do vídeo de referência.
    const onTime = () => {
      if (v.currentTime >= HERO.fimLoop) v.currentTime = 0;
    };
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("timeupdate", onTime);

    // Só toca enquanto visível (economiza bateria/dados fora da primeira dobra).
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && autoplay) tentarTocar();
      else v.pause();
    });
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("timeupdate", onTime);
    };
  }, []);

  const alternar = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      pausadoPeloUsuario.current = false;
      v.play().catch(() => {});
    } else {
      pausadoPeloUsuario.current = true;
      v.pause();
    }
  };

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-black">
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src={HERO.video.src}
        poster={HERO.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/25" aria-hidden="true" />

      <div className={`relative ${PX} pb-14 pt-32 sm:pb-20 lg:pb-24`}>
        <div className={WRAP}>
          <Reveal delay={0.05}>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.3em] text-white/80 sm:text-[0.8rem]">
              Procreating Co. <span className="text-white/40">/</span> Gastronomia
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <h1 className="mt-6 max-w-[15ch] font-display text-[clamp(2.6rem,7.4vw,7rem)] font-light leading-[0.98] tracking-tight text-white">
              Seu restaurante merece ser desejado antes mesmo da primeira visita.
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Produção audiovisual, fotografia e estratégia criativa para restaurantes que querem transformar a qualidade da sua
              experiência em uma presença digital à altura.
            </p>
          </Reveal>
          <Reveal delay={0.28} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-6">
            <a
              href="#proposta"
              onClick={(e) => {
                e.preventDefault();
                rolarPara("proposta");
              }}
              className="group inline-flex min-h-12 items-center gap-3 border-b border-white/50 pb-1 font-display text-xl font-light tracking-tight text-white transition-colors hover:border-white sm:text-2xl"
            >
              Conheça a proposta
              <ArrowDown className="size-5 transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none" />
            </a>
            <span className="flex items-center gap-3 text-white/45">
              <span className="h-px w-8 bg-white/30" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.25em]">Role para entender</span>
            </span>
          </Reveal>
        </div>
      </div>

      <div className="absolute bottom-4 right-5 flex items-center gap-3 sm:right-8 lg:right-12">
        <OrigemNota origem={HERO.video.origem} className="hidden max-w-[16rem] text-right sm:block" />
        <button
          type="button"
          onClick={alternar}
          aria-label={tocando ? "Pausar vídeo de fundo" : "Reproduzir vídeo de fundo"}
          className="flex size-10 items-center justify-center rounded-full border border-white/30 text-white/80 transition-colors hover:border-white hover:text-white"
        >
          {tocando ? <Pause className="size-4" /> : <Play className="size-4 translate-x-[1px]" />}
        </button>
      </div>
      <OrigemNota origem={HERO.video.origem} className="absolute left-5 top-[4.5rem] sm:hidden" />
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · Posicionamento (claro)
// ────────────────────────────────────────────────────────────────────────────────────────────

function Posicionamento() {
  const { principal, secundaria, terciaria } = POSICIONAMENTO_IMAGENS;
  return (
    <section id="posicionamento" className={`bg-[#f4f3f1] ${PX} py-24 text-[#0a0a0a] lg:py-36`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="01" tone="light">
            Posicionamento
          </SectionLabel>
        </Reveal>

        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Reveal delay={0.06}>
              <h2 className="font-display text-[clamp(2.3rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
                Antes de escolher uma mesa, as pessoas escolhem uma imagem.
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="mt-10 max-w-lg space-y-5 text-base leading-relaxed text-black/60 sm:text-lg">
                <p>
                  A experiência de um restaurante começa muito antes de o cliente chegar à porta. Começa naquilo que ele vê, no
                  que sente e na expectativa que constrói sobre a casa.
                </p>
                <p>
                  Nosso trabalho é traduzir em imagem tudo aquilo que torna o seu restaurante especial: a gastronomia, a
                  atmosfera, as pessoas e os detalhes que fazem parte da experiência.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Composição assimétrica: uma vertical grande + duas menores deslocadas. */}
          <div className="grid grid-cols-12 gap-3 sm:gap-4 lg:col-span-6">
            <Reveal className="col-span-7 sm:col-span-7">
              <Foto m={principal} className="aspect-[4/5]" sizes="(min-width: 1024px) 28vw, 56vw" nota={false} />
            </Reveal>
            <div className="col-span-5 flex flex-col gap-3 pt-16 sm:gap-4 sm:pt-24">
              <Reveal delay={0.08}>
                <Foto m={secundaria} className="aspect-[4/5]" sizes="(min-width: 1024px) 20vw, 40vw" nota={false} />
              </Reveal>
              <Reveal delay={0.14}>
                <Foto m={terciaria} className="aspect-square" sizes="(min-width: 1024px) 20vw, 40vw" nota={false} />
              </Reveal>
            </div>
            <div className="col-span-12">
              <OrigemNota origem={principal.origem} tone="light" />
            </div>
          </div>
        </div>

        <Reveal className="mt-20 lg:mt-32">
          <span className="block h-px w-16 bg-black/25" aria-hidden="true" />
          <p className="mt-10 max-w-[18ch] font-display text-[clamp(2rem,5vw,4.25rem)] font-light leading-[1.04] tracking-tight lg:ml-auto lg:text-right">
            A imagem precisa estar à altura da experiência.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 02 · Produção de conteúdo (escuro)
// ────────────────────────────────────────────────────────────────────────────────────────────

function Proposta() {
  const pilares = [
    { n: pad2(OFERTA.duracaoDias), txt: "dias de conteúdo." },
    { n: pad2(OFERTA.captacoes), txt: OFERTA.captacoes === 1 ? "captação planejada." : "captações planejadas." },
    { n: "01", txt: "identidade audiovisual." },
  ];
  return (
    <section id="proposta" className={`scroll-mt-0 bg-black ${PX} py-24 text-white lg:py-36`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02">Produção de conteúdo</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-10 max-w-[16ch] font-display text-[clamp(2.5rem,6.6vw,6rem)] font-light leading-[0.98] tracking-tight">
            Um mês de conteúdo. Uma produção planejada.
          </h2>
        </Reveal>

        <div className="mt-16 grid border-t border-white/15 sm:grid-cols-3 lg:mt-24">
          {pilares.map((p, i) => (
            <Reveal key={p.txt} delay={i * 0.1}>
              <div className={`py-8 sm:py-10 ${i > 0 ? "border-t border-white/15 sm:border-l sm:border-t-0 sm:pl-8" : ""} ${i < 2 ? "sm:pr-8" : ""}`}>
                <p className="font-display text-[clamp(4.5rem,12vw,10rem)] font-light leading-[0.85] tracking-tight">{p.n}</p>
                <p className="mt-4 font-display text-xl font-light tracking-tight text-white/70 sm:text-2xl">{p.txt}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <div className="max-w-md space-y-5 text-base leading-relaxed text-white/60 sm:text-lg">
              <p>
                Planejamos e produzimos os materiais necessários para construir uma presença digital consistente ao longo dos
                próximos {OFERTA.duracaoDias} dias.
              </p>
              <p>
                Da definição criativa à entrega final, organizamos a produção para que o seu restaurante tenha conteúdo de
                qualidade sem precisar improvisar a cada nova publicação.
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
            {PROCESSO_IMAGENS.map((m, i) => (
              <Reveal key={m.src} delay={i * 0.08} className={i === 1 ? "mt-12 sm:mt-20" : ""}>
                <Foto m={m} className="aspect-[4/5]" sizes="(min-width: 1024px) 26vw, 46vw" nota={false} />
              </Reveal>
            ))}
            <div className="col-span-2">
              <OrigemNota origem={PROCESSO_IMAGENS[0].origem} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 03 · Entregáveis (claro)
// ────────────────────────────────────────────────────────────────────────────────────────────

function ExemploEntregavel({ tipo }: { tipo: (typeof ENTREGAVEIS)[number]["exemplo"] }) {
  if (tipo === "reels")
    return (
      <div className="flex gap-2">
        {[IMG.fogo, IMG.drinkEspuma, IMG.azulejos].map((m) => (
          <div key={m.src} className="relative aspect-[9/16] w-1/3 max-w-[96px] overflow-hidden bg-black">
            <Image src={m.src} alt="" fill sizes="96px" className="object-cover" />
            <Play className="absolute bottom-2 left-2 size-3.5 text-white" aria-hidden="true" />
          </div>
        ))}
      </div>
    );
  if (tipo === "fotos")
    return (
      <div className="grid max-w-[300px] grid-cols-3 gap-2">
        {[IMG.massaFresca, IMG.bartender, IMG.mesaPosta, IMG.loucas, IMG.salaoNoite, IMG.castanhas].map((m) => (
          <div key={m.src} className="relative aspect-[4/5] overflow-hidden bg-black/10">
            <Image src={m.src} alt="" fill sizes="96px" className="object-cover" />
          </div>
        ))}
      </div>
    );
  if (tipo === "carrosseis")
    return (
      <div className="relative h-[150px] w-[180px]">
        {[IMG.jantarVelas, IMG.encontro, IMG.pratosMesa].map((m, i) => (
          <div
            key={m.src}
            className="absolute aspect-[4/5] w-[104px] overflow-hidden border border-[#f4f3f1] bg-black"
            style={{ left: i * 36, top: i * 6, zIndex: 3 - i }}
          >
            <Image src={m.src} alt="" fill sizes="104px" className="object-cover" />
          </div>
        ))}
      </div>
    );
  // Calendário — mini-mapa com a MESMA distribuição da seção 05.
  const dias = new Map(PUBLICACOES.map((p) => [p.dia, p.formato]));
  return (
    <div className="grid w-[196px] grid-cols-7 gap-1" aria-hidden="true">
      {Array.from({ length: OFERTA.duracaoDias }, (_, i) => {
        const f = dias.get(i + 1);
        return (
          <span
            key={i}
            className={`aspect-square ${
              f === "reel" ? "bg-black" : f === "carrossel" ? "border border-black bg-black/25" : f === "foto" ? "bg-black/45" : "border border-dashed border-black/20"
            }`}
          />
        );
      })}
    </div>
  );
}

function Entregaveis() {
  return (
    <section id="entregaveis" className={`bg-[#f4f3f1] ${PX} py-24 text-[#0a0a0a] lg:py-36`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="03" tone="light">
            Entregáveis
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-10 max-w-[18ch] font-display text-[clamp(2.3rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            Tudo o que precisamos para construir o seu próximo mês.
          </h2>
        </Reveal>

        <ol className="mt-14 lg:mt-20">
          {ENTREGAVEIS.map((e, i) => (
            <li key={e.titulo}>
              <Reveal delay={i * 0.05}>
                <div className="grid gap-6 border-t border-black/12 py-10 md:grid-cols-12 md:items-center md:gap-8 lg:py-14">
                  <p className="font-display text-[clamp(4.5rem,11vw,9rem)] font-light leading-[0.8] tracking-tight md:col-span-3">
                    {pad2(e.n)}
                  </p>
                  <div className="md:col-span-5">
                    <h3 className="font-display text-2xl font-normal tracking-tight sm:text-3xl">{e.titulo}</h3>
                    <p className="mt-3 max-w-md text-base leading-relaxed text-black/60">{e.desc}</p>
                  </div>
                  <div className="md:col-span-4 md:flex md:justify-end">
                    <ExemploEntregavel tipo={e.exemplo} />
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="border-t border-black/12" />

        <Reveal>
          <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <p className="max-w-xl font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-black/55">
              {ESCOPO_COMPLEMENTAR}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-black/55 lg:text-right">
              {pad2(OFERTA.reels)} Reels + {pad2(OFERTA.publicacoesFotograficas)} publicações fotográficas ={" "}
              <span className="text-black">{totalPublicacoes()} publicações planejadas</span>. As publicações fotográficas são
              compostas a partir do acervo de {OFERTA.fotografias} fotografias.
            </p>
          </div>
        </Reveal>

        {INVESTIMENTO && (
          <Reveal>
            <div className="mt-16 border-t border-black/12 pt-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/55">Investimento</p>
              <p className="mt-3 font-display text-[clamp(2rem,5vw,3.5rem)] font-light tracking-tight">{INVESTIMENTO.valor}</p>
              <p className="mt-1 text-black/60">{INVESTIMENTO.condicao}</p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 04 · Frentes criativas (escuro)
// ────────────────────────────────────────────────────────────────────────────────────────────

function Frentes({ abrirVideo }: { abrirVideo: (v: Video) => void }) {
  const [ativa, setAtiva] = useState(0);
  const f = FRENTES[ativa];

  return (
    <section id="frentes" className={`bg-black ${PX} py-24 text-white lg:py-36`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="04">Direção criativa</SectionLabel>
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-end">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 className="max-w-[16ch] font-display text-[clamp(2.3rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
              Existe muito mais para mostrar do que o cardápio.
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-white/60 sm:text-lg">
              Cada restaurante possui uma identidade própria. A nossa produção parte daquilo que torna a casa única, construindo
              diferentes possibilidades de conteúdo a partir da sua essência.
            </p>
          </Reveal>
        </div>

        {/* Desktop: lista à esquerda, palco vertical à direita. */}
        <div className="mt-16 hidden gap-12 lg:grid lg:grid-cols-12">
          <ul className="lg:col-span-6">
            {FRENTES.map((fr, i) => {
              const on = i === ativa;
              return (
                <li key={fr.id} className="border-t border-white/12 last:border-b">
                  <button
                    type="button"
                    onClick={() => setAtiva(i)}
                    onMouseEnter={() => setAtiva(i)}
                    onFocus={() => setAtiva(i)}
                    aria-pressed={on}
                    className="group flex w-full items-baseline gap-8 py-7 text-left"
                  >
                    <span className={`w-12 font-mono text-sm transition-colors ${on ? "text-white" : "text-white/35"}`}>{fr.n}</span>
                    <span className="flex-1">
                      <span className={`block font-display text-4xl font-light tracking-tight transition-colors xl:text-5xl ${on ? "text-white" : "text-white/40 group-hover:text-white/70"}`}>
                        {fr.titulo}
                      </span>
                      <span
                        className={`grid transition-[grid-template-rows,opacity] duration-500 motion-reduce:transition-none ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                      >
                        <span className="overflow-hidden">
                          <span className="block max-w-md pt-3 text-base leading-relaxed text-white/60">{fr.desc}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#0c0c0c]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={f.id}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Image src={f.imagem.src} alt={f.imagem.alt} fill sizes="36vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" aria-hidden="true" />
              <button
                type="button"
                onClick={() => abrirVideo(f.video)}
                className="group absolute bottom-5 left-5 inline-flex min-h-11 items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white"
              >
                <span className="flex size-11 items-center justify-center rounded-full border border-white/50 transition-colors group-hover:border-white group-hover:bg-white/10">
                  <Play className="size-4 translate-x-[1px]" />
                </span>
                Assistir referência · {f.titulo}
              </button>
            </div>
            <OrigemNota origem={f.imagem.origem} className="mt-3 block" />
          </div>
        </div>

        {/* Mobile/tablet: cartões verticais com rolagem lateral (snap). */}
        <div className="-mx-5 mt-12 sm:-mx-8 lg:hidden">
          <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden" aria-label="Frentes criativas">
            {FRENTES.map((fr) => (
              <li key={fr.id} className="w-[78vw] max-w-[340px] shrink-0 snap-start">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#0c0c0c]">
                  <Image src={fr.imagem.src} alt={fr.imagem.alt} fill sizes="78vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" aria-hidden="true" />
                  <span className="absolute left-4 top-4 font-mono text-xs text-white/80">{fr.n}</span>
                  <button
                    type="button"
                    onClick={() => abrirVideo(fr.video)}
                    aria-label={`Assistir referência em vídeo: ${fr.titulo}`}
                    className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full border border-white/50 bg-black/25 text-white"
                  >
                    <Play className="size-4 translate-x-[1px]" />
                  </button>
                  <div className="absolute inset-x-4 bottom-4">
                    <h3 className="font-display text-3xl font-light tracking-tight">{fr.titulo}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{fr.desc}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="flex items-center justify-between gap-4 px-5 sm:px-8">
            <OrigemNota origem={FRENTES[0].imagem.origem} />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">Deslize →</span>
          </p>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 06 · Portfólio (escuro)
// ────────────────────────────────────────────────────────────────────────────────────────────

function CaseTile({ c, abrirVideo, destaque }: { c: Case; abrirVideo: (v: Video) => void; destaque?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => abrirVideo(c.video)}
      aria-label={`Assistir ${c.video.titulo}`}
      className="group relative block aspect-video w-full overflow-hidden bg-[#0c0c0c] text-left"
    >
      <Image
        src={c.video.poster}
        alt=""
        fill
        sizes={destaque ? "(min-width: 1400px) 1400px, 100vw" : "(min-width: 640px) 50vw, 100vw"}
        className="object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className={`flex items-center justify-center rounded-full border border-white/55 bg-black/25 text-white transition-colors group-hover:border-white group-hover:bg-black/45 ${destaque ? "size-16 sm:size-20" : "size-14"}`}>
          <Play className="size-5 translate-x-[2px] sm:size-6" />
        </span>
      </span>
      <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-6 sm:bottom-5">
        <span>
          <span className="block font-display text-xl font-light tracking-tight text-white sm:text-2xl">{c.cliente}</span>
          <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/65">
            {c.titulo} · {c.segmento}
          </span>
        </span>
      </span>
    </button>
  );
}

function Portfolio({ abrirVideo }: { abrirVideo: (v: Video) => void }) {
  const temGastronomia = CASES_GASTRONOMIA.length > 0;
  const grupos = [
    ...(temGastronomia ? [{ titulo: "Gastronomia", cases: CASES_GASTRONOMIA }] : []),
    { titulo: temGastronomia ? "Outros trabalhos autorais" : "Trabalhos autorais", cases: CASES_AUTORAIS },
  ];
  return (
    <section id="portfolio" className={`bg-black ${PX} py-24 text-white lg:py-36`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="06">Nosso trabalho</SectionLabel>
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-end">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 className="font-display text-[clamp(2.3rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
              Mais do que mostrar. Fazer sentir.
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-white/60 sm:text-lg">
              Construímos imagens que traduzem experiências, valorizam detalhes e revelam a personalidade de cada negócio.
            </p>
          </Reveal>
        </div>

        {grupos.map((g) => (
          <div key={g.titulo} className="mt-14 lg:mt-20">
            <Reveal>
              <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
                {g.titulo} · Procreating Co.
              </p>
            </Reveal>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {g.cases.map((c, i) => (
                <Reveal key={c.video.src} delay={i * 0.06} className={i === 0 ? "sm:col-span-2" : ""}>
                  <CaseTile c={c} abrirVideo={abrirVideo} destaque={i === 0} />
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 07 · Processo (claro)
// ────────────────────────────────────────────────────────────────────────────────────────────

function Processo() {
  return (
    <section id="processo" className={`bg-[#f4f3f1] ${PX} py-24 text-[#0a0a0a] lg:py-36`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="07" tone="light">
            Nosso processo
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-10 max-w-[17ch] font-display text-[clamp(2.3rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            Da primeira conversa ao próximo mês de conteúdo.
          </h2>
        </Reveal>

        <ol className="relative mt-16 grid gap-0 lg:mt-24 lg:grid-cols-4 lg:gap-8">
          <span className="absolute left-[5px] top-2 h-[calc(100%-1rem)] w-px bg-black/15 lg:left-0 lg:top-[5px] lg:h-px lg:w-full" aria-hidden="true" />
          {ETAPAS.map((e, i) => (
            <li key={e.n} className="relative pb-12 pl-10 last:pb-0 lg:pb-0 lg:pl-0 lg:pt-12">
              <span className="absolute left-0 top-1.5 size-[11px] rounded-full border border-black bg-[#f4f3f1] lg:top-0" aria-hidden="true" />
              <Reveal delay={i * 0.08}>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-black/50">{e.n}</p>
                <h3 className="mt-3 font-display text-3xl font-light tracking-tight">{e.titulo}</h3>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-black/60">{e.desc}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 08 · Conversão (escuro) + assinatura
// ────────────────────────────────────────────────────────────────────────────────────────────

function Contato() {
  return (
    <section id="contato" className={`bg-black ${PX} pb-16 pt-24 text-white lg:pb-20 lg:pt-36`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="08">Vamos conversar</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-10 max-w-[15ch] font-display text-[clamp(2.6rem,7vw,6.5rem)] font-light leading-[0.98] tracking-tight">
            Vamos construir a imagem do seu restaurante?
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-10 max-w-xl space-y-5 text-base leading-relaxed text-white/60 sm:text-lg">
            <p>Cada casa tem uma história, uma identidade e uma experiência que merece ser vista.</p>
            <p>
              Queremos conhecer o seu negócio e entender como podemos traduzir tudo isso em uma presença digital à altura.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.14}>
          <div className="mt-12 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-10">
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 items-center gap-3 bg-white px-7 text-base font-medium text-black transition-colors hover:bg-white/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <WhatsappIcon className="size-5" />
              Conversar sobre meu restaurante
            </a>
            <a
              href={CONTATO.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-2 border-b border-white/30 pb-0.5 text-base text-white/80 transition-colors hover:border-white hover:text-white"
            >
              Conhecer outros trabalhos
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </a>
          </div>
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
              Proposta · Gastronomia
              <br />
              Imagens marcadas como ilustrativas ou referência não são trabalhos da Procreating.
            </p>
          </div>
        </footer>
      </div>
    </section>
  );
}

/** CTA persistente só no mobile, depois da apresentação da proposta e fora da seção de contato. */
function CtaMovel() {
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    let raf = 0;
    const calc = () => {
      raf = 0;
      const inicio = document.getElementById("entregaveis");
      const fim = document.getElementById("contato");
      const interativa = document.getElementById("presenca");
      if (!inicio || !fim) return;
      const passou = inicio.getBoundingClientRect().top < window.innerHeight * 0.5;
      const noFim = fim.getBoundingClientRect().top < window.innerHeight;
      // Some na seção interativa (feed/calendário) para nunca cobrir prévias e controles.
      const r = interativa?.getBoundingClientRect();
      const naInterativa = !!r && r.top < window.innerHeight && r.bottom > 0;
      setVisivel(passou && !noFim && !naInterativa);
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
          href={whatsappHref()}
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

export function RestaurantesProposal() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const [video, setVideo] = useState<Video | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative overflow-x-clip bg-black font-sans text-white">
        <motion.div aria-hidden="true" style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/70" />

        <div className="pointer-events-none fixed left-5 top-5 z-40 flex items-center gap-2 text-white/80 mix-blend-difference lg:left-9 lg:top-8">
          <ProcreatingMark className="size-5" />
          <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating</span>
        </div>

        <Hero />
        <Posicionamento />
        <Proposta />
        <Entregaveis />
        <Frentes abrirVideo={setVideo} />
        <PresencaDigital />
        <Portfolio abrirVideo={setVideo} />
        <Processo />
        <Contato />

        <CtaMovel />
        <VideoModal video={video} onClose={() => setVideo(null)} />
      </main>
    </MotionConfig>
  );
}
