"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Camera, Check, Pin, Plus, Video } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { Reveal, SectionLabel, prefereMenosMovimento, useEmVista } from "@/components/proposal-restaurantes/primitives";
import { PROPOSTA_MARCELO as CFG } from "./config";
import { brl } from "./pagamento";
import { SimuladorPagamento } from "./simulador";

/**
 * Proposta comercial — Projeto de Posicionamento · GETESP (Marcelo Gomes).
 * Página enxuta e orientada ao fechamento, na linguagem visual da Procreating (tipografia display,
 * blocos preto/branco, rótulos mono, animações que explicam):
 *
 * Header → 01 O que vamos fazer → 02 Investimento → 03 Calendário → 04 Análise de marketing.
 * Dados, valores, taxas e datas: `config.ts`. Cálculo: `pagamento.ts`.
 * Todas as ilustrações são diagramas tipográficos/vetoriais (aria-hidden), não imagens do cliente.
 */

const E = CFG.cliente.empresa;
const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1240px]";
const CLARO = `bg-[#f4f3f1] text-[#0a0a0a] ${PX} py-16 lg:py-28`;
const ESCURO = `bg-[#0a0a0a] text-white ${PX} py-16 lg:py-28`;
const H2 = "font-display text-[clamp(2.4rem,6vw,5rem)] font-light leading-[0.98] tracking-tight";
const ROTULO = "font-mono text-[11px] uppercase tracking-[0.22em]";
const EASE = [0.22, 1, 0.36, 1] as const;
const dois = (n: number) => String(n).padStart(2, "0");

/** Número que sobe de 0 até `n` quando aparece (estado final direto com movimento reduzido). */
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
    const c = animate(0, n, { duration: 1.3, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [visto, n]);
  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">{dois(v)}</span>
      <span className="sr-only">{dois(n)}</span>
    </span>
  );
}

/** Liga um laço de animação só enquanto o elemento está na tela (e nunca com movimento reduzido). */
function useAtivo<T extends Element>(ref: RefObject<T | null>) {
  const visto = useEmVista(ref, { limiar: 0.3 });
  const [reduzido, setReduzido] = useState(false);
  useEffect(() => setReduzido(prefereMenosMovimento()), []);
  return visto && !reduzido;
}

function Lista({ itens, tone = "light", className = "" }: { itens: readonly string[]; tone?: "light" | "dark"; className?: string }) {
  return (
    <ul className={`space-y-2 ${className}`}>
      {itens.map((x) => (
        <li key={x} className={`flex gap-3 text-[15px] leading-snug ${tone === "dark" ? "text-white/80" : "text-black/75"}`}>
          <span className={`mt-[0.6em] h-px w-3 shrink-0 ${tone === "dark" ? "bg-white/40" : "bg-black/35"}`} aria-hidden="true" />
          {x}
        </li>
      ))}
    </ul>
  );
}

/** Linha com máscara: o texto sobe de dentro da própria linha. */
function LinhaMascara({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className}`}>
      <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay, ease: EASE }}>
        {children}
      </motion.span>
    </span>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Header
// ────────────────────────────────────────────────────────────────────────────────────────────

const PULSO = "M0 60 H520 L548 60 L566 26 L590 104 L612 8 L634 84 L650 60 H1200";

/** Traço de batimento — a referência gráfica ao segmento de saúde. Um brilho percorre a linha. */
function Pulso() {
  const ref = useRef<SVGSVGElement>(null);
  const ativo = useAtivo(ref);
  return (
    <svg ref={ref} viewBox="0 0 1200 120" preserveAspectRatio="none" className="h-14 w-full sm:h-20" aria-hidden="true">
      <motion.path
        d={PULSO}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.3}
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2, delay: 0.5, ease: [0.65, 0, 0.35, 1] }}
      />
      {ativo && (
        <motion.path
          d={PULSO}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray="0.06 0.94"
          initial={{ strokeDashoffset: 0.06 }}
          animate={{ strokeDashoffset: -0.94 }}
          transition={{ duration: 3.2, delay: 2.4, repeat: Infinity, ease: "linear", repeatDelay: 0.6 }}
        />
      )}
    </svg>
  );
}

function Header() {
  return (
    <header className={`relative overflow-hidden bg-[#0a0a0a] text-white ${PX} pb-6 pt-7 lg:pt-10`}>
      <div
        className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-white/[0.05] blur-3xl"
        aria-hidden="true"
      />
      <div className={`relative ${WRAP}`}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="flex items-center gap-2.5 text-white/85"
        >
          <ProcreatingMark className="size-5" />
          <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
        </motion.div>

        <h1 className="mt-16 font-display font-light tracking-tight sm:mt-20 lg:mt-24">
          <LinhaMascara delay={0.1} className="text-[clamp(3rem,10.5vw,9.5rem)] leading-[0.9]">
            Projeto de
          </LinhaMascara>{" "}
          <LinhaMascara delay={0.22} className="text-[clamp(3rem,10.5vw,9.5rem)] leading-[0.9]">
            Posicionamento
          </LinhaMascara>{" "}
          <LinhaMascara delay={0.4} className="mt-5 text-[clamp(1.25rem,2.6vw,2.1rem)] leading-tight text-white/60 sm:mt-7">
            para {CFG.cliente.responsavel} <span className="text-white/30">|</span> <span className="text-white">{E}</span>
          </LinhaMascara>
        </h1>

        <div className="mt-8 text-white sm:mt-10">
          <Pulso />
        </div>
      </div>
    </header>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · Projeto de posicionamento — ilustrações dos pilares
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Vitrine: um perfil se organizando (foto, bio, destaques, fixados). */
function VisualVitrine() {
  const ref = useRef<HTMLDivElement>(null);
  const v = useEmVista(ref, { uma: true, limiar: 0.4 });
  const surge = (i: number) => ({
    initial: false as const,
    animate: { opacity: v ? 1 : 0, y: v ? 0 : 8 },
    transition: { duration: 0.5, delay: v ? 0.15 + i * 0.12 : 0, ease: EASE },
  });
  return (
    <div ref={ref} className="flex h-full flex-col justify-center gap-3 p-5 sm:gap-4 sm:p-6" aria-hidden="true">
      <motion.div {...surge(0)} className="flex items-center gap-4">
        <div className="relative flex size-14 shrink-0 items-center justify-center rounded-full border border-white/40">
          <Camera className="size-5 text-white/60" />
          <motion.span
            className="absolute inset-[-5px] rounded-full border border-white/80"
            initial={false}
            animate={{ scale: v ? 1 : 0.8, opacity: v ? 1 : 0 }}
            transition={{ duration: 0.6, delay: v ? 0.5 : 0 }}
          />
        </div>
        <div className="grid flex-1 grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-2.5 w-7 bg-white/70" />
              <div className="h-1.5 w-10 bg-white/25" />
            </div>
          ))}
        </div>
      </motion.div>
      <motion.div {...surge(1)}>
        <p className="font-display text-lg font-light tracking-tight">{E}</p>
        <div className="mt-2 space-y-1.5">
          {[88, 70, 46].map((w, i) => (
            <motion.div
              key={w}
              className="h-1.5 origin-left bg-white/35"
              style={{ width: `${w}%` }}
              initial={false}
              animate={{ scaleX: v ? 1 : 0 }}
              transition={{ duration: 0.6, delay: v ? 0.4 + i * 0.1 : 0, ease: EASE }}
            />
          ))}
        </div>
      </motion.div>
      <motion.div {...surge(2)} className="flex gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="aspect-square size-7 shrink-0 rounded-full border border-white/40 xl:size-8" />
        ))}
      </motion.div>
      <motion.div {...surge(3)} className="grid grid-cols-3 gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="relative aspect-[4/3] bg-gradient-to-br from-white/20 to-white/5">
            <Pin className="absolute right-1.5 top-1.5 size-3 rotate-45 text-white/80" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

const CENAS = ["Trajetória", "Estrutura", "Autoridade"];

/** Autoridade: quadro cinematográfico (letterbox, terços, REC, timecode, cenas). */
function VisualAutoridade() {
  const ref = useRef<HTMLDivElement>(null);
  const ativo = useAtivo(ref);
  const [cena, setCena] = useState(0);
  const [quadro, setQuadro] = useState(0);
  useEffect(() => {
    if (!ativo) return;
    const a = window.setInterval(() => setCena((c) => (c + 1) % CENAS.length), 2400);
    const b = window.setInterval(() => setQuadro((q) => q + 1), 1000 / 24);
    return () => {
      window.clearInterval(a);
      window.clearInterval(b);
    };
  }, [ativo]);
  const s = Math.floor(quadro / 24);
  const tc = `00:00:${dois(s % 60)}:${dois(quadro % 24)}`;
  return (
    <div ref={ref} className="relative h-full overflow-hidden bg-[radial-gradient(ellipse_at_30%_40%,#2a2a2a,#0a0a0a_70%)]" aria-hidden="true">
      {/* terços */}
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="border-[0.5px] border-white/[0.07]" />
        ))}
      </div>
      {/* cantos de enquadramento */}
      {["left-[8%] top-[20%] border-l border-t", "right-[8%] top-[20%] border-r border-t", "bottom-[20%] left-[8%] border-b border-l", "bottom-[20%] right-[8%] border-b border-r"].map((c) => (
        <span key={c} className={`absolute size-5 border-white/60 ${c}`} />
      ))}
      {/* letterbox */}
      <span className="absolute inset-x-0 top-0 h-[13%] bg-black" />
      <span className="absolute inset-x-0 bottom-0 h-[13%] bg-black" />
      <div className="absolute inset-x-0 top-0 flex h-[13%] items-center justify-between px-4 font-mono text-[9px] uppercase tracking-[0.18em] text-white/70">
        <span className="flex items-center gap-1.5">
          <motion.span
            className="size-1.5 rounded-full bg-[#ff3b30]"
            animate={ativo ? { opacity: [1, 0.2, 1] } : { opacity: 1 }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
          Rec
        </span>
        <span className="tabular-nums">{tc}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex h-[13%] items-center justify-between px-4 font-mono text-[9px] uppercase tracking-[0.18em] text-white/50">
        <span>2.39 : 1</span>
        <span>
          {dois(cena + 1)}/{dois(CENAS.length)}
        </span>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={cena}
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="font-display text-[clamp(1.6rem,3vw,2.3rem)] font-light tracking-tight"
          >
            {CENAS[cena]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Aquisição: público disperso sendo atraído para o centro. */
function VisualAquisicao() {
  const ref = useRef<HTMLDivElement>(null);
  const ativo = useAtivo(ref);
  const pontos = Array.from({ length: 18 }, (_, i) => {
    const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.35;
    const r0 = 175 + (i % 4) * 18;
    const r1 = 44 + (i % 3) * 9;
    return { x0: 200 + Math.cos(ang) * r0, y0: 150 + Math.sin(ang) * r0 * 0.78, x1: 200 + Math.cos(ang) * r1, y1: 150 + Math.sin(ang) * r1 };
  });
  return (
    <div ref={ref} className="relative h-full" aria-hidden="true">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full">
        <circle cx="200" cy="150" r="78" fill="none" stroke="white" strokeOpacity="0.12" strokeDasharray="3 5" />
        <circle cx="200" cy="150" r="118" fill="none" stroke="white" strokeOpacity="0.07" strokeDasharray="3 5" />
        <motion.circle
          cx="200"
          cy="150"
          r="38"
          fill="white"
          initial={false}
          animate={ativo ? { r: [36, 40, 36] } : { r: 38 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
        {pontos.map((p, i) =>
          ativo ? (
            <motion.circle
              key={i}
              r="4"
              fill="white"
              initial={{ cx: p.x0, cy: p.y0, opacity: 0 }}
              animate={{ cx: [p.x0, p.x1], cy: [p.y0, p.y1], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 3.2, delay: (i * 0.19) % 3.2, repeat: Infinity, ease: [0.5, 0, 0.75, 0] }}
            />
          ) : (
            <circle key={i} cx={(p.x0 + p.x1) / 2} cy={(p.y0 + p.y1) / 2} r="3.2" fill="white" opacity="0.6" />
          ),
        )}
        <text x="200" y="150" textAnchor="middle" dominantBaseline="central" fill="#0a0a0a" fontSize="11" letterSpacing="1.5" className="font-mono uppercase">
          {E}
        </text>
      </svg>
    </div>
  );
}

const PILARES = [
  {
    nome: "Vitrine profissional",
    texto: `Estruturação dos perfis da ${E} e de Marcelo.`,
    itens: ["Foto de perfil.", "Biografia.", "Destaques.", "Publicações fixadas.", "Meta Business.", "Organização dos canais digitais."],
    visual: <VisualVitrine />,
  },
  {
    nome: "Autoridade digital",
    texto: "Produção de 03 vídeos estratégicos e cinematográficos para posicionamento da empresa.",
    itens: [`História e trajetória da ${E}.`, "Estrutura, equipamentos e metodologia.", "Experiência, conhecimento e autoridade."],
    visual: <VisualAutoridade />,
  },
  {
    nome: "Aquisição de clientes",
    texto: "Produção de 03 vídeos estratégicos direcionados à atração de potenciais clientes.",
    itens: [
      "Atração de estudantes e profissionais da saúde.",
      "Divulgação das oportunidades de capacitação.",
      "Apresentação dos treinamentos para empresas e instituições.",
    ],
    visual: <VisualAquisicao />,
  },
];

function Projeto() {
  return (
    <section id="projeto" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="01" tone="light">
            Projeto de posicionamento
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-6`}>O que vamos fazer.</h2>
        </Reveal>

        <ol className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-5 lg:mt-16 lg:gap-8">
          {PILARES.map((p, i) => (
            <li key={p.nome}>
              <Reveal delay={i * 0.08}>
                <div className="group relative aspect-square overflow-hidden bg-[#0a0a0a] md:aspect-[4/5] xl:aspect-square text-white transition-transform duration-500 hover:-translate-y-1 motion-reduce:transition-none">
                  {p.visual}
                </div>
                <div className="mt-6 flex items-baseline gap-4">
                  <span className="font-display text-5xl font-light leading-none tracking-tight lg:text-6xl">{dois(i + 1)}</span>
                  <span className={`${ROTULO} text-black`}>{p.nome}</span>
                </div>
                <p className="mt-4 text-base leading-relaxed text-black/70">{p.texto}</p>
                <Lista itens={p.itens} className="mt-5" />
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 02 · Investimento
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Drone em traço, com as hélices girando. */
function IconeDrone({ className = "" }: { className?: string }) {
  const helices = [
    [5, 5],
    [19, 5],
    [5, 19],
    [19, 19],
  ];
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
      <rect x="9" y="9" width="6" height="6" rx="1.5" />
      <path d="M9.5 9.5 6.5 6.5M14.5 9.5l3-3M9.5 14.5l-3 3M14.5 14.5l3 3" />
      {helices.map(([x, y]) => (
        <g key={`${x}${y}`} className="origin-center [transform-box:fill-box] motion-safe:animate-[spin_0.5s_linear_infinite]">
          <path d={`M${x - 3.5} ${y}h7`} />
        </g>
      ))}
    </svg>
  );
}

const EQUIPE = [
  { nome: "Videomaker", icone: <Video className="size-6" strokeWidth={1.5} /> },
  { nome: "Fotógrafo", icone: <Camera className="size-6" strokeWidth={1.5} /> },
  { nome: "Operador de drone", icone: <IconeDrone className="size-6" /> },
];

const NUMEROS = [
  { n: 6, sufixo: "", rotulo: "Vídeos produzidos e editados" },
  { n: 4, sufixo: "h", rotulo: "De captação presencial" },
  { n: 3, sufixo: "", rotulo: "Profissionais em campo" },
  { n: 2, sufixo: "", rotulo: `Perfis estruturados · ${E} e Marcelo` },
];

const INCLUSO = [
  "Planejamento estratégico.",
  "Construção do mapa mental.",
  "Desenvolvimento de roteiros.",
  `Estruturação dos perfis da ${E} e de Marcelo.`,
  "Foto de perfil, biografia, destaques e publicações fixadas.",
  "Organização do Meta Business e dos canais digitais.",
  "04 horas de captação presencial.",
  "Videomaker.",
  "Fotógrafo.",
  "Operador de drone.",
  "Produção e edição de 06 vídeos — 03 de autoridade e 03 de aquisição.",
  "Planejamento editorial.",
  "Direcionamento estratégico das publicações.",
];

function Preco() {
  const inv = CFG.investimento;
  const ref = useRef<HTMLDivElement>(null);
  const v = useEmVista(ref, { uma: true, limiar: 0.5 });
  const maxParcelas = Math.max(...Object.keys(CFG.taxasCartao).map(Number));
  const desconto = Math.round((1 - inv.valor / inv.referencia) * 100);
  return (
    <div ref={ref}>
      <p className="text-lg text-white/50">
        De{" "}
        <span className="relative inline-block tabular-nums">
          {brl(inv.referencia)}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ scaleX: v ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
            className="absolute inset-x-[-4%] top-1/2 h-[2px] origin-left -rotate-3 bg-[#ff3b30]"
          />
        </span>
      </p>
      <motion.div
        initial={false}
        animate={{ opacity: v ? 1 : 0, y: v ? 0 : 16 }}
        transition={{ duration: 0.7, delay: 0.7, ease: EASE }}
      >
        <p className={`${ROTULO} mt-6 text-white/60`}>Por</p>
        <p className="mt-2 whitespace-nowrap font-display text-[clamp(3rem,13vw,4.75rem)] lg:text-[clamp(3rem,5.2vw,5rem)] font-light leading-[0.9] tracking-tight tabular-nums">
          {brl(inv.valor)}
        </p>
        <p className="mt-4 text-base text-white/75">Via PIX ou cartão de crédito em até {maxParcelas}x.</p>
        {desconto > 0 && (
          <p className="mt-5 inline-block bg-white px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-black">
            {desconto}% abaixo do valor de referência
          </p>
        )}
      </motion.div>
    </div>
  );
}

function Investimento() {
  const inv = CFG.investimento;
  const detalhado = inv.detalhamento.every((d) => typeof d.valor === "number");
  const listaRef = useRef<HTMLUListElement>(null);
  const listaVista = useEmVista(listaRef, { uma: true, limiar: 0.2 });
  return (
    <section id="investimento" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02">Investimento e possibilidades de pagamento</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-6`}>Investimento.</h2>
        </Reveal>

        {/* Números do projeto */}
        <ul className="mt-10 grid grid-cols-2 border-t border-white/15 lg:mt-16 lg:grid-cols-4">
          {NUMEROS.map((x, i) => (
            <li key={x.rotulo} className={`border-b border-white/15 py-6 pr-4 lg:border-b-0 lg:py-8 ${i % 2 === 1 ? "pl-4 lg:pl-0" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""}`}>
              <Reveal delay={i * 0.06}>
                <p className="font-display text-[clamp(3rem,7vw,5.25rem)] font-light leading-[0.85] tracking-tight">
                  <ContaAte n={x.n} />
                  {x.sufixo && <span className="text-[0.55em] text-white/60">{x.sufixo}</span>}
                </p>
                <p className="mt-3 max-w-[20ch] font-mono text-[10px] uppercase leading-snug tracking-[0.18em] text-white/60 sm:text-[11px]">{x.rotulo}</p>
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* Tudo o que está incluso */}
          <div className="lg:col-span-7">
            <p className={`${ROTULO} text-white/60`}>Equipe em campo</p>
            <ul className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              {EQUIPE.map((m, i) => (
                <li key={m.nome}>
                  <Reveal delay={i * 0.08}>
                    <div className="flex aspect-square flex-col justify-between border border-white/20 p-3 transition-colors duration-300 hover:border-white hover:bg-white hover:text-black sm:aspect-[4/3] sm:p-5">
                      {m.icone}
                      <span className="text-[13px] leading-tight sm:text-base">{m.nome}</span>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>

            <p className={`${ROTULO} mt-10 text-white/60`}>Tudo o que está incluso</p>
            <ul ref={listaRef} className="mt-4 grid grid-cols-1 border-t border-white/15 sm:grid-cols-2 sm:gap-x-8">
              {INCLUSO.map((x, i) => (
                <motion.li
                  key={x}
                  initial={false}
                  animate={{ opacity: listaVista ? 1 : 0.15 }}
                  transition={{ duration: 0.4, delay: listaVista ? i * 0.06 : 0 }}
                  className="flex items-start gap-3 border-b border-white/10 py-3 text-[15px] leading-snug text-white/85"
                >
                  <motion.span
                    initial={false}
                    animate={{ scale: listaVista ? 1 : 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20, delay: listaVista ? 0.1 + i * 0.06 : 0 }}
                    className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-white text-black"
                  >
                    <Check className="size-2.5" strokeWidth={3} />
                  </motion.span>
                  {x}
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Preço */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-10">
              <Preco />
              {detalhado ? (
                <dl className="mt-10 border-t border-white/15">
                  {inv.detalhamento.map((d) => (
                    <div key={d.categoria} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                      <dt className="text-[15px] text-white/80">{d.categoria}</dt>
                      <dd className="tabular-nums text-white">{brl(d.valor ?? 0)}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        </div>

        {/* Simulador */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-white/15 pt-10 lg:mt-20 lg:grid-cols-12 lg:gap-14 lg:pt-14">
          <Reveal className="lg:col-span-5">
            <p className={`${ROTULO} text-white/60`}>Possibilidades de pagamento</p>
            <p className="mt-4 max-w-[18ch] font-display text-[clamp(1.8rem,3.4vw,2.75rem)] font-light leading-[1.05] tracking-tight">
              Simule a condição que faz sentido para você.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-7">
            <SimuladorPagamento />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 03 · Calendário de planejamento
// ────────────────────────────────────────────────────────────────────────────────────────────

function Calendario() {
  const ref = useRef<HTMLOListElement>(null);
  const v = useEmVista(ref, { uma: true, limiar: 0.2 });
  const total = CFG.calendario.length;
  return (
    <section id="calendario" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="03" tone="light">
            Calendário
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-6`}>Calendário de planejamento.</h2>
        </Reveal>

        <div className="relative mt-10 lg:mt-16">
          {/* trilho que se preenche: vertical no celular, horizontal no desktop */}
          <div className="absolute bottom-6 left-[6px] top-2 w-px bg-black/15 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[6px] lg:h-px lg:w-auto" aria-hidden="true">
            <motion.span
              className="absolute inset-0 origin-top bg-black lg:origin-left"
              initial={false}
              animate={{ scaleY: v ? 1 : 0, scaleX: v ? 1 : 0 }}
              transition={{ duration: 0.6 * total, ease: [0.65, 0, 0.35, 1] }}
            />
          </div>
          <ol ref={ref} className="relative grid grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-6">
            {CFG.calendario.map((e, i) => (
              <li key={e.etapa} className="relative pl-9 lg:pl-0 lg:pt-12">
                <motion.span
                  className="absolute left-0 top-0.5 size-[13px] rounded-full border border-black bg-[#f4f3f1] lg:top-0"
                  initial={false}
                  animate={{ backgroundColor: v ? "#0a0a0a" : "#f4f3f1", scale: v ? 1 : 0.7 }}
                  transition={{ duration: 0.3, delay: v ? 0.2 + i * 0.6 : 0 }}
                  aria-hidden="true"
                />
                <Reveal delay={i * 0.06}>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-4xl font-light leading-none tracking-tight lg:text-5xl">{dois(i + 1)}</span>
                    <span className={`${ROTULO} text-black/45`}>Etapa</span>
                  </div>
                  <h3 className="mt-4 font-display text-[1.6rem] font-light leading-tight tracking-tight">{e.etapa}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-black/65">{e.texto}</p>
                  <p
                    className={`mt-5 inline-flex min-h-9 items-center gap-2 border px-3 font-mono text-[11px] uppercase tracking-[0.18em] ${
                      e.data ? "border-black bg-black text-white" : "border-dashed border-black/30 text-black/50"
                    }`}
                  >
                    <span className={`size-1.5 rounded-full ${e.data ? "bg-white" : "bg-black/30"}`} aria-hidden="true" />
                    {e.data ?? "Data a definir"}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 04 · Análise de marketing — ilustrações de cada tópico
// ────────────────────────────────────────────────────────────────────────────────────────────

const aparece = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.15 + i * 0.08, ease: EASE },
});

function VisualIndicadores() {
  const itens = [
    { v: "2008", r: "Desde" },
    { v: "≈15", r: "Instrutores" },
    { v: "+20", r: "Cursos" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2" aria-hidden="true">
      {itens.map((x, i) => (
        <motion.div key={x.r} {...aparece(i)} className="border-t border-white/30 pt-3">
          <p className="font-display text-[clamp(2rem,5vw,3.5rem)] font-light leading-none tracking-tight">{x.v}</p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{x.r}</p>
        </motion.div>
      ))}
    </div>
  );
}

function VisualMarca() {
  return (
    <div className="relative mx-auto flex h-36 max-w-sm items-center justify-center overflow-hidden sm:h-44" aria-hidden="true">
      <motion.div
        initial={{ x: -80, opacity: 0 }}
        animate={{ x: -50, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
        className="absolute flex size-32 items-center justify-start rounded-full border border-white/50 pl-3 sm:size-40 sm:pl-5"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">Marcelo</span>
      </motion.div>
      <motion.div
        initial={{ x: 80, opacity: 0 }}
        animate={{ x: 50, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
        className="absolute flex size-32 items-center justify-end rounded-full border border-white/50 pr-3 sm:size-40 sm:pr-5"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">{E}</span>
      </motion.div>
      <motion.span
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="relative bg-white px-1.5 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-black sm:text-[9px]"
      >
        Autoridade
      </motion.span>
    </div>
  );
}

/** +20 cursos → cerca de 5 ofertas: os pontos se agrupam. */
function VisualOfertas() {
  const [agrupar, setAgrupar] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setAgrupar(true), 350);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div aria-hidden="true">
      <div className="relative mx-auto aspect-[5/2] w-full max-w-md">
        {Array.from({ length: 20 }, (_, i) => {
          const col = i % 5;
          const lin = Math.floor(i / 5);
          const p = agrupar ? { left: `${10 + col * 20}%`, top: `${38 + lin * 8}%` } : { left: `${10 + col * 20}%`, top: `${8 + lin * 28}%` };
          return (
            <motion.span
              key={i}
              className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
              initial={false}
              animate={{ left: p.left, top: p.top, opacity: agrupar ? 0.95 : 0.4 }}
              transition={{ duration: 1, delay: agrupar ? col * 0.07 : 0, ease: [0.65, 0, 0.35, 1] }}
            />
          );
        })}
        {Array.from({ length: 5 }, (_, c) => (
          <motion.span
            key={c}
            className="absolute size-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40"
            style={{ left: `${10 + c * 20}%`, top: "50%" }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: agrupar ? 1 : 0, scale: agrupar ? 1 : 0.5 }}
            transition={{ duration: 0.5, delay: 1 + c * 0.07 }}
          />
        ))}
      </div>
      <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">+20 cursos → cerca de 5 ofertas estratégicas · em estudo</p>
    </div>
  );
}

/** Divulgação de última hora × audiência construída antes da turma (ilustrativo). */
function VisualAquisicaoTempo() {
  return (
    <div aria-hidden="true">
      <svg viewBox="0 0 400 150" className="h-auto w-full">
        <line x1="0" y1="130" x2="400" y2="130" stroke="white" strokeOpacity="0.2" />
        <line x1="330" y1="10" x2="330" y2="130" stroke="white" strokeOpacity="0.35" strokeDasharray="3 4" />
        <motion.path
          d="M0 128 H290 C305 128 312 70 322 70 C332 70 335 128 350 128 H400"
          fill="none"
          stroke="white"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
        />
        <motion.path
          d="M0 124 C80 118 150 96 220 72 C270 55 300 40 400 22"
          fill="none"
          stroke="white"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, delay: 0.6, ease: EASE }}
        />
      </svg>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="flex items-center gap-2 text-white/50">
          <span className="h-px w-5 bg-white/40" />
          Divulgação de última hora
        </span>
        <span className="flex items-center gap-2 text-white">
          <span className="h-0.5 w-5 bg-white" />
          Audiência construída antes da turma
        </span>
        <span className="flex items-center gap-2 text-white/50">
          <span className="h-3 w-px border-l border-dashed border-white/60" />
          Abertura da turma
        </span>
      </div>
    </div>
  );
}

function VisualMercados({ mercados }: { mercados: readonly string[] }) {
  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {mercados.map((m, i) => (
        <motion.li
          key={m}
          {...aparece(i * 0.6)}
          className="flex min-h-16 flex-col justify-between border border-white/20 p-3 transition-colors hover:border-white"
        >
          <span className="font-mono text-[9px] text-white/40">{dois(i + 1)}</span>
          <span className="text-sm leading-tight text-white/90">{m.replace(/\.$/, "")}</span>
        </motion.li>
      ))}
    </ul>
  );
}

function VisualFluxo() {
  const nos = ["Canais", "Atendimento", "Oportunidades", "Campanhas"];
  return (
    <div className="relative" aria-hidden="true">
      <div className="absolute left-[12.5%] right-[12.5%] top-[18px] h-px bg-white/15">
        <motion.span
          className="absolute inset-0 origin-left bg-white"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.4, delay: 0.3, ease: [0.65, 0, 0.35, 1] }}
        />
      </div>
      <ol className="relative grid grid-cols-4">
        {nos.map((n, i) => (
          <li key={n} className="flex flex-col items-center gap-3 text-center">
            <motion.span
              initial={{ scale: 0.5, backgroundColor: "#0a0a0a" }}
              animate={{ scale: 1, backgroundColor: "#ffffff" }}
              transition={{ duration: 0.3, delay: 0.3 + i * 0.4 }}
              className="flex size-9 items-center justify-center rounded-full border border-white font-mono text-[10px] text-black"
            >
              {dois(i + 1)}
            </motion.span>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/70 sm:text-[10px]">{n}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

type Escopo = "projeto" | "base" | "futuro";
const ESCOPO: Record<Escopo, string> = {
  projeto: "Executado no projeto de posicionamento",
  base: "Base no projeto · continuidade em etapa futura",
  futuro: "Estratégia para etapa futura · não incluso",
};

/** ● incluso · ◐ base · ○ futuro */
function MarcaEscopo({ escopo, className = "size-3" }: { escopo: Escopo; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="6" cy="6" r="5" fill={escopo === "projeto" ? "white" : "none"} stroke="white" strokeOpacity={escopo === "futuro" ? 0.5 : 1} strokeDasharray={escopo === "futuro" ? "2 1.6" : undefined} />
      {escopo === "base" && <path d="M6 1a5 5 0 0 0 0 10z" fill="white" />}
    </svg>
  );
}

type Topico = { titulo: string; escopo: Escopo; identificamos: string[]; mercados?: string[]; direcionamento: string[]; visual?: () => ReactNode };

const ANALISE: Topico[] = [
  {
    titulo: "Posicionamento e percepção de valor",
    escopo: "projeto",
    visual: () => <VisualIndicadores />,
    identificamos: [
      `A ${E} possui uma trajetória desde 2008, aproximadamente 15 instrutores, mais de 20 cursos e uma estrutura relevante de equipamentos e simuladores.`,
      "Entretanto, esses diferenciais ainda podem ser melhor explorados na comunicação digital.",
    ],
    direcionamento: [
      "Profissionalização da imagem digital.",
      "Comunicação dos diferenciais da empresa.",
      "Valorização da metodologia de ensino.",
      "Demonstração da estrutura e dos equipamentos.",
      `Construção de uma comunicação compatível com a experiência da ${E}.`,
    ],
  },
  {
    titulo: "Marca pessoal e autoridade",
    escopo: "projeto",
    visual: () => <VisualMarca />,
    identificamos: [
      "Marcelo possui conhecimento técnico, experiência profissional e reconhecimento entre os alunos.",
      "Os conteúdos que já publicou apresentando técnicas, equipamentos e bastidores despertaram interesse do público, conforme relatado na reunião.",
    ],
    direcionamento: [
      `Marcelo como rosto e referência técnica da ${E}.`,
      "Conteúdos educativos.",
      "Bastidores dos treinamentos.",
      "Demonstrações práticas.",
      "Valorização da experiência dos instrutores.",
      "Integração entre a marca pessoal e a marca institucional.",
    ],
  },
  {
    titulo: "Estruturação dos produtos",
    escopo: "futuro",
    visual: () => <VisualOfertas />,
    identificamos: [
      `A ${E} possui um portfólio amplo de cursos, mas concentrar esforços de comunicação em muitos produtos simultaneamente pode dificultar o planejamento comercial e a distribuição do investimento em marketing.`,
    ],
    direcionamento: [
      "Identificar os cursos com maior potencial comercial.",
      "Estudar a composição de aproximadamente cinco ofertas estratégicas.",
      "Criar possibilidades de combos de capacitação.",
      "Trabalhar ofertas direcionadas a diferentes perfis profissionais.",
      "Organizar o calendário de cursos por cidade.",
      "Planejar campanhas com maior antecedência.",
    ],
  },
  {
    titulo: "Aquisição de clientes",
    escopo: "base",
    visual: () => <VisualAquisicaoTempo />,
    identificamos: [
      "Atualmente, a aquisição de alunos acontece principalmente por meio da divulgação de cursos, impulsionamentos pontuais e atendimento aos interessados.",
      "Existe uma oportunidade de construir uma comunicação que atraia profissionais antes mesmo da abertura de novas turmas.",
    ],
    direcionamento: [
      "Produção de conteúdos para atração de público qualificado.",
      "Construção de audiência interessada em capacitação.",
      "Conteúdos de autoridade técnica.",
      "Comunicação segmentada por perfil profissional.",
      "Planejamento antecipado das divulgações.",
      "Desenvolvimento de estratégias de aquisição menos dependentes de anúncios de última hora.",
    ],
  },
  {
    titulo: "Expansão comercial e prospecção ativa",
    escopo: "futuro",
    identificamos: [
      `Além das matrículas individuais, a ${E} possui estrutura para atender empresas, instituições e órgãos públicos por meio de treinamentos fechados.`,
      "Durante a reunião, identificamos mercados que podem ser explorados de maneira mais direcionada:",
    ],
    mercados: ["Prefeituras e secretarias de saúde.", "Hospitais.", "Escolas e creches.", "Academias.", "Hotéis.", "Indústrias.", "Empresas."],
    direcionamento: [
      "Estruturar apresentações comerciais específicas.",
      "Identificar potenciais contratantes.",
      "Desenvolver abordagens personalizadas.",
      "Produzir materiais audiovisuais direcionados ao mercado institucional.",
      "Preparar a presença digital para receber potenciais clientes provenientes da prospecção ativa.",
    ],
  },
  {
    titulo: "Organização e inteligência comercial",
    escopo: "futuro",
    visual: () => <VisualFluxo />,
    identificamos: ["O atendimento aos interessados está concentrado em processos manuais, enquanto diferentes cursos são divulgados simultaneamente."],
    direcionamento: [
      "Organização dos canais de atendimento.",
      "Estudo de automações.",
      "Padronização das informações comerciais.",
      "Organização das oportunidades de venda.",
      "Planejamento de campanhas.",
      "Avaliação de ferramentas de inteligência artificial.",
      "Estudo de produtos educacionais digitais.",
    ],
  },
];

function ItemAnalise({ item, i, aberto, alternar }: { item: Topico; i: number; aberto: boolean; alternar: () => void }) {
  const id = useId();
  return (
    <li className={`border-b border-white/15 transition-colors duration-500 ${aberto ? "bg-white/[0.04]" : ""}`}>
      <h3>
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls={`${id}-painel`}
          onClick={alternar}
          className="group flex w-full items-center gap-4 px-1 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-8 sm:px-4 sm:py-7"
        >
          <span
            className={`w-[2.4ch] shrink-0 font-display text-[clamp(2.2rem,5vw,4rem)] font-light leading-none tracking-tight transition-colors duration-300 ${
              aberto ? "text-white" : "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)] group-hover:[-webkit-text-stroke:1px_white]"
            }`}
          >
            {dois(i + 1)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[clamp(1.25rem,2.6vw,2.1rem)] font-light leading-[1.1] tracking-tight transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
              {item.titulo}
            </span>
            <span className={`mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] ${item.escopo === "projeto" ? "text-white/85" : "text-white/50"}`}>
              <MarcaEscopo escopo={item.escopo} />
              {ESCOPO[item.escopo]}
            </span>
          </span>
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 sm:size-12 ${
              aberto ? "rotate-45 border-white bg-white text-black" : "border-white/30 text-white/70 group-hover:border-white group-hover:text-white"
            }`}
            aria-hidden="true"
          >
            <Plus className="size-4 sm:size-5" />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div
            id={`${id}-painel`}
            role="region"
            aria-label={item.titulo}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="px-1 pb-10 sm:px-4 lg:pl-[8.5rem]">
              {item.visual && <div className="mb-10 border-y border-white/10 py-8">{item.visual()}</div>}
              <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-14">
                <motion.div {...aparece(0)}>
                  <p className={`${ROTULO} text-white/50`}>O que identificamos</p>
                  {item.identificamos.map((t, k) => (
                    <p
                      key={t}
                      className={`mt-4 leading-relaxed ${k === 0 ? "font-display text-[clamp(1.15rem,1.8vw,1.4rem)] font-light tracking-tight text-white" : "text-[15px] text-white/70"}`}
                    >
                      {t}
                    </p>
                  ))}
                  {item.mercados && (
                    <div className="mt-5">
                      <VisualMercados mercados={item.mercados} />
                    </div>
                  )}
                </motion.div>
                <motion.div {...aparece(1)}>
                  <p className={`${ROTULO} text-white/50`}>Direcionamento estratégico</p>
                  <ul className="mt-4 border-t border-white/10">
                    {item.direcionamento.map((d, k) => (
                      <motion.li
                        key={d}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.3 + k * 0.05, ease: EASE }}
                        className="flex items-start gap-3 border-b border-white/10 py-3 text-[15px] leading-snug text-white/85"
                      >
                        <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-white/45" aria-hidden="true" />
                        {d}
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Analise() {
  const [abertos, setAbertos] = useState<Set<number>>(() => new Set());
  const alternar = (i: number) =>
    setAbertos((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  const contagem = (e: Escopo) => ANALISE.filter((t) => t.escopo === e).length;
  return (
    <section id="analise" className={`${ESCURO} relative overflow-hidden`}>
      <div className="pointer-events-none absolute -left-48 top-24 size-[36rem] rounded-full bg-white/[0.035] blur-3xl" aria-hidden="true" />
      <div className={`relative ${WRAP}`}>
        <Reveal>
          <SectionLabel n="04">Análise de marketing | {E}</SectionLabel>
        </Reveal>
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal delay={0.06} className="lg:col-span-8">
            <h2 className={H2}>Nossa análise sobre a {E}.</h2>
            <p className="mt-5 text-lg text-white/60 sm:text-xl">Diagnóstico e direcionamentos a partir da nossa reunião.</p>
          </Reveal>

          {/* Mapa de escopo dos 6 tópicos */}
          <Reveal delay={0.12} className="lg:col-span-4">
            <div className="flex gap-1" aria-hidden="true">
              {ANALISE.map((t, i) => (
                <motion.span
                  key={t.titulo}
                  className={`h-2 flex-1 origin-left ${
                    t.escopo === "projeto" ? "bg-white" : t.escopo === "base" ? "bg-[linear-gradient(90deg,white_50%,rgba(255,255,255,0.2)_50%)]" : "border border-dashed border-white/40"
                  }`}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.08, ease: EASE }}
                />
              ))}
            </div>
            <ul className="mt-4 space-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
              {(["projeto", "base", "futuro"] as const).map((e) => (
                <li key={e} className="flex items-center gap-2.5">
                  <MarcaEscopo escopo={e} />
                  <span>
                    {dois(contagem(e))} · {e === "projeto" ? "Executado no projeto" : e === "base" ? "Base no projeto, continuidade futura" : "Etapa futura · não incluso"}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <ol className="mt-12 border-t border-white/15 lg:mt-16">
          {ANALISE.map((item, i) => (
            <ItemAnalise key={item.titulo} item={item} i={i} aberto={abertos.has(i)} alternar={() => alternar(i)} />
          ))}
        </ol>

        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-white/50">
          Prospecção ativa, automações, gestão de tráfego e desenvolvimento de produtos digitais não estão inclusos no investimento de{" "}
          {brl(CFG.investimento.valor)} e poderão ser desenvolvidos em projetos específicos.
        </p>
      </div>
    </section>
  );
}

function Rodape() {
  return (
    <footer className={`border-t border-white/10 bg-[#0a0a0a] text-white/60 ${PX} py-8`}>
      <div className={`${WRAP} flex items-center gap-2.5`}>
        <ProcreatingMark className="size-4" />
        <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
      </div>
    </footer>
  );
}

export function PropostaMarcelo() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative overflow-x-clip bg-[#0a0a0a] font-sans text-white">
        <motion.div aria-hidden="true" style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/70 mix-blend-difference" />
        <Header />
        <Projeto />
        <Investimento />
        <Calendario />
        <Analise />
        <Rodape />
      </main>
    </MotionConfig>
  );
}
