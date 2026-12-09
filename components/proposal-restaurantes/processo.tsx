"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { feedPublicacoes } from "./config";
import { AMADOR, IMG, VID, pad2, type Formato } from "./data";
import { Reveal, SectionLabel, VideoMudo, prefereMenosMovimento, useEmVista, useProposta } from "./primitives";

/**
 * Como fazemos (ainda no bloco 02) — cinco etapas com demonstração visual própria, a
 * ilustração animada do projeto (da estratégia ao perfil transformado) e "O que fica": o feed
 * se transformando + as vantagens que permanecem depois dos 30 dias. Com movimento reduzido,
 * tudo aparece no estado final, sem animação.
 */

// ────────────────────────────────────────────────────────────────────────────────────────────
// Demonstrações das etapas
// ────────────────────────────────────────────────────────────────────────────────────────────

const caixa = "relative h-56 w-full overflow-hidden bg-white sm:h-64";

function DemoImersao() {
  const notas = [
    { t: "História", x: 16, y: 22 },
    { t: "Público", x: 82, y: 20 },
    { t: "Diferenciais", x: 18, y: 80 },
    { t: "Objetivos", x: 80, y: 78 },
  ];
  return (
    <div className={caixa}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {notas.map((n) => (
          <motion.line
            key={n.t}
            x1="50" y1="50" x2={n.x} y2={n.y}
            stroke="#0a0a0a" strokeOpacity="0.35" strokeWidth="0.4" vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.9 }}
          />
        ))}
      </svg>
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0a0a0a] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white">
        Marca
      </span>
      {notas.map((n, i) => (
        <motion.span
          key={n.t}
          className="absolute -translate-x-1/2 -translate-y-1/2 border border-black/20 bg-[#f4f3f1] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-black/75"
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
          initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 + i * 0.12 }}
        >
          {n.t}
        </motion.span>
      ))}
    </div>
  );
}

function DemoPlanejamento() {
  const quadros = [
    { m: IMG.salaoPreparo, plano: "Plano 01", nota: "Abertura · plano geral" },
    { m: IMG.corte, plano: "Plano 02", nota: "Detalhe · mãos" },
    { m: IMG.massaFresca, plano: "Plano 03", nota: "Prato · zenital" },
  ];
  return (
    <div className={`${caixa} flex items-center gap-2 p-3 sm:gap-3 sm:p-5`}>
      {quadros.map((q) => (
        <figure key={q.plano} className="flex-1">
          <div className="relative aspect-video overflow-hidden border border-black/20">
            <Image src={q.m.src} alt="" fill sizes="160px" className="object-cover contrast-125 grayscale" />
          </div>
          <figcaption className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-black/70">{q.plano}</figcaption>
          <p className="mt-0.5 text-[10px] leading-snug text-black/50">{q.nota}</p>
        </figure>
      ))}
    </div>
  );
}

function DemoProducao() {
  return (
    <div className={`${caixa} bg-black`}>
      <VideoMudo video={VID.casa} className="absolute inset-0 h-full w-full object-cover" />
      {/* Visor de câmera */}
      <div className="pointer-events-none absolute inset-3 sm:inset-4" aria-hidden="true">
        {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"].map((c) => (
          <span key={c} className={`absolute size-5 border-white/80 ${c}`} />
        ))}
        <span className="absolute left-1/2 top-1/2 h-10 w-14 -translate-x-1/2 -translate-y-1/2 border border-white/60" />
        <span className="absolute left-2 top-1.5 flex items-center gap-1.5 font-mono text-[10px] text-white">
          <span className="size-2 rounded-full bg-[#e5484d] motion-safe:animate-pulse" /> REC
        </span>
        <span className="absolute right-2 top-1.5 font-mono text-[10px] text-white/85">4K · 24 FPS</span>
        <span className="absolute bottom-1.5 left-2 font-mono text-[10px] text-white/85">00:00:12:08</span>
        <span className="absolute bottom-1.5 right-2 font-mono text-[10px] text-white/85">ISO 800 · f/2.8</span>
      </div>
    </div>
  );
}

function DemoPos() {
  const clips = [IMG.salaoNoite, IMG.massaFresca, IMG.bartender, IMG.drinkEspuma, IMG.mesaPosta];
  return (
    <div className={`${caixa} flex flex-col gap-2 bg-[#141414] p-3 sm:p-4`}>
      <div className="relative flex flex-1 gap-2">
        <div className="relative flex-1 overflow-hidden">
          <Image src={AMADOR.pratosMesaPlano.src} alt="" fill sizes="200px" className="object-cover" />
          <span className="absolute bottom-1 left-1 bg-black/60 px-1 font-mono text-[8px] uppercase tracking-[0.12em] text-white">Bruto</span>
        </div>
        <div className="relative flex-1 overflow-hidden">
          <Image src={IMG.pratosMesa.src} alt="" fill sizes="200px" className="object-cover" />
          <span className="absolute bottom-1 left-1 bg-black/60 px-1 font-mono text-[8px] uppercase tracking-[0.12em] text-white">Tratado</span>
        </div>
      </div>
      {/* Timeline de edição */}
      <div className="relative space-y-1" aria-hidden="true">
        <div className="flex h-7 gap-[2px]">
          {clips.map((c, i) => (
            <span key={c.src} className="relative overflow-hidden" style={{ flex: [3, 2, 4, 2, 3][i] }}>
              <Image src={c.src} alt="" fill sizes="80px" className="object-cover" />
            </span>
          ))}
        </div>
        <div className="flex h-3 gap-[2px]">
          {[5, 3, 6].map((f, i) => (
            <span key={i} className="rounded-[1px] bg-[#b07a4f]/70" style={{ flex: f }} />
          ))}
        </div>
        <div className="flex h-4 items-center gap-[2px]">
          {Array.from({ length: 48 }, (_, i) => (
            <span key={i} className="w-full bg-white/35" style={{ height: `${20 + ((i * 37) % 80)}%` }} />
          ))}
        </div>
        <span className="absolute -top-1 bottom-0 w-px bg-[#e5484d] motion-safe:animate-[playhead_6s_linear_infinite]" style={{ left: "35%" }} />
      </div>
      <style>{`@keyframes playhead { from { left: 0% } to { left: 100% } }`}</style>
    </div>
  );
}

function DemoEntrega() {
  const { proposta } = useProposta();
  const capas = feedPublicacoes(proposta, 6);
  const o = proposta.oferta;
  return (
    <div className={`${caixa} flex items-center gap-4 p-3 sm:p-5`}>
      <div className="grid w-1/2 grid-cols-3 gap-[2px]">
        {capas.map((p) => (
          <span key={p.dia} className="relative aspect-[3/4] overflow-hidden">
            <Image src={p.imagens[0].src} alt="" fill sizes="70px" className="object-cover" />
          </span>
        ))}
      </div>
      <ul className="flex-1 space-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-black/75 sm:text-xs">
        <li className="border-b border-black/10 pb-2">{pad2(o.reels)} Reels</li>
        <li className="border-b border-black/10 pb-2">{pad2(o.fotografias)} Fotografias</li>
        <li className="border-b border-black/10 pb-2">{pad2(o.postsCarrosseis)} Posts e carrosséis</li>
        <li>{pad2(o.calendarios)} Calendário · {o.duracaoDias} dias</li>
      </ul>
    </div>
  );
}

const ETAPAS: { n: string; titulo: string; desc: string; demo: () => ReactNode }[] = [
  {
    n: "01",
    titulo: "Mapa mental da marca",
    desc: "Mergulhamos na história, no público, no cardápio e nos diferenciais da casa, e organizamos tudo em um mapa mental que orienta cada conteúdo do mês.",
    demo: () => <DemoImersao />,
  },
  {
    n: "02",
    titulo: "Roteiros e planejamento",
    desc: "Escrevemos o roteiro de cada Reel, definimos cenas, direção de arte e o calendário editorial com as publicações dos 30 dias.",
    demo: () => <DemoPlanejamento />,
  },
  {
    n: "03",
    titulo: "Captação",
    desc: "Em uma captação planejada, filmamos e fotografamos a casa, os pratos e as pessoas com direção de luz, cor e ritmo.",
    demo: () => <DemoProducao />,
  },
  {
    n: "04",
    titulo: "Edição e pós-produção",
    desc: "Editamos os vídeos, tratamos cor e som e finalizamos fotos, posts e carrosséis na linguagem visual definida no mapa.",
    demo: () => <DemoPos />,
  },
  {
    n: "05",
    titulo: "Entrega",
    desc: "Você recebe Reels, fotografias, posts e carrosséis prontos, organizados no calendário dos próximos 30 dias.",
    demo: () => <DemoEntrega />,
  },
];

// ────────────────────────────────────────────────────────────────────────────────────────────
// Ilustração animada do fluxo mensal
// ────────────────────────────────────────────────────────────────────────────────────────────

function Glifo({ tipo }: { tipo: number }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.4 } as const;
  return (
    <svg viewBox="0 0 40 40" className="size-9 sm:size-10" aria-hidden="true">
      {tipo === 0 && (<><circle cx="20" cy="20" r="14" {...s} /><circle cx="20" cy="20" r="8" {...s} /><circle cx="20" cy="20" r="2" fill="currentColor" /></>)}
      {tipo === 1 && (<><rect x="5" y="8" width="12" height="9" {...s} /><rect x="23" y="8" width="12" height="9" {...s} /><rect x="5" y="23" width="12" height="9" {...s} /><path d="M23 25h12M23 29h8" {...s} /></>)}
      {tipo === 2 && (<><rect x="5" y="12" width="24" height="18" rx="2" {...s} /><path d="M29 18l7-4v14l-7-4" {...s} /><circle cx="17" cy="21" r="4" {...s} /></>)}
      {tipo === 3 && (<><path d="M5 12h18M5 20h26M5 28h12" {...s} /><path d="M27 8v26" stroke="#e5484d" strokeWidth="1.4" /></>)}
      {tipo === 4 && (<><rect x="6" y="6" width="12" height="16" {...s} /><rect x="22" y="6" width="12" height="12" {...s} /><rect x="22" y="22" width="12" height="12" {...s} /><path d="M10 27l3 7M15 27l-1 7" {...s} /></>)}
      {tipo === 5 && (<><rect x="5" y="8" width="30" height="26" {...s} /><path d="M5 15h30M12 5v6M28 5v6" {...s} /></>)}
      {tipo === 6 && (<path d="M20 5l3.6 10.4L34 19l-10.4 3.6L20 33l-3.6-10.4L6 19l10.4-3.6z" {...s} />)}
    </svg>
  );
}

const ETAPAS_FLUXO = ["Estratégia", "Planejamento", "Captação", "Pós-produção", "Entrega", "30 dias de conteúdo", "Perfil transformado"];
const corCelula: Record<Formato, string> = { reel: "bg-white", carrossel: "border border-white bg-white/30", foto: "bg-white/60" };

function FluxoProjeto() {
  const { proposta } = useProposta();
  const o = proposta.oferta;
  const ref = useRef<HTMLDivElement>(null);
  const visto = useEmVista(ref, { uma: true, limiar: 0.3 });
  const total = ETAPAS_FLUXO.length;
  const [etapa, setEtapa] = useState(-1);
  const [rodada, setRodada] = useState(0);

  useEffect(() => {
    if (!visto) return;
    if (prefereMenosMovimento()) {
      setEtapa(total);
      return;
    }
    setEtapa(0);
    const id = window.setInterval(() => {
      setEtapa((e) => {
        if (e >= total) {
          window.clearInterval(id);
          return e;
        }
        return e + 1;
      });
    }, 850);
    return () => window.clearInterval(id);
  }, [visto, rodada, total]);

  const porDia = new Map(proposta.feed.publicacoes.map((p) => [p.dia, p.formato]));
  const ativo = (i: number) => etapa >= i;
  const nomeEtapa = (i: number) => (i === 5 ? `${o.duracaoDias} dias de conteúdo` : ETAPAS_FLUXO[i]);

  const detalhe = (i: number) => {
    if (i === 4)
      return (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5 lg:flex-col lg:items-center">
          {[`${pad2(o.reels)} Reels`, `${pad2(o.fotografias)} Fotos`, `${pad2(o.postsCarrosseis)} Posts`].map((c, k) => (
            <motion.span
              key={c}
              className="whitespace-nowrap border border-white/40 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/85"
              initial={false}
              animate={{ opacity: ativo(4) ? 1 : 0, y: ativo(4) ? 0 : 6 }}
              transition={{ delay: ativo(4) ? k * 0.12 : 0 }}
            >
              {c}
            </motion.span>
          ))}
        </div>
      );
    if (i === 5)
      return (
        <div className="mx-auto mt-3 grid w-[112px] grid-cols-7 gap-[2px]" aria-hidden="true">
          {Array.from({ length: o.duracaoDias }, (_, d) => {
            const f = porDia.get(d + 1);
            return (
              <motion.span
                key={d}
                className={`aspect-square ${f ? corCelula[f] : "border border-dashed border-white/25"}`}
                initial={false}
                animate={{ opacity: ativo(5) ? 1 : 0.15, scale: ativo(5) ? 1 : 0.6 }}
                transition={{ delay: ativo(5) ? d * 0.02 : 0, duration: 0.25 }}
              />
            );
          })}
        </div>
      );
    return null;
  };

  return (
    <div ref={ref} className="mt-24 bg-[#0a0a0a] px-5 py-12 text-white sm:px-8 lg:mt-32 lg:px-10 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/55">O projeto</p>
          <p className="mt-3 max-w-[24ch] font-display text-[clamp(1.6rem,3.6vw,2.75rem)] font-light leading-tight tracking-tight">
            Um investimento que muda o seu perfil para sempre.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEtapa(-1);
            setRodada((r) => r + 1);
          }}
          className="inline-flex min-h-11 items-center gap-2 border border-white/25 px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 transition-colors hover:border-white hover:text-white"
        >
          <RotateCcw className="size-3.5" /> Ver de novo
        </button>
      </div>

      <div className="relative mt-12">
        <ol className="relative grid gap-0 lg:grid-cols-7 lg:gap-2" aria-label="Fluxo do projeto">
          {ETAPAS_FLUXO.map((_, i) => (
            <li key={i} className="relative flex gap-5 pb-8 last:pb-0 lg:flex-col lg:items-center lg:gap-0 lg:pb-0 lg:text-center">
              {/* conector até a próxima etapa */}
              {i < total - 1 && (
                <>
                  <motion.span
                    aria-hidden="true"
                    className="absolute left-[22px] top-12 h-[calc(100%-3rem)] w-px origin-top bg-white/60 lg:hidden"
                    initial={false}
                    animate={{ scaleY: ativo(i + 1) ? 1 : 0 }}
                    transition={{ duration: 0.5 }}
                  />
                  <motion.span
                    aria-hidden="true"
                    className="absolute left-[calc(50%+28px)] top-[22px] hidden h-px w-[calc(100%-56px+0.5rem)] origin-left bg-white/60 lg:block"
                    initial={false}
                    animate={{ scaleX: ativo(i + 1) ? 1 : 0 }}
                    transition={{ duration: 0.5 }}
                  />
                </>
              )}
              <motion.div
                className={`relative flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 ${
                  ativo(i) ? "border-white bg-white text-black" : "border-white/25 text-white/30"
                }`}
                initial={false}
                animate={{ scale: etapa === i ? 1.12 : 1 }}
              >
                <span className="scale-[0.8]"><Glifo tipo={i} /></span>
              </motion.div>
              <div className="min-w-0 pt-2 lg:pt-4">
                <p className={`font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-500 ${ativo(i) ? "text-white" : "text-white/35"}`}>
                  {nomeEtapa(i)}
                </p>
                {detalhe(i)}
              </div>
            </li>
          ))}
        </ol>

        <motion.p
          className="mt-10 border-t border-white/15 pt-6 font-display text-lg font-light tracking-tight text-white/85 sm:text-xl lg:text-center"
          initial={false}
          animate={{ opacity: ativo(total) ? 1 : 0, y: ativo(total) ? 0 : 8 }}
          transition={{ duration: 0.6 }}
        >
          O conteúdo é publicado ao longo de {o.duracaoDias} dias. A identidade, o acervo e o método ficam com você.
        </motion.p>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// O que fica — o perfil se transformando + vantagens permanentes
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Feed que se transforma, post a post, do perfil "no automático" ao perfil com direção. */
function FeedTransformando() {
  const { proposta } = useProposta();
  const { amador, profissional } = proposta.comparacao;
  const n = Math.min(amador.length, profissional.length, 9);
  const ref = useRef<HTMLDivElement>(null);
  const visto = useEmVista(ref, { uma: true, limiar: 0.4 });
  const [k, setK] = useState(0);
  const [rodada, setRodada] = useState(0);

  useEffect(() => {
    if (!visto) return;
    if (prefereMenosMovimento()) {
      setK(n);
      return;
    }
    setK(0);
    let i = 0;
    let id = 0;
    const t = window.setTimeout(() => {
      id = window.setInterval(() => {
        i += 1;
        setK(i);
        if (i >= n) window.clearInterval(id);
      }, 260);
    }, 700);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(id);
    };
  }, [visto, rodada, n]);

  const pronto = k >= n;
  return (
    <div ref={ref} className="w-full max-w-[420px]">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
        <span className={pronto ? "text-black/35" : "text-black"}>Antes</span>
        <span className="mx-3 h-px flex-1 bg-black/15">
          <motion.span className="block h-px origin-left bg-black" initial={false} animate={{ scaleX: k / n }} transition={{ duration: 0.25 }} />
        </span>
        <span className={pronto ? "text-black" : "text-black/35"}>Depois</span>
      </div>
      <ul className="mt-4 grid grid-cols-3 gap-[2px] border border-black/10 bg-white p-[2px]" aria-label="O mesmo feed, antes e depois do projeto">
        {Array.from({ length: n }, (_, i) => {
          const depois = i < k;
          return (
            <li key={i} className="relative aspect-[3/4] overflow-hidden bg-black/5">
              <Image src={amador[i].midia.src} alt="" fill sizes="140px" className="object-cover" />
              <motion.span className="absolute inset-0" initial={false} animate={{ opacity: depois ? 1 : 0, scale: depois ? 1 : 1.08 }} transition={{ duration: 0.45 }}>
                <Image src={profissional[i].midia.src} alt="" fill sizes="140px" className="object-cover" />
              </motion.span>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => setRodada((r) => r + 1)}
        className="mt-4 inline-flex min-h-11 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-black/60 transition-colors hover:text-black"
      >
        <RotateCcw className="size-3.5" /> Ver a transformação de novo
      </button>
    </div>
  );
}

function OQueFica() {
  const { proposta } = useProposta();
  const o = proposta.oferta;
  const vantagens = [
    { titulo: "Um perfil que vende a experiência", texto: "Quem chega ao seu Instagram sente a qualidade da casa antes mesmo de reservar." },
    { titulo: "Uma identidade que é só sua", texto: "Luz, cor, ritmo e tom de voz definidos. Tudo o que vier depois segue a mesma linguagem." },
    {
      titulo: "Um acervo que continua trabalhando",
      texto: `${pad2(o.fotografias)} fotografias e ${pad2(o.reels)} Reels para usar no site, no cardápio, no delivery e em anúncios, muito depois dos ${o.duracaoDias} dias.`,
    },
    { titulo: "Um método para seguir", texto: "Mapa mental, frentes criativas e calendário ficam com você como guia para os próximos meses." },
  ];
  return (
    <div className="mt-24 grid gap-14 lg:mt-32 lg:grid-cols-12 lg:items-center lg:gap-16">
      <div className="flex justify-center lg:col-span-5 lg:justify-start">
        <FeedTransformando />
      </div>
      <div className="lg:col-span-7">
        <Reveal>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-black/55">O que fica</p>
          <h3 className="mt-4 max-w-[18ch] font-display text-[clamp(2rem,4.6vw,3.75rem)] font-light leading-[1.02] tracking-tight">
            O seu perfil não volta a ser o mesmo.
          </h3>
        </Reveal>
        <ol className="mt-10">
          {vantagens.map((v, i) => (
            <li key={v.titulo} className="border-t border-black/15 py-6">
              <Reveal delay={i * 0.06}>
                <div className="flex gap-5">
                  <span className="pt-1 font-mono text-xs text-black/45">{pad2(i + 1)}</span>
                  <div>
                    <p className="font-display text-xl font-light tracking-tight sm:text-2xl">{v.titulo}</p>
                    <p className="mt-2 max-w-md text-base leading-relaxed text-black/60">{v.texto}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Processo() {
  return (
    <section id="processo" className="bg-[#f4f3f1] px-5 py-24 text-[#0a0a0a] sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <SectionLabel tone="light">Como fazemos</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[16ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            Como vamos construir tudo isso.
          </h2>
        </Reveal>

        <ol className="mt-14 lg:mt-20">
          {ETAPAS.map((e) => (
            <li key={e.n}>
              <Reveal>
                <div className="grid gap-6 border-t border-black/15 py-10 md:grid-cols-12 md:items-center md:gap-10 lg:py-12">
                  <div className="md:col-span-5">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-black/45">{e.n}</p>
                    <h3 className="mt-3 font-display text-3xl font-light tracking-tight sm:text-4xl">{e.titulo}</h3>
                    <p className="mt-3 max-w-sm text-base text-black/60">{e.desc}</p>
                  </div>
                  <div className="md:col-span-7">{e.demo()}</div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="border-t border-black/15" />

        <FluxoProjeto />
        <OQueFica />
      </div>
    </section>
  );
}
