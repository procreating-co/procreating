"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { feedPublicacoes, totalPublicacoes, type Oferta } from "./config";
import { AMADOR, IMG, pad2, type Formato } from "./data";
import { Investimento } from "./investimento";
import { MarcadorFormato, PreviaPublicacao } from "./presenca-digital";
import { Reveal, SectionLabel, VideoMudo, useProposta } from "./primitives";

/**
 * 03 · O que fazemos — como funciona (estratégia, produção, entrega), quatro pilares com
 * demonstrações, entregáveis demonstrados e o investimento (`investimento.tsx`). O passo a passo
 * vem logo depois, em `processo.tsx`, ainda dentro do bloco 03.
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
function MiniCalendario({ comFotos = false }: { comFotos?: boolean }) {
  const { proposta } = useProposta();
  const porDia = new Map(proposta.feed.publicacoes.map((p) => [p.dia, p]));
  return (
    <div className="grid w-full grid-cols-7 gap-1">
      {Array.from({ length: proposta.oferta.duracaoDias }, (_, i) => {
        const p = porDia.get(i + 1);
        if (!p) return <span key={i} className="aspect-square border border-dashed border-black/20" />;
        return comFotos ? (
          <span key={i} className="relative aspect-square overflow-hidden">
            <Image src={p.imagens[0].src} alt="" fill sizes="60px" className="object-cover" />
            <span className="absolute bottom-0.5 right-0.5 text-white">
              <MarcadorFormato formato={p.formato} className="!size-1.5 bg-transparent" />
            </span>
          </span>
        ) : (
          <span key={i} className={`aspect-square ${corFormato[p.formato]}`} />
        );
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

/** O que acontece em cada fase, em linguagem de cliente. */
const comoFunciona = (o: Oferta) => [
  {
    titulo: "A estratégia",
    texto:
      "Antes de gravar qualquer coisa, entendemos o restaurante: história, público, cardápio, diferenciais e o que faz alguém escolher a sua mesa. Isso vira a direção de todo o mês.",
    itens: ["Mapa mental da marca", "Frentes criativas de conteúdo", "Linguagem visual: luz, cor e ritmo", `Calendário editorial de ${o.duracaoDias} dias`],
  },
  {
    titulo: "A produção",
    texto: `Com os roteiros aprovados, fazemos ${o.captacoes === 1 ? "uma captação planejada" : `${o.captacoes} captações planejadas`}: vídeo e fotografia da casa, dos pratos e das pessoas, pensados para render um mês inteiro de conteúdo.`,
    itens: ["Roteiro de cada Reel", "Direção de cena e de arte", "Captação de vídeo e fotografia", "Edição, cor e som"],
  },
  {
    titulo: "A entrega",
    texto: `Tudo pronto e organizado para os próximos ${o.duracaoDias} dias, com cada publicação no seu dia e no seu formato.`,
    itens: [
      `${pad2(o.reels)} Reels autorais`,
      `${pad2(o.fotografias)} fotografias profissionais`,
      `${pad2(o.postsCarrosseis)} posts e carrosséis`,
      `${totalPublicacoes(o)} publicações planejadas no calendário`,
    ],
  },
];

const pilares = (dias: number): { n: string; titulo: string; desc: string; visual: () => ReactNode }[] => [
  { n: "01", titulo: "Estratégia", desc: "Uma comunicação com direção, propósito e objetivos definidos.", visual: () => <MapaEditorial /> },
  { n: "02", titulo: "Identidade", desc: "Uma linguagem visual própria e reconhecível.", visual: () => <Moodboard /> },
  { n: "03", titulo: "Percepção de valor", desc: "Imagens que traduzem a qualidade da experiência.", visual: () => <AntesDepois /> },
  { n: "04", titulo: "Consistência", desc: `Conteúdos planejados para os próximos ${dias} dias.`, visual: () => <Consistencia /> },
];

// ────────────────────────────────────────────────────────────────────────────────────────────
// Entregáveis
// ────────────────────────────────────────────────────────────────────────────────────────────

function Numero({ n, rotulo }: { n: number; rotulo: string }) {
  return (
    <div>
      <p className="font-display text-[clamp(5rem,13vw,10rem)] font-light leading-[0.8] tracking-tight">{pad2(n)}</p>
      <p className="mt-3 font-mono text-xs uppercase tracking-[0.24em] text-black/70 sm:text-sm">{rotulo}</p>
    </div>
  );
}

function DemoReels() {
  const { proposta, abrirVideo } = useProposta();
  const reels = proposta.feed.publicacoes.filter((p) => p.video).slice(0, 3);
  return (
    <div className="flex items-end gap-2 sm:gap-3">
      {reels.map((p, i) => (
        <button
          key={p.dia}
          type="button"
          onClick={() => p.video && abrirVideo(p.video)}
          aria-label={`Assistir Reel: ${p.titulo}`}
          className={`group relative aspect-[9/16] w-1/3 max-w-[170px] overflow-hidden bg-black ${i === 1 ? "-translate-y-6" : ""}`}
        >
          {p.video && <VideoMudo video={{ ...p.video, poster: p.imagens[0].src }} className="absolute inset-0 h-full w-full object-cover" />}
          <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden="true" />
          <Play className="absolute bottom-2.5 left-2.5 size-4 text-white" aria-hidden="true" />
          <span className="absolute bottom-2.5 left-8 right-2 truncate text-left font-mono text-[9px] uppercase tracking-[0.12em] text-white/85">{p.titulo}</span>
        </button>
      ))}
    </div>
  );
}

function DemoFotos() {
  const { proposta } = useProposta();
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {proposta.fotos.map((m, i) => (
          <div key={m.src} className={`relative shrink-0 overflow-hidden bg-black/10 ${i % 3 === 0 ? "h-44 w-36 sm:h-48 sm:w-[9.5rem]" : "h-44 w-28 sm:h-48 sm:w-32"}`}>
            <Image src={m.src} alt={m.alt} fill sizes="160px" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DemoPosts() {
  const { proposta } = useProposta();
  const carrossel = proposta.feed.publicacoes.find((p) => p.formato === "carrossel" && p.imagens.length > 2) ?? proposta.feed.publicacoes.find((p) => p.formato === "carrossel");
  const exemplos = proposta.feed.publicacoes.filter((p) => p.formato !== "reel" && p !== carrossel).slice(0, 4);
  return (
    <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,300px)_minmax(0,320px)] sm:justify-end">
      {carrossel && <PreviaPublicacao pub={carrossel} />}
      <div className="grid grid-cols-2 gap-2">
        {exemplos.map((p) => (
          <div key={p.dia} className="relative aspect-[4/5] overflow-hidden">
            <Image src={p.imagens[0].src} alt={p.imagens[0].alt} fill sizes="160px" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Projeto2027() {
  const { proposta } = useProposta();
  const o = proposta.oferta;

  return (
    <>
    <section id="projeto" className="bg-[#f4f3f1] px-5 py-24 text-[#0a0a0a] sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <SectionLabel n="03" tone="light">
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

        {/* Como funciona */}
        <ol className="mt-16 grid gap-px bg-black/15 lg:mt-24 lg:grid-cols-3">
          {comoFunciona(o).map((c, i) => (
            <li key={c.titulo} className="bg-[#f4f3f1] py-8 lg:px-8 lg:py-0 lg:first:pl-0 lg:last:pr-0">
              <Reveal delay={i * 0.08}>
                <p className="font-mono text-xs text-black/45">{pad2(i + 1)}</p>
                <h3 className="mt-3 font-display text-3xl font-light tracking-tight sm:text-4xl">{c.titulo}</h3>
                <p className="mt-4 text-base leading-relaxed text-black/65">{c.texto}</p>
                <ul className="mt-6 space-y-2 border-t border-black/15 pt-5">
                  {c.itens.map((x) => (
                    <li key={x} className="flex gap-3 text-sm text-black/80">
                      <span className="mt-2 h-px w-3 shrink-0 bg-black/40" aria-hidden="true" />
                      {x}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>

        {/* Pilares */}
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

        {/* Entregáveis */}
        <div id="entregaveis" className="mt-28 lg:mt-40">
          <Reveal>
            <h3 className="max-w-[16ch] font-display text-[clamp(2rem,5vw,4.25rem)] font-light leading-[1] tracking-tight">
              Uma captação. Um mês inteiro de conteúdo.
            </h3>
          </Reveal>

          <div className="mt-14 space-y-20 lg:mt-20 lg:space-y-28">
            <Reveal>
              <div className="grid grid-cols-1 gap-8 border-t border-black/15 pt-10 md:grid-cols-12 md:items-end">
                <div className="md:col-span-4"><Numero n={o.reels} rotulo="Reels autorais" /></div>
                <div className="min-w-0 md:col-span-8 md:flex md:justify-end"><DemoReels /></div>
              </div>
            </Reveal>
            <Reveal>
              <div className="grid grid-cols-1 gap-8 border-t border-black/15 pt-10 md:grid-cols-12 md:items-end">
                <div className="md:col-span-4"><Numero n={o.fotografias} rotulo="Fotografias profissionais" /></div>
                <div className="min-w-0 md:col-span-8"><DemoFotos /></div>
              </div>
            </Reveal>
            <Reveal>
              <div className="grid grid-cols-1 gap-8 border-t border-black/15 pt-10 md:grid-cols-12 md:items-start">
                <div className="md:col-span-4"><Numero n={o.postsCarrosseis} rotulo="Posts e carrosséis" /></div>
                <div className="min-w-0 md:col-span-8"><DemoPosts /></div>
              </div>
            </Reveal>
            <Reveal>
              <div className="grid grid-cols-1 gap-8 border-t border-black/15 pt-10 md:grid-cols-12 md:items-end">
                <div className="md:col-span-4"><Numero n={o.calendarios} rotulo="Calendário editorial" /></div>
                <div className="min-w-0 md:col-span-8 md:flex md:justify-end"><div className="w-full max-w-[460px]"><MiniCalendario comFotos /></div></div>
              </div>
            </Reveal>
          </div>

          {/* A conta */}
          <Reveal className="mt-20 lg:mt-28">
            <div className="grid gap-8 border-y border-black/15 py-10 lg:grid-cols-12 lg:items-center">
              <p className="font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-black/60 lg:col-span-5">
                {pad2(o.fotografias)} fotografias → {pad2(o.postsCarrosseis)} posts e carrosséis
                <br />+ {pad2(o.reels)} Reels
              </p>
              <div className="flex flex-wrap gap-x-12 gap-y-6 lg:col-span-7 lg:justify-end">
                <p>
                  <span className="block font-display text-[clamp(3rem,7vw,5.5rem)] font-light leading-none tracking-tight">{totalPublicacoes(o)}</span>
                  <span className="mt-2 block font-mono text-xs uppercase tracking-[0.22em] text-black/70">Publicações planejadas</span>
                </p>
                <p>
                  <span className="block font-display text-[clamp(3rem,7vw,5.5rem)] font-light leading-none tracking-tight">{o.duracaoDias}</span>
                  <span className="mt-2 block font-mono text-xs uppercase tracking-[0.22em] text-black/70">Dias de conteúdo</span>
                </p>
              </div>
            </div>
          </Reveal>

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
