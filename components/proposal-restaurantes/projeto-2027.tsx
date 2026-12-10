"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { animate } from "framer-motion";
import { feedPublicacoes, totalPublicacoes, type Oferta } from "./config";
import { AMADOR, IMG, pad2, type Formato } from "./data";
import { Investimento } from "./investimento";
import { Reveal, SectionLabel, prefereMenosMovimento, useEmVista, useProposta } from "./primitives";

/**
 * 02 · O que fazemos — quatro pilares com demonstrações, os entregáveis numa linha (números
 * animados) e o investimento (`investimento.tsx`). O passo a passo vem logo depois, em
 * `processo.tsx`, ainda dentro do bloco 02.
 * Quantidades vêm de `proposta.oferta`; valores, de `proposta.investimento`.
 */

// ────────────────────────────────────────────────────────────────────────────────────────────
// Visuais dos pilares
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Estratégia — mapa editorial: a marca no centro, as frentes criativas ao redor. */
function MapaEditorial() {
  const { proposta } = useProposta();
  const frentes = proposta.frentes.slice(0, 6);
  const pos = frentes.map((_, i) => {
    const a = (-90 + (360 / frentes.length) * i) * (Math.PI / 180);
    return { x: 50 + 36 * Math.cos(a), y: 50 + 36 * Math.sin(a) };
  });
  return (
    <div className="relative aspect-square w-full max-w-[420px]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeDasharray="1 1.5" strokeWidth="0.3" />
        {pos.map((p, i) => (
          <line key={i} x1="50" y1="50" x2={p.x} y2={p.y} stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.3" />
        ))}
      </svg>
      <div className="absolute left-1/2 top-1/2 flex size-[30%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0a0a0a] p-2 text-center text-[clamp(0.6rem,1.6vw,0.85rem)] font-medium leading-tight text-white">
        {proposta.nome}
      </div>
      {frentes.map((f, i) => (
        <div key={f.id} className="absolute flex w-[24%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%` }}>
          <div className="relative aspect-square w-[70%] overflow-hidden rounded-full border-2 border-[#f4f3f1]">
            <Image src={f.imagem.src} alt="" fill sizes="80px" className="object-cover" />
          </div>
          <span className="whitespace-nowrap text-center font-mono text-[9px] uppercase tracking-[0.12em] text-black/70 sm:text-[10px]">{f.titulo}</span>
        </div>
      ))}
    </div>
  );
}

/** Identidade — moodboard: fotos, paleta, tipografia. */
function Moodboard() {
  const { proposta } = useProposta();
  const f = proposta.fotos;
  const paleta = ["#1b1512", "#5a2e1d", "#b07a4f", "#d9c3a5", "#efe9df"];
  return (
    <div className="grid w-full grid-cols-6 grid-rows-[repeat(4,minmax(0,1fr))] gap-1.5" style={{ aspectRatio: "6 / 4.4" }}>
      {[
        { m: f[0], c: "col-span-3 row-span-3" },
        { m: f[2], c: "col-span-2 row-span-2" },
        { m: f[5], c: "col-span-1 row-span-2" },
        { m: f[3], c: "col-span-3 row-span-2" },
      ].map(({ m, c }) =>
        m ? (
          <div key={m.src} className={`relative overflow-hidden ${c}`}>
            <Image src={m.src} alt="" fill sizes="200px" className="object-cover" />
          </div>
        ) : null,
      )}
      <div className="col-span-3 row-span-1 flex">
        {paleta.map((cor) => (
          <span key={cor} className="h-full flex-1" style={{ background: cor }} title={cor} />
        ))}
      </div>
      <div className="col-span-3 row-span-1 flex items-center justify-between border border-black/15 px-3">
        <span className="font-display text-2xl font-light tracking-tight">Aa</span>
        <span className="hidden font-mono text-[9px] uppercase tracking-[0.18em] text-black/55 sm:inline">Luz · Cor · Ritmo</span>
      </div>
    </div>
  );
}

/** Percepção de valor — o mesmo prato, duas apresentações (comparador arrastável). */
function AntesDepois() {
  const [corte, setCorte] = useState(50);
  return (
    <div className="w-full">
      <div className="relative aspect-[4/5] w-full max-w-[360px] overflow-hidden bg-black select-none">
        <Image src={IMG.massaFresca.src} alt={IMG.massaFresca.alt} fill sizes="360px" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - corte}% 0 0)` }}>
          <Image src={AMADOR.massaFrescaPlano.src} alt={AMADOR.massaFrescaPlano.alt} fill sizes="360px" className="object-cover" />
        </div>
        <span className="pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: `${corte}%` }} aria-hidden="true" />
        <span className="pointer-events-none absolute left-2 top-2 bg-black/55 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white">Sem direção</span>
        <span className="pointer-events-none absolute right-2 top-2 bg-black/55 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white">Com direção</span>
        <input
          type="range"
          min={0}
          max={100}
          value={corte}
          onChange={(e) => setCorte(Number(e.target.value))}
          aria-label="Comparar o mesmo prato sem e com direção de imagem"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
        <span
          className="pointer-events-none absolute top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white font-mono text-[10px] text-black shadow"
          style={{ left: `${corte}%` }}
          aria-hidden="true"
        >
          ‹ ›
        </span>
      </div>
      <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-black/50">Arraste para comparar</p>
    </div>
  );
}

const corFormato: Record<Formato, string> = { reel: "bg-black", carrossel: "border border-black bg-black/25", foto: "bg-black/45" };

/** Mini calendário com a distribuição real da proposta. */
function MiniCalendario() {
  const { proposta } = useProposta();
  const porDia = new Map(proposta.feed.publicacoes.map((p) => [p.dia, p]));
  return (
    <div className="grid w-full grid-cols-7 gap-1">
      {Array.from({ length: proposta.oferta.duracaoDias }, (_, i) => {
        const p = porDia.get(i + 1);
        if (!p) return <span key={i} className="aspect-square border border-dashed border-black/20" />;
        return <span key={i} className={`aspect-square ${corFormato[p.formato]}`} />;
      })}
    </div>
  );
}

function Consistencia() {
  const { proposta } = useProposta();
  const feed = feedPublicacoes(proposta, 9);
  return (
    <div className="grid w-full grid-cols-2 items-end gap-4">
      <div className="grid grid-cols-3 gap-[2px]">
        {feed.map((p) => (
          <span key={p.dia} className="relative aspect-[3/4] overflow-hidden">
            <Image src={p.imagens[0].src} alt="" fill sizes="80px" className="object-cover" />
          </span>
        ))}
      </div>
      <MiniCalendario />
    </div>
  );
}

const pilares = (dias: number): { n: string; titulo: string; desc: string; visual: () => ReactNode }[] => [
  { n: "01", titulo: "Estratégia", desc: "Uma comunicação com direção, propósito e objetivos definidos.", visual: () => <MapaEditorial /> },
  { n: "02", titulo: "Identidade", desc: "Uma linguagem visual própria e reconhecível.", visual: () => <Moodboard /> },
  { n: "03", titulo: "Percepção de valor", desc: "Imagens que traduzem a qualidade da experiência.", visual: () => <AntesDepois /> },
  { n: "04", titulo: "Consistência", desc: `Conteúdos planejados para os próximos ${dias} dias.`, visual: () => <Consistencia /> },
];

// ────────────────────────────────────────────────────────────────────────────────────────────
// Entregáveis
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Número que sobe de 0 até `n` quando entra na tela (estado final direto com movimento reduzido). */
function ContaAte({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visto = useEmVista(ref, { uma: true, limiar: 0.6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!visto) return;
    if (prefereMenosMovimento()) {
      setV(n);
      return;
    }
    const c = animate(0, n, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [visto, n]);
  return (
    <span ref={ref} className="tabular-nums" aria-label={pad2(n)}>
      {pad2(v)}
    </span>
  );
}

/** Todos os entregáveis numa linha só. */
const entregaveis = (o: Oferta) => [
  { n: o.reels, rotulo: "Reels autorais" },
  { n: o.postsCarrosseis, rotulo: "Posts e carrosséis" },
  { n: o.fotografias, rotulo: "Fotografias profissionais" },
  { n: o.calendarios, rotulo: "Calendário editorial" },
  { n: totalPublicacoes(o), rotulo: "Publicações planejadas" },
  { n: o.duracaoDias, rotulo: "Dias de conteúdo" },
];

/** `compacto`: sem os pilares ilustrativos (versões personalizadas, para o investimento chegar antes). */
export function Projeto2027({ n = "02", compacto = false }: { n?: string; compacto?: boolean }) {
  const { proposta } = useProposta();
  const o = proposta.oferta;

  return (
    <>
    <section id="projeto" className="bg-[#f4f3f1] px-5 py-24 text-[#0a0a0a] sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <SectionLabel n={n} tone="light">
            O que fazemos
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.04}>
          <p className="mt-6 inline-block border border-black/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-black/70">
            Projeto {proposta.ano} · {o.duracaoDias} dias
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mt-8 max-w-[17ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            {pad2(o.duracaoDias)} dias para transformar a presença digital do seu restaurante.
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-black/60 sm:text-lg">
            Uma estratégia clara, uma nova direção audiovisual e todo o conteúdo necessário para construir o próximo mês da sua marca.
          </p>
        </Reveal>

        {/* Pilares */}
        {!compacto && (
        <div className="mt-16 grid gap-x-12 gap-y-16 lg:mt-24 lg:grid-cols-2 lg:gap-y-24">
          {pilares(o.duracaoDias).map((p, i) => (
            <Reveal key={p.n} delay={(i % 2) * 0.08}>
              <div className="border-t border-black/15 pt-6">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-black/45">{p.n}</span>
                  <h3 className="font-display text-3xl font-light tracking-tight sm:text-4xl">{p.titulo}</h3>
                </div>
                <p className="mt-2 max-w-sm text-base text-black/60 sm:ml-9">{p.desc}</p>
                <div className="mt-8 flex justify-center sm:ml-9 sm:justify-start">{p.visual()}</div>
              </div>
            </Reveal>
          ))}
        </div>

        )}

        {/* Entregáveis */}
        <div id="entregaveis" className={compacto ? "mt-16 lg:mt-20" : "mt-28 lg:mt-40"}>
          <Reveal>
            <h3 className="max-w-[16ch] font-display text-[clamp(2rem,5vw,4.25rem)] font-light leading-[1] tracking-tight">
              Uma captação. Um mês inteiro de conteúdo.
            </h3>
          </Reveal>

          <ul className="mt-14 grid grid-cols-2 border-t border-black/15 sm:grid-cols-3 lg:mt-20 lg:grid-cols-6">
            {entregaveis(o).map((e, i) => (
              <li key={e.rotulo} className="border-b border-black/15 py-8 pr-4 lg:border-b-0 lg:py-10">
                <Reveal delay={i * 0.06}>
                  <p className="font-display text-[clamp(3.5rem,7vw,6rem)] font-light leading-[0.85] tracking-tight">
                    <ContaAte n={e.n} />
                  </p>
                  <p className="mt-4 font-mono text-[11px] uppercase leading-snug tracking-[0.2em] text-black/70">{e.rotulo}</p>
                </Reveal>
              </li>
            ))}
          </ul>

          <p className="mt-8 max-w-3xl font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-black/50">
            Estratégia criativa · Pré-produção · Roteirização · Direção audiovisual · Captação · Fotografia · Edição · Design dos
            conteúdos · Planejamento editorial
          </p>
        </div>
      </div>
    </section>
    <Investimento />
    </>
  );
}
