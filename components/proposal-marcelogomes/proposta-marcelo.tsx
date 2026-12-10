"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { MotionConfig, animate, motion, useScroll, useSpring } from "framer-motion";
import { ArrowDown, ArrowRight, Play } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { VID, type Video } from "@/components/proposal-restaurantes/data";
import { Reveal, SectionLabel, VideoModal, prefereMenosMovimento, useEmVista } from "@/components/proposal-restaurantes/primitives";
import { PROPOSTA_MARCELO as CFG } from "./config";
import { brl } from "./pagamento";
import { SimuladorPagamento } from "./simulador";

/**
 * Proposta comercial — Projeto de Posicionamento (Marcelo · educação em saúde).
 * Mesma linguagem visual da proposta de restaurantes (tipografia, rótulos, blocos preto/branco
 * alternados, animações discretas), reaproveitando seus componentes base.
 *
 * 01 Hero → 02 Diagnóstico → 03 O que queremos construir → 04 Produção audiovisual →
 * 05 Escopo e metodologia → 06 Visão 2027 → 07 Investimento → Encerramento.
 * Dados do cliente, valores e taxas: `config.ts`. Cálculo: `pagamento.ts`.
 */

const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1400px]";
const CLARO = `bg-[#f4f3f1] text-[#0a0a0a] ${PX} py-24 lg:py-36`;
const ESCURO = `bg-[#0a0a0a] text-white ${PX} py-24 lg:py-36`;
const H2 = "font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1.02] tracking-tight";
const empresa = CFG.cliente.empresa ?? CFG.cliente.referencia;

function rolarPara(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: prefereMenosMovimento() ? "auto" : "smooth", block: "start" });
}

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
    const c = animate(0, n, { duration: 1.3, ease: [0.22, 1, 0.36, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [visto, n]);
  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">{v}</span>
      <span className="sr-only">{n}</span>
    </span>
  );
}

function Lista({ itens, tone = "light", className = "" }: { itens: readonly string[]; tone?: "light" | "dark"; className?: string }) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {itens.map((x) => (
        <li key={x} className={`flex gap-3 text-[15px] leading-snug ${tone === "dark" ? "text-white/80" : "text-black/75"}`}>
          <span className={`mt-[0.6em] h-px w-3 shrink-0 ${tone === "dark" ? "bg-white/40" : "bg-black/35"}`} aria-hidden="true" />
          {x}
        </li>
      ))}
    </ul>
  );
}

/** Marca fixa no topo: visível no início, some ao rolar (sem afetar o layout). */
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
// 01 · Hero
// ────────────────────────────────────────────────────────────────────────────────────────────

/** Traço de pulso — a única referência gráfica ao segmento de saúde no hero. */
function Pulso() {
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="h-16 w-full sm:h-24" aria-hidden="true">
      <motion.path
        d="M0 60 H470 L500 60 L520 22 L545 104 L568 8 L590 82 L606 60 H1200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.2, delay: 0.6, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}

function Hero() {
  return (
    <section className={`relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0a0a0a] text-white ${PX} pb-10 pt-28 sm:pb-12 lg:pt-36`}>
      <div className={WRAP}>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-mono text-[0.72rem] uppercase leading-relaxed tracking-[0.28em] text-white/70 sm:text-[0.8rem]"
        >
          Proposta comercial
          <br />
          Projeto de posicionamento
        </motion.p>
      </div>

      <div className={WRAP}>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 max-w-[13ch] font-display text-[clamp(2.9rem,9vw,8.75rem)] font-light leading-[0.95] tracking-tight"
        >
          O próximo passo de uma empresa que já é referência.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="mt-8 max-w-[42ch] text-lg leading-relaxed text-white/70 sm:text-xl"
        >
          Um projeto de posicionamento, autoridade e estruturação digital para preparar {empresa} para um novo momento de crescimento.
        </motion.p>
        <div className="mt-10 text-white/25 sm:mt-14">
          <Pulso />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.7 }}
        className={`${WRAP} mt-8 flex flex-col gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-end sm:justify-between`}
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/80">Projeto estratégico de {CFG.duracaoDias} dias</p>
          <button
            type="button"
            onClick={() => rolarPara("diagnostico")}
            className="group mt-4 inline-flex min-h-11 items-center gap-3 text-white/60 transition-colors hover:text-white"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.24em]">Conhecer o projeto</span>
            <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none" />
          </button>
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-white/85">Procreating Co.</p>
          <p className="mt-1.5 font-display text-base font-light tracking-tight text-white/60">Grandes negócios merecem grandeza.</p>
        </div>
      </motion.div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 02 · Diagnóstico de posicionamento
// ────────────────────────────────────────────────────────────────────────────────────────────

const INDICADORES: { valor: ReactNode; rotulo: string; texto: string }[] = [
  { valor: "2008", rotulo: "Desde 2008", texto: "Experiência e trajetória no mercado." },
  { valor: <>+<ContaAte n={20} /></>, rotulo: "Cursos", texto: "Diversidade de possibilidades de capacitação." },
  { valor: <>≈<ContaAte n={15} /></>, rotulo: "Instrutores (aprox.)", texto: "Conhecimento técnico e experiência profissional." },
  { valor: <ContaAte n={16} />, rotulo: "Simuladores de RCP", texto: "Estrutura dedicada ao ensino prático." },
  { valor: <>+<ContaAte n={7} /> mil</>, rotulo: "Seguidores", texto: "Uma audiência que já conhece a empresa." },
];

const COMPARACAO: [string, string][] = [
  ["Comunicação concentrada na divulgação de cursos.", "Comunicação profissional e estratégica."],
  ["Autoridade técnica pouco explorada digitalmente.", "Marcelo como referência e autoridade."],
  ["Presença digital com potencial de profissionalização.", "Diferenciais técnicos apresentados visualmente."],
  ["Aquisição de clientes predominantemente reativa.", "Estrutura preparada para novas oportunidades comerciais."],
];

function Diagnostico() {
  return (
    <section id="diagnostico" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02" tone="light">
            Diagnóstico de posicionamento
          </SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 className={`${H2} max-w-[16ch]`}>A estrutura já existe. Agora, precisamos mostrar isso.</h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-xl text-base leading-relaxed text-black/65 sm:text-lg">
              Sua empresa construiu experiência, conhecimento, metodologia e uma estrutura de ensino ao longo dos anos. O próximo passo é
              transformar esses diferenciais em uma comunicação que represente a qualidade do trabalho desenvolvido.
            </p>
          </Reveal>
        </div>

        {/* Indicadores */}
        <ul className="mt-16 grid grid-cols-2 border-t border-black/15 sm:grid-cols-3 lg:mt-24 lg:grid-cols-5">
          {INDICADORES.map((x, i) => (
            <li key={x.rotulo} className={`border-b border-black/15 py-8 pr-4 lg:border-b-0 lg:py-10 ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}>
              <Reveal delay={i * 0.06}>
                <p className="font-display text-[clamp(3rem,6vw,5rem)] font-light leading-[0.85] tracking-tight">{x.valor}</p>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-black/80">{x.rotulo}</p>
                <p className="mt-2 max-w-[22ch] text-sm leading-snug text-black/55">{x.texto}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-black/45">Dados informados pela empresa durante a reunião comercial.</p>

        {/* Comparação */}
        <div className="mt-24 lg:mt-32">
          <div className="hidden grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] gap-6 pb-5 font-mono text-[11px] uppercase tracking-[0.22em] md:grid">
            <span className="text-black/50">Cenário atual</span>
            <span />
            <span className="text-black">Posicionamento que queremos construir</span>
          </div>
          <ol>
            {COMPARACAO.map(([hoje, amanha], i) => (
              <li key={hoje} className="group border-t border-black/15 py-6 md:py-7">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] md:items-center md:gap-6">
                  <Reveal delay={i * 0.05}>
                    <p className="md:hidden font-mono text-[10px] uppercase tracking-[0.2em] text-black/45">Cenário atual</p>
                    <p className="mt-1 text-base leading-snug text-black/50 md:mt-0 md:text-lg">{hoje}</p>
                  </Reveal>
                  <ArrowRight
                    className="hidden size-5 text-black/30 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-black motion-reduce:transition-none md:block"
                    aria-hidden="true"
                  />
                  <Reveal delay={i * 0.05 + 0.15}>
                    <p className="md:hidden font-mono text-[10px] uppercase tracking-[0.2em] text-black/70">Posicionamento que queremos construir</p>
                    <p className="mt-1 font-display text-xl font-light leading-snug tracking-tight md:mt-0 md:text-[1.7rem]">{amanha}</p>
                  </Reveal>
                </div>
              </li>
            ))}
          </ol>
          <div className="border-t border-black/15" />
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 03 · O que queremos construir
// ────────────────────────────────────────────────────────────────────────────────────────────

const FRENTES = [
  {
    nome: "Vitrine profissional",
    titulo: "Uma presença digital à altura da empresa.",
    texto: "Organizar os canais digitais para que o primeiro contato com a empresa transmita profissionalismo, clareza e confiança.",
    pontos: [
      "Organização visual dos perfis.",
      "Foto de perfil.",
      "Biografias estratégicas.",
      "Destaques.",
      "Publicações fixadas.",
      "Canais de contato.",
      "Organização da estrutura do Meta Business.",
    ],
  },
  {
    nome: "Autoridade digital",
    titulo: "Transformar conhecimento em reconhecimento.",
    texto:
      "Fortalecer a imagem de Marcelo e da empresa, utilizando conhecimento técnico, trajetória profissional e experiência como elementos centrais da comunicação.",
    pontos: [
      "Posicionamento de Marcelo.",
      "Valorização da trajetória profissional.",
      "Conteúdos de autoridade.",
      "Metodologia de ensino.",
      "Experiência dos instrutores.",
      "Fortalecimento da credibilidade institucional.",
    ],
  },
  {
    nome: "Percepção de valor",
    titulo: "Mostrar aquilo que torna a experiência diferente.",
    texto: "Transformar a estrutura, os equipamentos, a metodologia e a qualidade dos treinamentos em elementos visíveis de diferenciação.",
    pontos: [
      "Simuladores.",
      "Equipamentos.",
      "Treinamentos práticos.",
      "Bastidores.",
      "Estrutura de ensino.",
      "Experiência dos alunos.",
      "Qualidade da produção audiovisual.",
    ],
  },
  {
    nome: "Preparação comercial",
    titulo: "Construir a base para novas oportunidades.",
    texto: "Preparar a comunicação da empresa para atender diferentes públicos e sustentar futuras estratégias de expansão comercial.",
    pontos: [
      "Clareza das ofertas.",
      "Comunicação institucional.",
      "Preparação para abordagens comerciais.",
      "Direcionamento de conteúdos para diferentes públicos.",
      "Base estratégica para expansão em 2027.",
    ],
  },
] as const;

function Construir() {
  return (
    <section id="construir" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="03">O que queremos construir</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-8 max-w-[17ch]`}>O que queremos construir para {empresa}.</h2>
        </Reveal>

        <ol className="mt-16 lg:mt-24">
          {FRENTES.map((f, i) => (
            <li key={f.nome} className="border-t border-white/15 py-12 lg:py-16">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
                <Reveal className="lg:col-span-2">
                  <p className="font-display text-[clamp(4rem,9vw,7.5rem)] font-light leading-[0.8] tracking-tight text-white/90">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                </Reveal>
                <Reveal delay={0.06} className="lg:col-span-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/55">
                    Frente {String(i + 1).padStart(2, "0")} — {f.nome}
                  </p>
                  <h3 className="mt-4 max-w-[20ch] font-display text-[clamp(1.9rem,3.6vw,3rem)] font-light leading-[1.05] tracking-tight">{f.titulo}</h3>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">{f.texto}</p>
                </Reveal>
                <Reveal delay={0.12} className="lg:col-span-4 lg:pt-8">
                  <Lista itens={f.pontos} tone="dark" />
                </Reveal>
              </div>
            </li>
          ))}
        </ol>
        <div className="border-t border-white/15" />
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 04 · Produção audiovisual
// ────────────────────────────────────────────────────────────────────────────────────────────

const AUTORIDADE = [
  {
    titulo: "Uma história dedicada a ensinar.",
    texto:
      "Apresentar a trajetória de Marcelo, a origem da empresa e a experiência construída ao longo dos anos no mercado de capacitação profissional em saúde.",
    intencao: ["História", "Trajetória", "Autoridade", "Credibilidade", "Humanização da marca"],
  },
  {
    titulo: "A prática que prepara para a realidade.",
    texto: "Apresentar a metodologia de ensino, os simuladores, os equipamentos e a estrutura dedicada à preparação prática dos profissionais.",
    intencao: ["Diferenciação", "Infraestrutura", "Metodologia", "Qualidade do ensino", "Percepção de valor"],
  },
  {
    titulo: "Conhecimento que transforma profissionais.",
    texto: "Apresentar os treinamentos, a equipe de instrutores e a experiência proporcionada aos profissionais que buscam qualificação.",
    intencao: ["Apresentação da empresa", "Experiência dos alunos", "Qualificação profissional", "Confiança", "Posicionamento institucional"],
  },
] as const;

const AQUISICAO = [
  {
    etapa: "Atração",
    titulo: "Você está preparado para uma emergência real?",
    texto:
      "Um conteúdo de autoridade técnica capaz de despertar interesse e atrair estudantes e profissionais da saúde para conhecerem o trabalho da empresa.",
    objetivo: "Atrair uma audiência qualificada.",
  },
  {
    etapa: "Consideração",
    titulo: "O próximo passo da sua carreira.",
    texto:
      "Um conteúdo direcionado aos profissionais que desejam ampliar seus conhecimentos, desenvolver novas habilidades e investir em sua qualificação.",
    objetivo: "Aumentar o interesse pelos treinamentos e pela proposta de ensino.",
  },
  {
    etapa: "Aquisição institucional",
    titulo: "Sua equipe está preparada?",
    texto: "Apresentar as possibilidades de treinamentos fechados para empresas, hospitais e instituições que desejam capacitar suas equipes.",
    objetivo: "Incentivar novas conversas comerciais com organizações.",
  },
] as const;

const REFERENCIAS: Video[] = [VID.cozinha, VID.casa];

function Producao({ abrirVideo }: { abrirVideo: (v: Video) => void }) {
  return (
    <section id="producao" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="04" tone="light">
            Produção audiovisual
          </SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 className={`${H2} max-w-[14ch]`}>Seis conteúdos. Uma estratégia.</h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-xl text-base leading-relaxed text-black/65 sm:text-lg">
              Uma produção audiovisual pensada para fortalecer a autoridade, comunicar diferenciais e preparar a empresa para novas oportunidades.
            </p>
          </Reveal>
        </div>

        {/* 03 + 03 = 06 */}
        <Reveal className="mt-16 lg:mt-24">
          <div className="flex items-end justify-between gap-2 border-y border-black/15 py-8 sm:justify-start sm:gap-x-10 lg:py-10">
            {[
              { n: 3, r: "Vídeos de autoridade" },
              { op: "+" },
              { n: 3, r: "Vídeos de aquisição" },
              { op: "=" },
              { n: 6, r: "Vídeos no total" },
            ].map((x, i) =>
              "op" in x ? (
                <span key={i} className="pb-9 font-display text-[clamp(1.4rem,4vw,3.5rem)] font-light leading-none text-black/35 sm:pb-8" aria-hidden="true">
                  {x.op}
                </span>
              ) : (
                <div key={i}>
                  <p className="font-display text-[clamp(2.6rem,9vw,6.5rem)] font-light leading-[0.85] tracking-tight">
                    0<ContaAte n={x.n ?? 0} />
                  </p>
                  <p className="mt-3 min-h-[2.6em] max-w-[11ch] font-mono text-[9px] uppercase leading-snug tracking-[0.16em] text-black/70 sm:min-h-0 sm:max-w-none sm:text-[11px] sm:tracking-[0.2em]">
                    {x.r}
                  </p>
                </div>
              ),
            )}
          </div>
        </Reveal>

        {/* Autoridade */}
        <div className="mt-20 lg:mt-28">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-black/55">Primeiro bloco</p>
            <h3 className="mt-3 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-light tracking-tight">Autoridade digital</h3>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-black/60">
              Os principais conteúdos de apresentação e posicionamento da empresa, pensados para ficar fixados no Instagram institucional.
            </p>
          </Reveal>
          <ol className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
            {AUTORIDADE.map((v, i) => (
              <li key={v.titulo}>
                <Reveal delay={i * 0.08}>
                  {/* Conceito de publicação fixada (ilustração tipográfica, não é captura real) */}
                  <div className="relative flex aspect-[16/10] flex-col justify-between bg-[#0a0a0a] p-5 text-white sm:p-6 md:aspect-[4/5]">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                      <span>Vídeo {String(i + 1).padStart(2, "0")}</span>
                      <span className="flex items-center gap-1.5">
                        <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                          <path d="M10.5 1.5l4 4-2.2.6-2.6 2.6.3 3.1-1.2 1.2-2.8-2.8L2 14l-.1-.1L6 9.9 3.2 7.1l1.2-1.2 3.1.3 2.6-2.6z" fill="currentColor" />
                        </svg>
                        Fixado
                      </span>
                    </div>
                    <p className="font-display text-[clamp(1.6rem,2.6vw,2.15rem)] font-light leading-[1.05] tracking-tight">“{v.titulo}”</p>
                  </div>
                  <p className="mt-5 text-[15px] leading-relaxed text-black/70">{v.texto}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Intenção estratégica">
                    {v.intencao.map((x) => (
                      <li key={x} className="border border-black/15 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-black/65 sm:text-[10px]">
                        {x}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Aquisição */}
        <div className="mt-24 lg:mt-32">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-black/55">Segundo bloco</p>
            <h3 className="mt-3 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-light tracking-tight">Aquisição e atração de clientes</h3>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-black/60">
              Conteúdos com direcionamento estratégico para atração, consideração e geração de oportunidades comerciais.
            </p>
          </Reveal>
          <ol className="mt-10">
            {AQUISICAO.map((v, i) => (
              <li key={v.titulo} className="border-t border-black/15 py-8 lg:py-10">
                <Reveal delay={i * 0.06}>
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-3">
                      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/50">Vídeo {String(i + 4).padStart(2, "0")}</p>
                      <p className="mt-2 font-mono text-xs uppercase tracking-[0.22em] text-black">{v.etapa}</p>
                      {/* Afunilamento: atração → consideração → aquisição */}
                      <div className="mt-4 h-1.5 bg-black/10" aria-hidden="true">
                        <motion.div
                          className="h-full origin-left bg-black"
                          style={{ width: `${100 - i * 30}%` }}
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    </div>
                    <div className="lg:col-span-5">
                      <p className="font-display text-[clamp(1.6rem,3vw,2.4rem)] font-light leading-[1.08] tracking-tight">“{v.titulo}”</p>
                    </div>
                    <div className="lg:col-span-4">
                      <p className="text-[15px] leading-relaxed text-black/70">{v.texto}</p>
                      <p className="mt-3 text-sm text-black/55">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/80">Objetivo · </span>
                        {v.objetivo}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
          <div className="border-t border-black/15" />
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-black/55">
            Os seis conceitos são direcionamentos estratégicos iniciais. Os roteiros definitivos serão construídos após a reunião de aprofundamento
            estratégico.
          </p>
        </div>

        {/* Referência de qualidade — portfólio Procreating */}
        <div className="mt-24 lg:mt-32">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-black/55">Referência de qualidade · Portfólio Procreating</p>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-black/60">
              O padrão de imagem que levamos para a captação: luz, gesto e ritmo. Produções da Procreating para outro cliente — não são registros
              da sua empresa.
            </p>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            {REFERENCIAS.map((v, i) => (
              <Reveal key={v.src} delay={i * 0.06}>
                <button
                  type="button"
                  onClick={() => abrirVideo(v)}
                  aria-label={`Assistir: ${v.titulo} (portfólio Procreating)`}
                  className="group relative block aspect-video w-full overflow-hidden bg-black text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                >
                  <Image
                    src={v.poster}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden="true" />
                  <span className="absolute right-4 top-4 flex size-12 items-center justify-center rounded-full border border-white/60 bg-black/25 text-white transition-colors group-hover:bg-black/50">
                    <Play className="size-5 translate-x-[2px]" />
                  </span>
                  <span className="absolute inset-x-4 bottom-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/85">{v.titulo}</span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 05 · Escopo e metodologia
// ────────────────────────────────────────────────────────────────────────────────────────────

const ENTREGAS = [
  {
    nome: "Planejamento estratégico",
    itens: [
      "Reunião de aprofundamento.",
      "Construção do mapa mental estratégico.",
      "Definição dos direcionamentos de comunicação.",
      "Desenvolvimento das linhas editoriais.",
      "Planejamento dos conteúdos.",
      "Estruturação dos seis roteiros.",
    ],
  },
  {
    nome: "Estruturação digital",
    itens: [
      "Organização do perfil institucional.",
      "Direcionamento do perfil pessoal de Marcelo.",
      "Organização de foto de perfil.",
      "Estruturação das biografias.",
      "Organização dos destaques.",
      "Direcionamento das publicações fixadas.",
      "Organização do Meta Business e canais de contato.",
    ],
  },
  {
    nome: "Produção audiovisual",
    itens: [
      "01 diária de captação.",
      "04 horas de captação presencial.",
      "Videomaker.",
      "Fotógrafo.",
      "Direção audiovisual.",
      "Captação de imagens.",
      "Produção dos conteúdos estratégicos.",
    ],
  },
  {
    nome: "Pós-produção",
    itens: [
      "Edição de 06 vídeos.",
      "Tratamento de imagem.",
      "Finalização audiovisual.",
      "03 vídeos estratégicos de autoridade.",
      "03 vídeos estratégicos de aquisição.",
    ],
  },
  {
    nome: "Distribuição e direcionamento",
    itens: [
      "Planejamento editorial.",
      "Direcionamento das publicações.",
      "Organização estratégica dos conteúdos produzidos.",
      "Preparação dos canais digitais para futuras ações comerciais.",
    ],
  },
] as const;

const SEMANAS = [
  { nome: "Inteligência e estratégia", itens: ["Reunião de aprofundamento.", "Mapa mental.", "Definição dos direcionamentos.", "Planejamento inicial."] },
  { nome: "Estruturação", itens: ["Organização dos perfis.", "Estruturação da comunicação.", "Desenvolvimento dos roteiros.", "Preparação da captação."] },
  { nome: "Produção", itens: ["Captação audiovisual.", "Produção fotográfica.", "Início da pós-produção."] },
  {
    nome: "Finalização",
    itens: ["Finalização dos conteúdos.", "Direcionamento das publicações.", "Consolidação da estrutura digital.", "Encerramento da primeira etapa."],
  },
] as const;

function Escopo() {
  return (
    <section id="escopo" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="05">Escopo e metodologia</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-8`}>O que vamos entregar.</h2>
        </Reveal>

        <ol className="mt-16 lg:mt-24">
          {ENTREGAS.map((g, i) => (
            <li key={g.nome} className="border-t border-white/15 py-10 lg:py-12">
              <Reveal>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
                  <div className="flex items-baseline gap-5 lg:col-span-5">
                    <span className="font-mono text-xs text-white/45">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="font-display text-[clamp(1.7rem,3vw,2.5rem)] font-light leading-tight tracking-tight">{g.nome}</h3>
                  </div>
                  <Lista itens={g.itens} tone="dark" className="sm:columns-2 sm:gap-x-10 sm:space-y-0 sm:[&>li]:mb-2.5 sm:[&>li]:break-inside-avoid lg:col-span-7" />
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="border-t border-white/15" />

        <Cronograma />
      </div>
    </section>
  );
}

function Cronograma() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useEmVista(ref, { uma: true, limiar: 0.25 });
  return (
    <div ref={ref} className="mt-24 lg:mt-36">
      <Reveal>
        <h3 className="max-w-[18ch] font-display text-[clamp(2rem,4.6vw,3.75rem)] font-light leading-[1.02] tracking-tight">
          {CFG.duracaoDias} dias para estruturar o próximo passo.
        </h3>
      </Reveal>

      {/* Linha do tempo: preenche ao entrar na tela */}
      <div className="relative mt-12 hidden h-px bg-white/15 lg:block" aria-hidden="true">
        <motion.span
          className="absolute inset-y-0 left-0 w-full origin-left bg-white"
          initial={false}
          animate={{ scaleX: visto ? 1 : 0 }}
          transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }}
        />
      </div>
      <ol className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:mt-0 lg:grid-cols-4 lg:gap-8">
        {SEMANAS.map((s, i) => (
          <li key={s.nome} className="relative border-l border-white/15 pl-5 lg:border-l-0 lg:pl-0 lg:pt-10">
            <motion.span
              className="absolute -left-[5px] top-1 size-[9px] rounded-full bg-white lg:-top-[4px] lg:left-0"
              initial={false}
              animate={{ opacity: visto ? 1 : 0.2, scale: visto ? 1 : 0.6 }}
              transition={{ delay: visto ? 0.3 + i * 0.5 : 0, duration: 0.4 }}
              aria-hidden="true"
            />
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">Semana {String(i + 1).padStart(2, "0")}</p>
            <p className="mt-2 font-display text-2xl font-light tracking-tight">{s.nome}</p>
            <Lista itens={s.itens} tone="dark" className="mt-5" />
          </li>
        ))}
      </ol>
      <p className="mt-12 max-w-3xl text-sm leading-relaxed text-white/50">
        Previsão de execução, sujeita ao alinhamento das datas, à disponibilidade do cliente e à aprovação dos materiais.
      </p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 06 · Visão de expansão para 2027
// ────────────────────────────────────────────────────────────────────────────────────────────

const B2C = [
  "Estruturação de combos estratégicos.",
  "Organização de ofertas por perfil profissional.",
  "Campanhas específicas por cidade.",
  "Planejamento do calendário de cursos.",
  "Divulgação antecipada das turmas.",
  "Fortalecimento das formações profissionais.",
  "Estratégias de aquisição de alunos.",
  "Possibilidade de produtos educacionais digitais.",
  "Desenvolvimento de plataformas ou conteúdos EAD.",
];
const SEGMENTOS = ["Hospitais", "Prefeituras", "Secretarias de saúde", "Escolas", "Creches", "Academias", "Hotéis", "Indústrias", "Empresas com necessidades de capacitação"];
const B2B = [
  "Prospecção ativa.",
  "Levantamento de potenciais clientes.",
  "Construção de ofertas institucionais.",
  "Materiais comerciais personalizados.",
  "Vídeos direcionados a diferentes segmentos.",
  "Abordagens comerciais.",
  "Automação de atendimento.",
  "Organização de processos comerciais.",
  "Integração com ferramentas de CRM.",
];

/** +20 cursos → cerca de 5 ofertas estratégicas (os pontos se agrupam ao entrar na tela). */
function Ofertas() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useEmVista(ref, { uma: true, limiar: 0.5 });
  const pontos = Array.from({ length: 20 }, (_, i) => i);
  return (
    <div ref={ref} className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
      <div className="relative mx-auto aspect-[5/4] w-full max-w-[420px] lg:col-span-5" aria-hidden="true">
        {pontos.map((i) => {
          const col = i % 5;
          const lin = Math.floor(i / 5);
          const solto = { left: `${8 + col * 21}%`, top: `${10 + lin * 24}%` };
          const grupo = { left: `${8 + col * 21}%`, top: `${44 + (lin - 1.5) * 4}%` };
          const p = visto ? grupo : solto;
          return (
            <motion.span
              key={i}
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black"
              initial={false}
              animate={{ left: p.left, top: p.top, opacity: visto ? 0.9 : 0.35 }}
              transition={{ duration: 1.1, delay: visto ? 0.3 + col * 0.08 : 0, ease: [0.65, 0, 0.35, 1] }}
            />
          );
        })}
        {Array.from({ length: 5 }, (_, c) => (
          <motion.span
            key={c}
            className="absolute size-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/40 sm:size-16"
            style={{ left: `${8 + c * 21}%`, top: "44%" }}
            initial={false}
            animate={{ opacity: visto ? 1 : 0, scale: visto ? 1 : 0.6 }}
            transition={{ duration: 0.6, delay: visto ? 1.3 + c * 0.08 : 0 }}
          />
        ))}
      </div>
      <div className="lg:col-span-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-black/55">+20 cursos → cerca de 5 ofertas estratégicas</p>
        <p className="mt-4 max-w-[26ch] font-display text-[clamp(1.7rem,3.4vw,2.75rem)] font-light leading-[1.08] tracking-tight">
          Concentrar a comunicação em cerca de cinco ofertas estratégicas, sem eliminar o portfólio existente.
        </p>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-black/60">A composição definitiva dos combos será discutida futuramente com Marcelo.</p>
      </div>
    </div>
  );
}

function Visao() {
  return (
    <section id="visao" className={CLARO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="06" tone="light">
            Visão de expansão para 2027
          </SectionLabel>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal delay={0.06} className="lg:col-span-7">
            <h2 className={`${H2} max-w-[16ch]`}>O que podemos construir a partir daqui.</h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="max-w-xl text-base leading-relaxed text-black/65 sm:text-lg">
              A organização da presença digital é o primeiro passo para explorar novas oportunidades. Com uma comunicação profissional, podemos
              desenvolver estratégias específicas para diferentes públicos, produtos e mercados.
            </p>
          </Reveal>
        </div>

        {/* Projeto atual × possibilidades futuras */}
        <Reveal className="mt-16 lg:mt-24">
          <div className="grid grid-cols-1 sm:grid-cols-2">
            <div className="bg-[#0a0a0a] p-6 text-white sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">Projeto atual · incluso</p>
              <p className="mt-4 font-display text-2xl font-light leading-snug tracking-tight sm:text-[1.7rem]">
                Posicionamento, estruturação digital e produção audiovisual.
              </p>
            </div>
            <div className="border border-dashed border-black/30 p-6 sm:border-l-0 sm:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">Possibilidades futuras · não inclusas</p>
              <p className="mt-4 font-display text-2xl font-light leading-snug tracking-tight text-black/80 sm:text-[1.7rem]">
                Expansão comercial, prospecção, automações, campanhas, desenvolvimento de produtos e novas estratégias de vendas.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Frentes futuras */}
        <div className="mt-20 grid grid-cols-1 gap-16 lg:mt-28 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">Frente 01 · B2C</p>
            <h3 className="mt-3 font-display text-[clamp(1.8rem,3.2vw,2.6rem)] font-light tracking-tight">Consumidor final</h3>
            <Lista itens={B2C} className="mt-8" />
          </Reveal>
          <Reveal delay={0.08}>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">Frente 02 · B2B e B2G</p>
            <h3 className="mt-3 font-display text-[clamp(1.8rem,3.2vw,2.6rem)] font-light tracking-tight">Expansão institucional</h3>
            <p className="mt-8 font-display text-xl font-light leading-relaxed tracking-tight text-black/80">
              {SEGMENTOS.map((s, i) => (
                <span key={s}>
                  {s}
                  {i < SEGMENTOS.length - 1 && <span className="px-2 text-black/30">·</span>}{" "}
                </span>
              ))}
            </p>
            <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.22em] text-black/55">Estratégias que poderão ser desenvolvidas</p>
            <Lista itens={B2B} className="mt-5" />
          </Reveal>
        </div>

        <div className="mt-24 border-t border-black/15 pt-16 lg:mt-32 lg:pt-20">
          <Ofertas />
        </div>

        <p className="mt-20 max-w-3xl border-l-2 border-black pl-5 text-base italic leading-relaxed text-black/70">
          As possibilidades apresentadas representam caminhos estratégicos para etapas futuras e poderão ser desenvolvidas em projetos específicos.
          Não estão inclusas no investimento inicial.
        </p>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 07 · Investimento
// ────────────────────────────────────────────────────────────────────────────────────────────

const RESUMO = [
  "Planejamento estratégico.",
  "Estruturação digital.",
  "Estruturação de 06 roteiros.",
  "01 diária de captação de 04 horas.",
  "Videomaker.",
  "Fotógrafo.",
  "Produção e edição de 06 vídeos.",
  "Planejamento editorial.",
  "Direcionamento das publicações.",
  `Projeto com duração de ${CFG.duracaoDias} dias.`,
];

function Investimento() {
  const inv = CFG.investimento;
  const detalhado = inv.detalhamento.every((d) => typeof d.valor === "number");
  const maxParcelas = Math.max(...Object.keys(CFG.taxasCartao).map(Number));
  return (
    <section id="investimento" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="07">Investimento</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-8 max-w-[14ch]`}>Investimento no próximo passo.</h2>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">Projeto de posicionamento digital</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">{CFG.duracaoDias} dias</p>

              <p className="mt-10 text-sm text-white/45">
                Valor comercial de referência <span className="tabular-nums line-through decoration-white/40">{brl(inv.referencia)}</span>
              </p>
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-white">Condição comercial especial</p>
              <p className="mt-3 font-display text-[clamp(3.4rem,9vw,6rem)] font-light leading-[0.9] tracking-tight tabular-nums">{brl(inv.valor)}</p>
              <p className="mt-4 text-base text-white/70">Pagamento via PIX ou cartão de crédito em até {maxParcelas} vezes.</p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-12 border-t border-white/15 pt-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">Resumo do investimento</p>
                {detalhado ? (
                  <dl className="mt-6">
                    {inv.detalhamento.map((d) => (
                      <div key={d.categoria} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                        <dt className="text-[15px] text-white/80">{d.categoria}</dt>
                        <dd className="tabular-nums text-white">{brl(d.valor ?? 0)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <Lista itens={RESUMO} tone="dark" className="mt-6" />
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <SimuladorPagamento />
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
    <section className={`bg-[#f4f3f1] text-[#0a0a0a] ${PX} pb-16 pt-28 lg:pb-20 lg:pt-40`}>
      <div className={WRAP}>
        <Reveal>
          <h2 className="max-w-[12ch] font-display text-[clamp(2.8rem,8vw,7.5rem)] font-light leading-[0.95] tracking-tight">
            Grandes negócios merecem grandeza.
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="mt-16 flex flex-col gap-6 border-t border-black/15 pt-8 sm:flex-row sm:items-end sm:justify-between lg:mt-24">
            <div className="flex items-center gap-2.5">
              <ProcreatingMark className="size-6" />
              <span className="text-sm font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
            </div>
            <p className="max-w-md text-base leading-relaxed text-black/60 sm:text-right">
              Estratégia, visão e imagem para quem faz coisas grandes e precisa mostrar isso ao mundo.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function PropostaMarcelo() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const [video, setVideo] = useState<Video | null>(null);
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative overflow-x-clip bg-[#0a0a0a] font-sans text-white">
        <motion.div aria-hidden="true" style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/70 mix-blend-difference" />
        <Topo />
        <Hero />
        <Diagnostico />
        <Construir />
        <Producao abrirVideo={setVideo} />
        <Escopo />
        <Visao />
        <Investimento />
        <Encerramento />
        <VideoModal video={video} onClose={() => setVideo(null)} />
      </main>
    </MotionConfig>
  );
}
