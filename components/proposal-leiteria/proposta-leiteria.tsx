"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { Reveal, SectionLabel, WhatsappIcon, prefereMenosMovimento, useEmVista } from "@/components/proposal-restaurantes/primitives";
import { whatsappHref } from "@/components/proposal-restaurantes/config";
import { PROPOSTA_LEITERIA as CFG } from "./config";
import { ACRESCIMO_CARTAO, MAX_PARCELAS, MENSAL, OPCOES, TOTAL_CARTAO, TOTAL_HABITUAL, TOTAL_SERVICOS, brl, brlInteiro, mensagemEscolha, parcela } from "./pagamento";
import { MARCAS, type Marca } from "./marcas";
import { Retrospectiva } from "./retrospectiva";
import "./leiteria.css";

/**
 * Proposta Grupo Leiteria — retrospectiva → agradecimento → visão de futuro → plano por marca →
 * entregáveis → investimento → convite.
 * Linguagem visual: a da proposta Marcelo Gomes (tipografia display, blocos preto/papel, rótulos
 * mono numerados, animações que explicam). Abertura: técnica de revelação do site da Nicole.
 * Sem fotos do grupo disponíveis: composições tipográficas/cinematográficas (nunca banco de imagens).
 */

const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1240px]";
const CLARO = `bg-[#f4f3f1] text-[#0a0a0a] ${PX} py-20 lg:py-32`;
const ESCURO = `bg-[#0a0a0a] text-white ${PX} py-20 lg:py-32`;
const H2 = "font-display text-[clamp(2.4rem,6vw,5.25rem)] font-light leading-[0.98] tracking-tight";
const ROTULO = "font-mono text-[11px] uppercase tracking-[0.22em]";
const EASE = [0.22, 1, 0.36, 1] as const;
const dois = (n: number) => String(n).padStart(2, "0");
const I = CFG.investimento;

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

// ────────────────────────────────────────────────────────────────────────────────────────────
// Agradecimento
// ────────────────────────────────────────────────────────────────────────────────────────────

function Agradecimento() {
  return (
    <section aria-labelledby="obrigado-t" className={`${CLARO} lg:py-44`}>
      <div className={WRAP}>
        <Reveal>
          <p className={`${ROTULO} text-black/55`}>Uma história que merece ser contada.</p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="obrigado-t" className="mt-8 max-w-[16ch] font-display text-[clamp(2.6rem,7.4vw,7rem)] font-light leading-[0.96] tracking-tight">
            Obrigado por nos deixar fazer parte dessa história.
          </h2>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 lg:mt-24 lg:grid-cols-12">
          <div className="space-y-6 text-[17px] leading-relaxed text-black/70 sm:text-lg lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p>Olhar para tudo o que vocês construíram foi também entender a força de quem nunca parou de se reinventar.</p>
            </Reveal>
            <Reveal delay={0.05}>
              <p>Cada novo negócio, cada mudança e cada pessoa que fez parte dessa trajetória ajudou a construir o Grupo Leiteria de hoje.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-black">Foi um prazer transformar um pedaço dessa história em filme.</p>
            </Reveal>
            <Reveal delay={0.15}>
              <p>E acreditamos que os próximos capítulos merecem ser contados com a mesma grandeza.</p>
            </Reveal>
          </div>
        </div>

        {/* Fechamento: olha para trás → olha para a frente (a linha avança com a rolagem) */}
        <div className="mt-24 border-t border-black/15 pt-10 lg:mt-40 lg:pt-14">
          <p className="font-display text-[clamp(1.7rem,4.2vw,3.6rem)] font-light leading-[1.08] tracking-tight">
            <span className="block text-black/45">Essa retrospectiva olha para trás.</span>
            <span className="block">Nossa próxima ideia olha para a frente.</span>
          </p>
          <div className="mt-8 flex items-center" aria-hidden="true">
            <span className="lt-avanca h-px flex-1 bg-black" />
            <svg viewBox="0 0 14 14" className="-ml-px size-3.5" fill="none">
              <path d="M1 1l11 6-11 6" stroke="black" strokeWidth="1" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · O próximo capítulo
// ────────────────────────────────────────────────────────────────────────────────────────────

function ProximoCapitulo() {
  return (
    <section aria-labelledby="capitulo-t" className={`${ESCURO} relative overflow-hidden`}>
      <div className={`relative ${WRAP}`}>
        <Reveal>
          <SectionLabel n="01">O próximo capítulo</SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 id="capitulo-t" className={H2}>
              Grandes histórias não param de acontecer.
            </h2>
          </Reveal>
          <Reveal delay={0.12} className="space-y-5 text-[17px] leading-relaxed text-white/70 lg:col-span-5 lg:pt-3">
            <p>O Grupo Leiteria construiu diferentes negócios, experiências e maneiras de se conectar com Porto Alegre.</p>
            <p>
              Agora, queremos ajudar cada uma dessas marcas a comunicar seu próprio valor, enquanto fortalecemos a imagem do grupo que existe por trás de todas
              elas.
            </p>
          </Reveal>
        </div>

        {/* Grande composição tipográfica: cada linha se preenche com a rolagem */}
        <p className="mt-24 font-display text-[clamp(2.7rem,9.4vw,9rem)] font-light leading-[0.95] tracking-[-0.035em] lg:mt-36">
          <span className="lt-preenche block">Seis marcas.</span>
          <span className="lt-preenche block sm:pl-[0.8em]">Seis personalidades.</span>
          <span className="lt-preenche block text-right">Uma mesma visão de futuro.</span>
        </p>

        <ul className="mt-14 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 sm:text-[11px] lg:mt-20">
          {MARCAS.map((m, i) => (
            <li key={m.slug} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full" style={{ background: m.acento }} aria-hidden="true" />
              <span className="text-white/35">{dois(i + 1)}</span> {m.nome}
            </li>
          ))}
        </ul>

        <Reveal className="mt-14 lg:mt-20">
          <p className="max-w-[34ch] font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-light leading-[1.2] tracking-tight text-white/85">
            Não queremos apenas produzir vídeos. Queremos construir posicionamento, reconhecimento e presença digital.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 02 · O que queremos construir
// ────────────────────────────────────────────────────────────────────────────────────────────

const FRENTES = [
  {
    nome: "Autoridade institucional",
    texto: "Mostrar as pessoas, as decisões e a visão empresarial por trás do Grupo Leiteria.",
    itens: [
      "Tiago Leite e Fernanda Carpenedo.",
      "História e evolução do grupo.",
      "Liderança e empreendedorismo.",
      "Cultura e equipe.",
      "Bastidores de decisões.",
      "Expansão e novos projetos.",
      "Campanha dos 10 anos em 2027.",
    ],
  },
  {
    nome: "Posicionamento por marca",
    texto: "Fazer com que cada negócio seja reconhecido pelo que o torna único.",
    itens: ["Linguagem própria.", "Identidade audiovisual.", "Pilares editoriais.", "Produtos e diferenciais.", "Experiência do público.", "Comunicação adequada a cada perfil."],
  },
  {
    nome: "Presença e aquisição",
    texto: "Transformar atenção em interesse, visitas e oportunidades comerciais.",
    itens: [
      "Conteúdos de atração.",
      "Divulgação de experiências.",
      "Campanhas sazonais.",
      "Calendário editorial.",
      "Organização dos perfis.",
      "Criativos orientados a conversão.",
      "Análise de desempenho.",
    ],
  },
];

function Construir() {
  return (
    <section aria-labelledby="construir-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02" tone="light">
            O que queremos construir
          </SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal delay={0.06} className="lg:col-span-6">
            <h2 id="construir-t" className={H2}>
              Mais do que restaurantes. Uma referência.
            </h2>
          </Reveal>
          <Reveal delay={0.12} className="space-y-5 text-[17px] leading-relaxed text-black/70 lg:col-span-5 lg:col-start-8 lg:pt-3">
            <p>A trajetória do Grupo Leiteria já demonstra capacidade de empreender, criar marcas e transformar negócios.</p>
            <p>
              Nossa proposta é transformar essa história em uma comunicação contínua, capaz de fortalecer a reputação do grupo e aumentar o valor percebido de
              cada operação.
            </p>
          </Reveal>
        </div>

        <ol className="mt-16 grid grid-cols-1 border-t border-black/15 md:grid-cols-3 lg:mt-24">
          {FRENTES.map((f, i) => (
            <li key={f.nome} className={`border-b border-black/15 py-10 md:border-b-0 md:py-12 ${i > 0 ? "md:border-l md:pl-8 lg:pl-10" : ""} md:pr-8`}>
              <Reveal delay={i * 0.08}>
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-6xl font-light leading-none tracking-tight lg:text-7xl">{dois(i + 1)}</span>
                  <span className={`${ROTULO} text-black`}>Frente</span>
                </div>
                <h3 className={`${ROTULO} mt-8 text-black`}>{f.nome}</h3>
                <p className="mt-4 font-display text-[1.45rem] font-light leading-[1.2] tracking-tight">{f.texto}</p>
                <Lista itens={f.itens} className="mt-7" />
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal>
          <p className="mt-12 max-w-2xl text-[15px] leading-relaxed text-black/55">
            O Grupo Leiteria já tem campanhas e uma estrutura de comunicação próprias. Nossa proposta soma inteligência criativa e capacidade de produção ao
            que vocês já construíram.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 03 · Cada marca tem sua história
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Quadro cinematográfico da marca: letterbox, cantos, REC, timecode e as linhas editoriais em cena. */
function QuadroMarca({ marca, i }: { marca: Marca; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useEmVista(ref, { limiar: 0.35 });
  const [reduzido, setReduzido] = useState(false);
  useEffect(() => setReduzido(prefereMenosMovimento()), []);
  const ativo = visto && !reduzido;
  const [cena, setCena] = useState(0);
  const [quadro, setQuadro] = useState(0);
  useEffect(() => {
    if (!ativo) return;
    const a = window.setInterval(() => setCena((c) => (c + 1) % 3), 2600);
    const b = window.setInterval(() => setQuadro((q) => q + 1), 1000 / 24);
    return () => {
      window.clearInterval(a);
      window.clearInterval(b);
    };
  }, [ativo]);
  const tc = `0${i + 1}:00:${dois(Math.floor(quadro / 24) % 60)}:${dois(quadro % 24)}`;
  const aspecto = { "2.39 : 1": "aspect-[2.39/1]", "16 : 9": "aspect-video", "4 : 5": "aspect-[4/5]", "1.85 : 1": "aspect-[1.85/1]" }[marca.formato];
  const m = marca.midia;
  return (
    <div ref={ref} className={`relative w-full overflow-hidden bg-[radial-gradient(ellipse_at_35%_40%,#262626,#0a0a0a_72%)] text-white ${aspecto}`} aria-hidden="true">
      {m ? (
        m.tipo === "video" ? (
          <video src={m.src} poster={m.poster} muted loop playsInline autoPlay={ativo} preload="none" className="absolute inset-0 size-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        )
      ) : (
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }, (_, k) => (
            <span key={k} className="border-[0.5px] border-white/[0.06]" />
          ))}
        </div>
      )}
      {["left-[6%] top-[16%] border-l border-t", "right-[6%] top-[16%] border-r border-t", "bottom-[16%] left-[6%] border-b border-l", "bottom-[16%] right-[6%] border-b border-r"].map((c) => (
        <span key={c} className={`absolute size-4 border-white/55 sm:size-5 ${c}`} />
      ))}
      <span className="absolute inset-x-0 top-0 h-[11%] bg-black" />
      <span className="absolute inset-x-0 bottom-0 h-[11%] bg-black" />
      <div className="absolute inset-x-0 top-0 flex h-[11%] items-center justify-between px-3 font-mono text-[9px] uppercase tracking-[0.18em] text-white/70 sm:px-4">
        <span className="flex items-center gap-1.5">
          <motion.span
            className="size-1.5 rounded-full"
            style={{ background: marca.acento }}
            animate={ativo ? { opacity: [1, 0.2, 1] } : { opacity: 1 }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
          Rec {dois(i + 2)}
        </span>
        <span className="tabular-nums">{tc}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex h-[11%] items-center justify-between px-3 font-mono text-[9px] uppercase tracking-[0.18em] text-white/50 sm:px-4">
        <span>{marca.curto}</span>
        <span>{marca.formato}</span>
      </div>
      {!m && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-[12%] text-center">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">Linha editorial {dois(cena + 1)}</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={cena}
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
              transition={{ duration: 0.6, ease: EASE }}
              className="mt-3 font-display text-[clamp(1.3rem,3vw,2.4rem)] font-light leading-[1.05] tracking-tight"
            >
              {marca.editoriais[cena]}
            </motion.p>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

/** Cada marca: mesma gramática, composições diferentes (largo, lateral, vertical) e um acento próprio. */
const LAYOUT: Record<string, { quadro: string; texto: string; nome: string }> = {
  leiteria: { quadro: "lg:col-span-7 lg:col-start-6 lg:row-start-1", texto: "lg:col-span-5 lg:row-start-1", nome: "font-light" },
  buteco: { quadro: "lg:col-span-4 lg:row-start-1", texto: "lg:col-span-7 lg:col-start-6 lg:row-start-1", nome: "font-light uppercase tracking-[0.04em]" },
  churrascada: { quadro: "lg:col-span-12", texto: "lg:col-span-12", nome: "font-light" },
  madre: { quadro: "lg:col-span-6 lg:row-start-1", texto: "lg:col-span-5 lg:col-start-8 lg:row-start-1", nome: "font-light" },
  ferro: { quadro: "lg:col-span-4 lg:col-start-9 lg:row-start-1", texto: "lg:col-span-7 lg:row-start-1", nome: "font-normal uppercase tracking-[-0.02em]" },
  ferradura: { quadro: "lg:col-span-9 lg:col-start-4", texto: "lg:col-span-12", nome: "font-light" },
};

function BlocoMarca({ marca, i }: { marca: Marca; i: number }) {
  const claro = marca.tom === "claro";
  const l = LAYOUT[marca.slug];
  const largo = l.texto.includes("col-span-12");
  const sub = claro ? "text-black/55" : "text-white/55";
  const corpo = claro ? "text-black/75" : "text-white/75";
  const linha = claro ? "border-black/15" : "border-white/15";
  return (
    <article
      id={`marca-${marca.slug}`}
      aria-labelledby={`marca-${marca.slug}-t`}
      className={`${claro ? "bg-[#f4f3f1] text-[#0a0a0a]" : "bg-[#0a0a0a] text-white"} ${PX} scroll-mt-4 py-20 lg:py-28`}
    >
      <div className={WRAP}>
        <Reveal>
          <p className={`flex items-center gap-3 ${ROTULO} ${sub}`}>
            <span className="h-px w-8" style={{ background: marca.acento }} aria-hidden="true" />
            Marca {dois(i + 1)} / {dois(MARCAS.length)}
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-14">
          <Reveal className={l.quadro}>
            <QuadroMarca marca={marca} i={i} />
          </Reveal>

          <div className={l.texto}>
            <Reveal>
              <h3 id={`marca-${marca.slug}-t`} className={`font-display text-[clamp(2.6rem,7vw,6.2rem)] leading-[0.92] tracking-tight ${l.nome}`}>
                {marca.nome}
              </h3>
              <p className="mt-6 max-w-[24ch] font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-light leading-[1.15] tracking-tight">“{marca.posicionamento}”</p>
            </Reveal>

            <div className={`mt-10 grid grid-cols-1 gap-10 ${largo ? "md:grid-cols-12 md:gap-8" : ""}`}>
              <Reveal className={`space-y-4 text-[16px] leading-relaxed ${corpo} ${largo ? "md:col-span-5" : ""}`}>
                {marca.copy.map((c) => (
                  <p key={c}>{c}</p>
                ))}
              </Reveal>
              <Reveal delay={0.06} className={largo ? "md:col-span-6 md:col-start-7" : ""}>
                <p className={`${ROTULO} ${sub}`}>O que vamos trabalhar</p>
                <Lista itens={marca.trabalhar} tone={claro ? "light" : "dark"} className="mt-4 sm:columns-2 sm:gap-8 [&>li]:break-inside-avoid" />
              </Reveal>
            </div>
          </div>
        </div>

        {/* Linhas editoriais como créditos de abertura + objetivo e estética */}
        <div className={`mt-14 grid grid-cols-1 gap-10 border-t ${linha} pt-10 lg:mt-20 lg:grid-cols-12 lg:gap-10`}>
          <Reveal className="lg:col-span-7">
            <p className={`${ROTULO} ${sub}`}>Linhas editoriais</p>
            <ol className="mt-5 space-y-2">
              {marca.editoriais.map((e, k) => (
                <li key={e} className="flex items-baseline gap-4">
                  <span className="font-mono text-[11px] tabular-nums" style={{ color: marca.acento }}>
                    E{dois(k + 1)}
                  </span>
                  <span className="font-display text-[clamp(1.5rem,3.2vw,2.6rem)] font-light leading-[1.1] tracking-tight">“{e}”</span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-4 lg:col-start-9">
            <dl className="space-y-6">
              <div>
                <dt className={`${ROTULO} ${sub}`}>Objetivo</dt>
                <dd className="mt-2 text-[16px] leading-relaxed">{marca.objetivo}</dd>
              </div>
              <div>
                <dt className={`${ROTULO} ${sub}`}>Estética</dt>
                <dd className={`mt-2 text-[16px] leading-relaxed ${corpo}`}>{marca.estetica}</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </article>
  );
}

function Marcas() {
  return (
    <section aria-labelledby="marcas-t">
      <div className={`${ESCURO} lg:pb-24`}>
        <div className={WRAP}>
          <Reveal>
            <SectionLabel n="03">Cada marca tem sua história</SectionLabel>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal delay={0.06} className="lg:col-span-7">
              <h2 id="marcas-t" className={H2}>
                Um posicionamento para cada experiência.
              </h2>
            </Reveal>
            <Reveal delay={0.12} className="lg:col-span-5 lg:pt-3">
              <p className="text-[17px] leading-relaxed text-white/70">O que une essas marcas é a origem. O que as diferencia é a experiência que cada uma entrega.</p>
            </Reveal>
          </div>
          <ol className="mt-16 border-t border-white/15 lg:mt-20">
            {MARCAS.map((m, i) => (
              <li key={m.slug} className="border-b border-white/15">
                <a
                  href={`#marca-${m.slug}`}
                  className="group flex min-h-16 items-center gap-5 py-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-8"
                >
                  <span className="w-[2.2ch] font-mono text-[11px] text-white/45">{dois(i + 1)}</span>
                  <span className="flex-1 font-display text-[clamp(1.5rem,3.4vw,2.8rem)] font-light leading-none tracking-tight transition-transform duration-300 group-hover:translate-x-2 motion-reduce:transition-none">
                    {m.nome}
                  </span>
                  <span className="hidden max-w-[30ch] text-right text-[14px] text-white/50 md:block">{m.posicionamento}</span>
                  <span className="size-2 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-150" style={{ background: m.acento }} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[13px] leading-relaxed text-white/45">
            O Espaço Leiteria é a expressão operacional da marca Leiteria. A comunicação institucional do Grupo Leiteria atravessa todo o projeto.
          </p>
        </div>
      </div>
      {MARCAS.map((m, i) => (
        <BlocoMarca key={m.slug} marca={m} i={i} />
      ))}
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 04 · Nosso trabalho
// ────────────────────────────────────────────────────────────────────────────────────────────

const BLOCOS = [
  {
    nome: "Posicionamento e planejamento",
    itens: [
      "Diagnóstico inicial de cada negócio.",
      "Definição de objetivos de comunicação.",
      "Construção das linhas editoriais.",
      "Definição da linguagem audiovisual.",
      "Planejamento mensal de conteúdo.",
      "Alinhamento das estratégias com os gestores.",
    ],
  },
  {
    nome: "Gestão e organização dos perfis",
    itens: [
      "Análise dos perfis existentes.",
      "Revisão das biografias.",
      "Organização dos destaques.",
      "Direcionamento dos conteúdos fixados.",
      "Calendário editorial.",
      "Organização e agendamento das publicações.",
      "Administração editorial das seis contas.",
    ],
  },
  {
    nome: "Produção audiovisual",
    itens: [
      "Uma produção em vídeo por semana para cada negócio, considerando quatro publicações mensais por marca.",
      "Planejamento de captação.",
      "Desenvolvimento de pautas e roteiros.",
      "Direção criativa.",
      "Captação audiovisual.",
      "Edição profissional.",
      "Tratamento de cor.",
      "Finalização para redes sociais.",
    ],
    formatos: ["Filmes cinematográficos", "Conteúdos gastronômicos", "Conteúdos documentais", "Entrevistas", "Bastidores", "Conteúdos de posicionamento", "Campanhas comerciais"],
  },
  {
    nome: "Distribuição e análise",
    itens: [
      "Organização das publicações.",
      "Direcionamento de campanhas.",
      "Acompanhamento das principais métricas.",
      "Análise de conteúdos de melhor desempenho.",
      "Reuniões de alinhamento.",
      "Ajustes estratégicos ao longo do contrato.",
    ],
  },
];

function Trabalho() {
  return (
    <section aria-labelledby="trabalho-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="04" tone="light">
            Nosso trabalho
          </SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 id="trabalho-t" className={H2}>
              Estratégia por trás de cada publicação.
            </h2>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-5 lg:pt-3">
            <p className="text-[17px] leading-relaxed text-black/70">
              A produção audiovisual é parte do projeto. Mas o que queremos entregar é uma comunicação mais consistente, organizada e estratégica para cada
              marca.
            </p>
          </Reveal>
        </div>

        <ol className="mt-16 grid grid-cols-1 gap-x-14 border-t border-black/15 md:grid-cols-2 lg:mt-24">
          {BLOCOS.map((b, i) => (
            <li key={b.nome} className="border-b border-black/15 py-10 lg:py-12">
              <Reveal delay={(i % 2) * 0.08}>
                <div className="flex items-baseline gap-5">
                  <span className="font-display text-5xl font-light leading-none tracking-tight lg:text-6xl">{dois(i + 1)}</span>
                  <h3 className="font-display text-[clamp(1.4rem,2.4vw,2rem)] font-light leading-tight tracking-tight">{b.nome}</h3>
                </div>
                <Lista itens={b.itens} className="mt-7" />
                {b.formatos && (
                  <div className="mt-7">
                    <p className={`${ROTULO} text-black/50`}>Os conteúdos podem incluir</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {b.formatos.map((f) => (
                        <li key={f} className="border border-black/20 px-2.5 py-1.5 text-[13px] text-black/75">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-black/50">
          Gestão de tráfego pago, atendimento de mensagens, monitoramento diário, cobertura ilimitada de Stories e campanhas além do volume contratado não
          estão inclusos. A criação de anúncios pode ser desenvolvida como extensão futura.
        </p>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Números do projeto
// ────────────────────────────────────────────────────────────────────────────────────────────

const NUMEROS = [
  { n: I.contas, rotulo: "Marcas trabalhadas" },
  { n: 1, rotulo: "Vídeo por semana, por marca" },
  { n: I.contas * 4, rotulo: "Vídeos por mês" },
  { n: I.contas * 4 * I.meses, rotulo: "Vídeos em três meses" },
  { n: I.meses, rotulo: "Meses de planejamento e execução" },
];

function Numeros() {
  return (
    <section aria-label="Números do projeto" className={ESCURO}>
      <div className={WRAP}>
        <ul className="grid grid-cols-2 border-t border-white/15 lg:grid-cols-5">
          {NUMEROS.map((x, i) => (
            <li
              key={x.rotulo}
              className={`border-b border-white/15 py-7 pr-4 lg:border-b-0 lg:py-10 ${i % 2 === 1 ? "pl-4 lg:pl-0" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""} ${i === 4 ? "col-span-2 lg:col-span-1" : ""}`}
            >
              <Reveal delay={i * 0.06}>
                <p className="font-display text-[clamp(3.4rem,8vw,6rem)] font-light leading-[0.85] tracking-tight">
                  <ContaAte n={x.n} />
                </p>
                <p className="mt-3 max-w-[20ch] font-mono text-[10px] uppercase leading-snug tracking-[0.18em] text-white/60 sm:text-[11px]">{x.rotulo}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid grid-cols-1 gap-6 text-[15px] leading-relaxed text-white/60 md:grid-cols-3 md:gap-10">
          <p>Os 72 vídeos são quatro publicações por mês para cada uma das seis marcas, durante três ciclos mensais — vídeos estratégicos, com formatos e níveis de produção definidos no planejamento.</p>
          <p>Os conteúdos de posicionamento institucional são integrados ao volume contratado, conforme planejamento com o grupo.</p>
          <p>A distribuição das captações e a logística são organizadas em conjunto após a aprovação da proposta.</p>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 05 · Planejamento
// ────────────────────────────────────────────────────────────────────────────────────────────

const MESES = [
  {
    nome: "Estruturar",
    texto: "Conhecer cada operação, alinhar posicionamentos, organizar os perfis e colocar as primeiras linhas editoriais em prática.",
    entregas: ["Diagnóstico.", "Planejamento.", "Organização dos perfis.", "Definição dos editoriais.", "Primeiras produções e publicações."],
  },
  {
    nome: "Consolidar",
    texto: "Transformar as estratégias em presença digital contínua, criando reconhecimento e consistência para cada negócio.",
    entregas: ["Calendário de publicações.", "Captações recorrentes.", "Conteúdos por marca.", "Análise de desempenho.", "Ajustes criativos."],
  },
  {
    nome: "Evoluir",
    texto: "Identificar os conteúdos mais eficientes, reforçar o posicionamento das marcas e planejar os próximos passos.",
    entregas: [
      "Continuidade das publicações.",
      "Otimizações de conteúdo.",
      "Análise de resultados.",
      "Direcionamentos para o próximo ciclo.",
      "Planejamento dos próximos capítulos institucionais.",
    ],
  },
];

function Planejamento() {
  const ref = useRef<HTMLOListElement>(null);
  const v = useEmVista(ref, { uma: true, limiar: 0.2 });
  return (
    <section aria-labelledby="plano-t" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="05" tone="light">
            Planejamento
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="plano-t" className={`${H2} mt-8 max-w-[18ch]`}>
            Três meses para construir um novo padrão de comunicação.
          </h2>
        </Reveal>

        <div className="relative mt-14 lg:mt-20">
          <div className="absolute bottom-6 left-[6px] top-2 w-px bg-black/15 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[6px] lg:h-px lg:w-auto" aria-hidden="true">
            <motion.span
              className="absolute inset-0 origin-top bg-black lg:origin-left"
              initial={false}
              animate={{ scaleY: v ? 1 : 0, scaleX: v ? 1 : 0 }}
              transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1] }}
            />
          </div>
          <ol ref={ref} className="relative grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-10">
            {MESES.map((m, i) => (
              <li key={m.nome} className="relative pl-9 lg:pl-0 lg:pt-12">
                <motion.span
                  className="absolute left-0 top-0.5 size-[13px] rounded-full border border-black bg-[#f4f3f1] lg:top-0"
                  initial={false}
                  animate={{ backgroundColor: v ? "#0a0a0a" : "#f4f3f1", scale: v ? 1 : 0.7 }}
                  transition={{ duration: 0.3, delay: v ? 0.2 + i * 0.6 : 0 }}
                  aria-hidden="true"
                />
                <Reveal delay={i * 0.06}>
                  <p className={`${ROTULO} text-black/50`}>Mês {dois(i + 1)}</p>
                  <h3 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-light leading-none tracking-tight">{m.nome}</h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-black/70">{m.texto}</p>
                  <p className={`${ROTULO} mt-7 text-black/50`}>Entregas</p>
                  <Lista itens={m.entregas} className="mt-3" />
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
// 06 · Investimento
// ────────────────────────────────────────────────────────────────────────────────────────────

function Comparativo() {
  const ref = useRef<HTMLDivElement>(null);
  const v = useEmVista(ref, { uma: true, limiar: 0.5 });
  return (
    <div ref={ref} className="grid grid-cols-1 gap-10 border-t border-white/15 pt-10 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-4">
        <p className={`${ROTULO} text-white/50`}>Investimento habitual</p>
        <p className="mt-4 text-[clamp(1.6rem,3vw,2.2rem)] font-light text-white/55">
          <span className="relative inline-block tabular-nums">
            {brl(I.habitualPorConta)}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleX: v ? 1 : 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
              className="absolute inset-x-[-4%] top-1/2 h-[2px] origin-left -rotate-3 bg-[#ff3b30]"
            />
          </span>
        </p>
        <p className="mt-2 text-sm text-white/45">por conta / mês.</p>
      </div>
      <motion.div
        className="md:col-span-8"
        initial={false}
        animate={{ opacity: v ? 1 : 0, y: v ? 0 : 16 }}
        transition={{ duration: 0.7, delay: 0.6, ease: EASE }}
      >
        <p className={`${ROTULO} text-white`}>Condição Grupo Leiteria</p>
        <p className="mt-3 whitespace-nowrap font-display text-[clamp(3.6rem,13vw,9rem)] font-light leading-[0.85] tracking-tight tabular-nums">{brl(I.especialPorConta)}</p>
        <p className="mt-4 text-lg text-white/75">por conta / mês.</p>
      </motion.div>
    </div>
  );
}

function Consolidado() {
  const passos = [
    { valor: dois(I.contas), rotulo: "Marcas" },
    { valor: brlInteiro(I.especialPorConta), rotulo: "Por marca / mês" },
    { valor: brlInteiro(MENSAL), rotulo: "Por mês" },
    { valor: dois(I.meses), rotulo: "Meses" },
  ];
  return (
    <div className="mt-16 lg:mt-24">
      <p className={`${ROTULO} text-white/50`}>Investimento consolidado</p>
      <ol className="mt-6 grid grid-cols-2 gap-px bg-white/15 sm:grid-cols-4">
        {passos.map((p, i) => (
          <li key={p.rotulo} className="relative bg-[#0a0a0a] p-5 sm:p-6">
            <p className="font-display text-[clamp(1.8rem,3.6vw,3rem)] font-light leading-none tracking-tight tabular-nums">{p.valor}</p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{p.rotulo}</p>
            {i < passos.length - 1 && (
              <span className="absolute right-3 top-3 font-mono text-[11px] text-white/35" aria-hidden="true">
                {i === 1 ? "=" : "×"}
              </span>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col gap-3 border-b border-white/15 pb-10 sm:flex-row sm:items-end sm:justify-between">
        <p className="font-display text-[clamp(2.2rem,5.4vw,4.4rem)] font-light leading-[0.95] tracking-tight">
          <span className="tabular-nums">{brlInteiro(TOTAL_SERVICOS)}</span>
          <span className="block text-[0.42em] leading-tight text-white/70">de investimento total em serviços.</span>
        </p>
        <p className="text-sm text-white/45 sm:text-right">
          Referência habitual para seis contas por três meses: <span className="tabular-nums text-white/70 line-through decoration-[#ff3b30]">{brl(TOTAL_HABITUAL)}</span>
        </p>
      </div>
    </div>
  );
}

function Cartao() {
  return (
    <div>
      <p className={`${ROTULO} text-white/50`}>Pagamento no cartão</p>
      <dl className="mt-5">
        {[
          ["Investimento", brl(TOTAL_SERVICOS)],
          [`Acréscimo operacional de ${I.acrescimoCartaoBp / 100}%`, brl(ACRESCIMO_CARTAO)],
        ].map(([r, v]) => (
          <div key={r} className="flex items-baseline justify-between gap-4 border-t border-white/12 py-3">
            <dt className="text-[15px] text-white/65">{r}</dt>
            <dd className="tabular-nums text-white/90">{v}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-y border-white/40 py-3">
          <dt className="text-[15px] text-white">Total</dt>
          <dd className="text-lg font-medium tabular-nums">{brl(TOTAL_CARTAO)}</dd>
        </div>
      </dl>
      <p className="mt-8 font-display text-[clamp(2.4rem,5.6vw,4.2rem)] font-light leading-[0.95] tracking-tight">
        Até {MAX_PARCELAS}x de <span className="whitespace-nowrap tabular-nums">{brl(parcela(MAX_PARCELAS))}.</span>
      </p>
      <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-white/65">
        Parcelas fixas, sem juros adicionais sobre o valor total já ajustado com a taxa operacional de {I.acrescimoCartaoBp / 100}%.
      </p>
      {I.pix && (
        <p className="mt-8 flex items-center gap-3 border-t border-white/15 pt-6 text-[15px] text-white/85">
          <span className="bg-white px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-black">PIX</span>
          <span>
            <span className="tabular-nums">{brl(TOTAL_SERVICOS)}</span> à vista no PIX, sem taxa de parcelamento.
          </span>
        </p>
      )}
    </div>
  );
}

function Simulador() {
  const id = useId();
  const [escolha, setEscolha] = useState(OPCOES.find((o) => o.parcelas === MAX_PARCELAS)?.id ?? OPCOES[0].id);
  const o = OPCOES.find((x) => x.id === escolha) ?? OPCOES[0];
  return (
    <div className="bg-white text-[#0a0a0a]">
      <fieldset className="border-b border-black/10">
        <legend className="sr-only">Forma de pagamento</legend>
        <div className="grid grid-cols-5">
          {OPCOES.map((x) => (
            <label key={x.id} className="relative cursor-pointer border-r border-black/10 last:border-r-0">
              <input type="radio" name={`${id}-forma`} value={x.id} checked={escolha === x.id} onChange={() => setEscolha(x.id)} className="peer sr-only" />
              <span className="flex min-h-14 flex-col items-center justify-center sm:items-start sm:justify-between gap-2 px-2 py-3 text-black/70 transition-colors peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-black sm:min-h-20 sm:px-4 sm:py-4">
                <span className="hidden font-mono text-[10px] tracking-[0.2em] opacity-60 sm:block">{x.tipo === "pix" ? "À vista" : "Cartão"}</span>
                <span className="text-[13px] font-medium leading-tight sm:text-sm">{x.tipo === "pix" ? "PIX" : `${x.parcelas}x`}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="p-5 sm:p-8" aria-live="polite">
        {o.tipo === "pix" ? (
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">PIX à vista</p>
            <p className="mt-2 font-display text-[clamp(2.4rem,7vw,3.5rem)] font-light leading-none tracking-tight tabular-nums">{brl(o.total)}</p>
            <p className="mt-3 text-sm text-black/60">Pagamento à vista, sem taxa de parcelamento.</p>
          </div>
        ) : (
          <div>
            <p className="font-display text-[clamp(1.9rem,6vw,3rem)] font-light leading-none tracking-tight">
              {o.parcelas}x de <span className="whitespace-nowrap tabular-nums">{brl(o.parcela)}</span>
            </p>
            <dl className="mt-6">
              {[
                ["Investimento em serviços", brl(TOTAL_SERVICOS)],
                [`Acréscimo operacional (${I.acrescimoCartaoBp / 100}%)`, brl(ACRESCIMO_CARTAO)],
              ].map(([r, v]) => (
                <div key={r} className="flex items-baseline justify-between gap-4 border-t border-black/10 py-3">
                  <dt className="text-sm text-black/60">{r}</dt>
                  <dd className="text-right text-sm tabular-nums text-black/80">{v}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 border-t border-black/10 py-3">
                <dt className="text-sm text-black/60">Total no cartão</dt>
                <dd className="text-right text-lg font-medium tabular-nums">{brl(o.total)}</dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-black/50">Parcelas fixas, sem juros adicionais sobre o total ajustado.</p>
          </div>
        )}
        <a
          href={whatsappHref(CFG.contato.whatsapp, mensagemEscolha(o))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 flex min-h-14 w-full items-center justify-center gap-3 bg-black px-6 text-center text-base font-medium text-white transition-colors hover:bg-black/85"
        >
          <WhatsappIcon className="size-5 shrink-0" />
          Conversar sobre esta condição
        </a>
        <p className="mt-4 text-xs leading-relaxed text-black/50">{CFG.avisoPagamento}</p>
      </div>
    </div>
  );
}

function Investimento() {
  return (
    <section id="investimento" aria-labelledby="investimento-t" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="06">O valor e as possibilidades</SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 id="investimento-t" className={H2}>
              Uma condição pensada para o Grupo Leiteria.
            </h2>
          </Reveal>
          <Reveal delay={0.12} className="space-y-5 text-[17px] leading-relaxed text-white/70 lg:col-span-5 lg:pt-3">
            <p>
              Nosso investimento habitual para administração estratégica e produção de conteúdo é de {brlInteiro(I.habitualPorConta)} mensais por conta.
            </p>
            <p>Para construir esse projeto com o Grupo Leiteria, queremos propor uma condição exclusiva que permita trabalhar todas as marcas de maneira integrada.</p>
          </Reveal>
        </div>

        <div className="mt-16 lg:mt-24">
          <Comparativo />
        </div>
        <Consolidado />

        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <Cartao />
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-7">
            <p className={`${ROTULO} mb-4 text-white/50`}>Simule a condição</p>
            <Simulador />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Encerramento
// ────────────────────────────────────────────────────────────────────────────────────────────

function Encerramento() {
  return (
    <section aria-labelledby="fim-t" className={`relative overflow-hidden bg-[#0a0a0a] text-white ${PX} pb-14 pt-28 lg:pt-44`}>
      <div className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-white/[0.05] blur-3xl" aria-hidden="true" />
      <div className={`relative ${WRAP}`}>
        <Reveal>
          <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.3em] text-white/75">
            <ProcreatingMark className="size-4" />
            Procreating Co. × Grupo Leiteria
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="fim-t" className="mt-10 max-w-[14ch] font-display text-[clamp(2.8rem,8.4vw,8.4rem)] font-light leading-[0.94] tracking-tight">
            Os próximos capítulos se constroem juntos.
          </h2>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12">
          <Reveal className="space-y-5 text-[17px] leading-relaxed text-white/70 lg:col-span-6">
            <p>Vocês já construíram negócios com identidade, história e personalidade.</p>
            <p>
              Nós queremos ajudar a transformar tudo isso em uma comunicação à altura do que o Grupo Leiteria representa — e do que ainda pretende construir.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8">
            <p className="font-display text-[clamp(1.7rem,3vw,2.5rem)] font-light leading-[1.1] tracking-tight">Vamos construir essa próxima fase?</p>
            <a
              href={whatsappHref(CFG.contato.whatsapp, CFG.contato.mensagem)}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 flex min-h-16 w-full items-center justify-between gap-4 bg-white px-6 text-base font-medium text-black transition-colors hover:bg-white/85"
            >
              <span className="flex items-center gap-3">
                <WhatsappIcon className="size-5 shrink-0" />
                Conversar sobre a proposta
              </span>
              <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        <div className="mt-28 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between lg:mt-40">
          <p className="flex items-center gap-2.5">
            <ProcreatingMark className="size-4" />
            <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
          </p>
          <p className="font-display text-xl font-light tracking-tight text-white/70">Grandes negócios merecem grandeza.</p>
        </div>
      </div>
    </section>
  );
}

export function PropostaLeiteria() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <MotionConfig reducedMotion="user">
      <main className="lt relative overflow-x-clip bg-[#0a0a0a] font-sans text-white">
        <motion.div aria-hidden="true" style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/70 mix-blend-difference" />
        <Retrospectiva />
        <Agradecimento />
        <ProximoCapitulo />
        <Construir />
        <Marcas />
        <Trabalho />
        <Numeros />
        <Planejamento />
        <Investimento />
        <Encerramento />
      </main>
    </MotionConfig>
  );
}
