"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, Check, Plus } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { Reveal, SectionLabel, VideoModal, prefereMenosMovimento, useEmVista } from "@/components/proposal-restaurantes/primitives";
import type { Video } from "@/components/proposal-restaurantes/data";
import { SimuladorPagamento } from "@/components/proposal-marcelogomes/simulador";
import { brl } from "@/components/proposal-marcelogomes/pagamento";
import { PROPOSTA_NICOLE as CFG } from "./config";
import { DemoAgendamento, DemoFormandas, Jornada, MockupSiteNoivas, Referencias, SERIF } from "./demos";
import { dois } from "./formandas";

/**
 * Proposta comercial — Projeto de Posicionamento e Estruturação Digital · Nicole Kaspary.
 * Mesma lógica comercial da proposta GETESP (header → 01 entregas → 02 investimento →
 * 03 calendário → 04 análise), com demonstrações interativas na identidade da Nicole.
 * Dados, valores, taxas, datas e vídeos: `config.ts`. Cálculo: `proposal-marcelogomes/pagamento.ts`.
 */

const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1240px]";
const CLARO = `bg-[#f4f3f1] text-[#0a0a0a] ${PX} py-16 lg:py-28`;
const ESCURO = `bg-[#0a0a0a] text-white ${PX} py-16 lg:py-28`;
const H2 = "font-display text-[clamp(2.4rem,6vw,5rem)] font-light leading-[0.98] tracking-tight";
const ROTULO = "font-mono text-[11px] uppercase tracking-[0.22em]";
const EASE = [0.22, 1, 0.36, 1] as const;

function rolarPara(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: prefereMenosMovimento() ? "auto" : "smooth", block: "start" });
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

function LinhaMascara({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.1em] ${className}`}>
      <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay, ease: EASE }}>
        {children}
      </motion.span>
    </span>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Navegação fixa
// ────────────────────────────────────────────────────────────────────────────────────────────

const SECOES = [
  { id: "construir", rotulo: "Entregas" },
  { id: "investimento", rotulo: "Investimento" },
  { id: "calendario", rotulo: "Calendário" },
  { id: "analise", rotulo: "Análise" },
];

function Navegacao() {
  const [visivel, setVisivel] = useState(false);
  const [ativa, setAtiva] = useState<string | null>(null);
  useEffect(() => {
    const onScroll = () => setVisivel(window.scrollY > 280);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAtiva(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECOES.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);
  return (
    <motion.nav
      aria-label="Seções da proposta"
      initial={false}
      animate={{ y: visivel ? 0 : -72, opacity: visivel ? 1 : 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      inert={!visivel}
      className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/90 text-white backdrop-blur-md"
    >
      <div className={`${WRAP} flex h-12 items-center gap-4 ${PX} lg:px-0`}>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: prefereMenosMovimento() ? "auto" : "smooth" })} className="flex min-h-11 shrink-0 items-center gap-2" aria-label="Voltar ao topo">
          <ProcreatingMark className="size-4" />
          <span className={`hidden text-[15px] sm:inline ${SERIF}`}>Nicole Kaspary</span>
        </button>
        <ul className="ml-auto flex items-center overflow-x-auto [scrollbar-width:none] sm:gap-1">
          {SECOES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => rolarPara(s.id)}
                className={`relative flex min-h-11 items-center px-1.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors sm:px-3 sm:text-[11px] sm:tracking-[0.16em] ${ativa === s.id ? "text-white" : "text-white/50 hover:text-white/80"}`}
              >
                {s.rotulo}
                {ativa === s.id && <motion.span layoutId="nav-ativa" className="absolute inset-x-1.5 bottom-2 h-px bg-white sm:inset-x-3" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </motion.nav>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Header
// ────────────────────────────────────────────────────────────────────────────────────────────

function Header() {
  const ref = useRef<HTMLVideoElement>(null);
  const [rodando, setRodando] = useState(false);
  const { video, poster } = CFG.hero;
  useEffect(() => {
    const v = ref.current;
    if (!v || prefereMenosMovimento()) return;
    v.muted = true;
    // Só toca enquanto o hero está na tela: não disputa banda nem CPU com o resto da página.
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <header className="relative isolate flex min-h-[86svh] flex-col overflow-hidden bg-[#0a0a0a] text-white lg:min-h-[min(92vh,960px)]">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <picture>
          <source media="(orientation: portrait)" srcSet={poster.vertical} />
          <img src={poster.horizontal} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[60%_center]" />
        </picture>
        <motion.video
          ref={ref}
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          onPlaying={() => setRodando(true)}
          initial={{ scale: 1.08 }}
          animate={{ scale: 1, opacity: rodando ? 1 : 0 }}
          transition={{ scale: { duration: 2.6, ease: EASE }, opacity: { duration: 1.2 } }}
          className="absolute inset-0 size-full object-cover object-[60%_center]"
        >
          <source media="(orientation: portrait)" src={video.vertical} type="video/mp4" />
          <source src={video.horizontal} type="video/mp4" />
        </motion.video>
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
        <div className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-black/50 to-transparent max-sm:hidden" />
      </div>

      <div className={`${WRAP} ${PX} flex flex-1 flex-col pb-10 pt-7 lg:px-0 lg:pb-16 lg:pt-10`}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="flex items-center gap-2.5">
          <ProcreatingMark className="size-5" />
          <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
        </motion.div>
        <h1 className="mt-auto pt-24 font-display font-light tracking-tight">
          <LinhaMascara delay={0.3} className="text-[clamp(2.5rem,7.6vw,7.25rem)] leading-[0.92]">
            Projeto de Posicionamento
          </LinhaMascara>{" "}
          <LinhaMascara delay={0.42} className="text-[clamp(2.5rem,7.6vw,7.25rem)] leading-[0.92] text-white/45">
            e Estruturação Digital
          </LinhaMascara>{" "}
          <LinhaMascara delay={0.62} className="mt-5 text-[clamp(1.35rem,2.8vw,2.3rem)] leading-tight sm:mt-7">
            para <span className={`italic ${SERIF}`}>Nicole Kaspary</span>
          </LinhaMascara>
        </h1>
        <motion.div
          aria-hidden="true"
          className="mt-10 h-px origin-left bg-white/50 lg:mt-14"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.6, delay: 0.8, ease: [0.65, 0, 0.35, 1] }}
        />
      </div>
    </header>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · O que vamos construir
// ────────────────────────────────────────────────────────────────────────────────────────────

const FUNC_NOIVAS = [
  "Apresentação profissional.",
  "Portfólio de fotografias e vídeos.",
  "Apresentação dos serviços.",
  "Formatos de contratação.",
  "Planejamento de beleza.",
  "Depoimentos de clientes.",
  "Formulário sobre o casamento.",
  "Agendamento online de reuniões.",
  "Integração com Google Agenda.",
  "Integração com Google Meet.",
  "Experiência adaptada para celular.",
];

const FUNC_FORMANDAS = [
  "Apresentação dos serviços.",
  "Exibição dos valores.",
  "Seleção de datas.",
  "Horários pretendidos.",
  "Tipo de maquiagem.",
  "Múltiplos eventos.",
  "Solicitação de cabelo.",
  "Resumo dos serviços.",
  "Cálculo automático das maquiagens.",
  "Encaminhamento pelo WhatsApp.",
];

const JORNADA_NOIVA = [
  "Instagram, Google ou indicação",
  "Site oficial",
  "Conhecimento do trabalho",
  "Agendamento",
  "Reunião com Nicole",
  "Serviços e investimento",
  "Contratação",
];

const VIDEOS = [
  {
    titulo: "Apresentação",
    publico: "Noivas",
    papel: "Principal vídeo do site oficial e posicionamento no Instagram.",
    pontos: ["Quem é Nicole Kaspary", "Experiência profissional", "Relação com as noivas", "Diferenciais do atendimento", "Planejamento de beleza", "Processo de produção", "Resultados"],
  },
  {
    titulo: "A experiência da noiva",
    publico: "Percepção de valor",
    papel: "Comunica o valor que existe além da maquiagem do dia, apoiando os serviços mais completos.",
    pontos: ["Preparação para o casamento", "Prévia da maquiagem", "Planejamento de beleza", "Personalização", "Cuidado", "Segurança", "Experiência da cliente"],
  },
  {
    titulo: "Formandas",
    publico: "Serviços e site",
    papel: "Apresenta os serviços para formandas e direciona para o site específico.",
    pontos: ["Processo de maquiagem", "Resultados", "Possibilidades de produção", "Experiência de atendimento", "Apresentação dos serviços", "Direcionamento ao site"],
  },
];

const ENTREGAS = [
  { n: "01", titulo: "Site oficial", sub: "Noivas" },
  { n: "02", titulo: "Site de vendas", sub: "Formandas" },
  { n: "03", titulo: "03 vídeos", sub: "Cinematográficos" },
];

function Funcionalidades({ itens }: { itens: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-0 sm:border-t sm:border-white/15">
      {itens.map((x) => (
        <li
          key={x}
          className="flex items-center gap-2.5 border border-white/15 px-2.5 py-1.5 text-[12px] text-white/80 sm:border-0 sm:border-b sm:border-white/10 sm:px-0 sm:py-2 sm:text-[14px]"
        >
          <Check className="hidden size-3.5 shrink-0 text-white/50 sm:block" aria-hidden="true" />
          {x}
        </li>
      ))}
    </ul>
  );
}

function PainelNoivas() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className={`${ROTULO} text-white/50`}>Entrega 01 · Site oficial para noivas</p>
          <h3 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.02] tracking-tight">Teu novo site oficial.</h3>
          <p className="mt-4 text-base leading-relaxed text-white/65 sm:text-lg">
            Uma vitrine digital dedicada às noivas, apresentando teu trabalho, teus diferenciais e tua experiência, com uma estrutura que direciona
            potenciais clientes para uma reunião contigo.
          </p>
          <div className="mt-8">
            <Funcionalidades itens={FUNC_NOIVAS} />
          </div>
        </div>
        <div className="lg:col-span-7">
          <MockupSiteNoivas />
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
            Prévia de direção visual · espaços de fotografia reservados ao teu acervo
          </p>
        </div>
      </div>

      <div className="mt-16 border-t border-white/15 pt-12 lg:mt-20">
        <DemoAgendamento />
      </div>

      <div className="mt-16 border-t border-white/15 pt-12 lg:mt-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className={`${ROTULO} text-white/50`}>Estratégia do site</p>
            <p className="mt-3 font-display text-[clamp(1.7rem,3.2vw,2.6rem)] font-light leading-[1.05] tracking-tight">Primeiro a conversa. Depois o investimento.</p>
          </div>
          <p className="text-sm leading-relaxed text-white/55 lg:col-span-5">
            Recomendação inicial: os valores dos pacotes de noivas não ficam no site público. São apresentados na reunião, depois de entender cada
            casamento. A decisão final é tomada contigo.
          </p>
        </div>
        <div className="mt-8">
          <Jornada etapas={JORNADA_NOIVA} destaque={[1, 3, 4]} />
        </div>
      </div>
    </div>
  );
}

function PainelFormandas() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className={`${ROTULO} text-white/50`}>Entrega 02 · Site de vendas para formandas</p>
          <h3 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.02] tracking-tight">Uma experiência de contratação mais simples.</h3>
        </div>
        <div className="lg:col-span-7">
          <p className="text-base leading-relaxed text-white/65 sm:text-lg">
            Um site específico para formandas, onde as clientes conhecem os serviços, selecionam datas e encaminham uma solicitação completa pelo
            WhatsApp. Menos mensagens repetitivas, atendimento organizado.
          </p>
          <div className="mt-6">
            <Funcionalidades itens={FUNC_FORMANDAS} />
          </div>
        </div>
      </div>
      <div className="mt-12">
        <p className={`${ROTULO} mb-4 text-white/50`}>Experimente · demonstração interativa</p>
        <DemoFormandas />
      </div>
    </div>
  );
}

function PainelVideos({ abrir }: { abrir: (v: Video) => void }) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className={`${ROTULO} text-white/50`}>Entrega 03 · Produção audiovisual</p>
          <h3 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.02] tracking-tight">03 vídeos estratégicos e cinematográficos.</h3>
        </div>
        <p className="text-base leading-relaxed text-white/65 sm:text-lg lg:col-span-7">
          Conteúdos para fortalecer teu posicionamento, apresentar teus serviços e transformar os sites em verdadeiras vitrines do teu trabalho.
          Serão produzidos e editados exatamente três vídeos.
        </p>
      </div>

      <ol className="mt-10 grid grid-cols-1 border-t border-white/15 md:grid-cols-3">
        {VIDEOS.map((v, i) => (
          <li key={v.titulo} className="border-b border-white/15 py-7 md:border-b-0 md:py-8 md:pr-6 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-6">
            <Reveal delay={i * 0.06}>
              <div className="flex items-baseline justify-between">
                <span className="font-display text-5xl font-light leading-none tracking-tight">{dois(i + 1)}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">{v.publico}</span>
              </div>
              <p className={`mt-5 text-[1.6rem] italic leading-tight ${SERIF}`}>{v.titulo}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-white/60">{v.papel}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {v.pontos.map((p) => (
                  <li key={p} className="border border-white/15 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/65 sm:text-[10px]">
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-white/45">Direcionamentos iniciais. Os roteiros definitivos são construídos no planejamento.</p>

      <div className="mt-14 border-t border-white/15 pt-10 lg:mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <p className={`${ROTULO} text-white`}>Referências de produção | Procreating Co.</p>
          <p className="max-w-md text-xs leading-relaxed text-white/45">Produções da Procreating para outros clientes, como referência de padrão de imagem. Não são registros do teu trabalho.</p>
        </div>
        <Referencias abrir={abrir} />
      </div>
    </div>
  );
}

function Construir({ abrir }: { abrir: (v: Video) => void }) {
  const [aba, setAba] = useState(0);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const teclado = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (aba + d + ENTREGAS.length) % ENTREGAS.length;
    setAba(n);
    refs.current[n]?.focus();
  };
  return (
    <section id="construir" className={`${ESCURO} scroll-mt-12`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="01">O que vamos construir</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-6`}>O que vamos construir.</h2>
        </Reveal>

        <div role="tablist" aria-label="Entregas do projeto" onKeyDown={teclado} className="mt-10 grid grid-cols-3 border-y border-white/15 lg:mt-14">
          {ENTREGAS.map((t, i) => (
            <button
              key={t.n}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${id}-aba-${i}`}
              type="button"
              role="tab"
              aria-selected={aba === i}
              aria-controls={`${id}-painel`}
              tabIndex={aba === i ? 0 : -1}
              onClick={() => setAba(i)}
              className={`group relative flex flex-col items-start gap-1 px-2 py-4 text-left transition-colors sm:px-5 sm:py-6 [&:not(:first-child)]:border-l [&:not(:first-child)]:border-white/15 ${aba === i ? "text-white" : "text-white/45 hover:text-white/80"}`}
            >
              <span className="font-mono text-[10px] tracking-[0.2em]">{t.n}</span>
              <span className="font-display text-[clamp(1.05rem,2.4vw,1.9rem)] font-light leading-tight tracking-tight">{t.titulo}</span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] opacity-70 sm:text-[10px]">{t.sub}</span>
              {aba === i && <motion.span layoutId={`${id}-sublinhado`} className="absolute inset-x-0 -bottom-px h-[2px] bg-white" transition={{ duration: 0.4, ease: EASE }} />}
            </button>
          ))}
        </div>

        <div id={`${id}-painel`} role="tabpanel" aria-labelledby={`${id}-aba-${aba}`} className="pt-10 lg:pt-14">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={aba} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}>
              {aba === 0 ? <PainelNoivas /> : aba === 1 ? <PainelFormandas /> : <PainelVideos abrir={abrir} />}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
          <div className="flex gap-2">
            {ENTREGAS.map((t, i) => (
              <button
                key={t.n}
                type="button"
                onClick={() => {
                  setAba(i);
                  rolarPara("construir");
                }}
                aria-label={`Ver entrega ${t.n}: ${t.titulo}`}
                className="group flex h-11 items-center"
              >
                <span className={`block h-1.5 transition-all duration-300 ${aba === i ? "w-10 bg-white" : "w-5 bg-white/25 group-hover:bg-white/50"}`} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => rolarPara("investimento")} className="group inline-flex min-h-11 items-center gap-3 text-white/70 transition-colors hover:text-white">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em]">Ver investimento</span>
            <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none" />
          </button>
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 02 · Investimento
// ────────────────────────────────────────────────────────────────────────────────────────────

const INCLUSO = [
  "Planejamento estratégico do projeto.",
  "Desenvolvimento do site oficial para noivas.",
  "Desenvolvimento do site de vendas para formandas.",
  "Estruturação das jornadas comerciais.",
  "Formulário de informações sobre o casamento.",
  "Integração de agendamento de reuniões.",
  "Integração com Google Agenda e Google Meet.",
  "Seleção de serviços e datas para formandas.",
  "Cálculo dos serviços selecionados.",
  "Encaminhamento de solicitações pelo WhatsApp.",
  "Planejamento e desenvolvimento de 03 roteiros.",
  "Produção audiovisual de 03 vídeos.",
  "Edição e finalização dos 03 vídeos.",
  "Inserção dos materiais audiovisuais nos sites.",
  "Testes e revisão das funcionalidades.",
  "Adaptação para dispositivos móveis.",
  "Orientação para utilização das ferramentas.",
];

const INTEGRAL = CFG.integral.reduce((t, x) => t + x.valor, 0);
const ECONOMIA = INTEGRAL - CFG.investimento.valor;
const REDUCAO = ((ECONOMIA / INTEGRAL) * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Linha que risca o valor integral depois que a pilha termina de entrar. */
function Riscado({ children, ativo, delay }: { children: ReactNode; ativo: boolean; delay: number }) {
  return (
    <span className="relative inline-block">
      <del className="no-underline">{children}</del>
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ scaleX: ativo ? 1 : 0 }}
        transition={{ duration: 0.7, delay: ativo ? delay : 0, ease: [0.65, 0, 0.35, 1] }}
        className="absolute inset-x-[-0.08em] top-[54%] h-[0.06em] min-h-px origin-left bg-current"
      />
    </span>
  );
}

function Empilhamento() {
  const ref = useRef<HTMLDivElement>(null);
  const v = useEmVista(ref, { uma: true, limiar: 0.25 });
  const n = CFG.integral.length;
  const fimPilha = 0.15 + n * 0.09;
  const max = Math.max(...Object.keys(CFG.taxasCartao).map(Number));
  return (
    <div ref={ref} className="mt-10 grid grid-cols-1 gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <p className={`${ROTULO} text-black/55`}>Se cada serviço fosse contratado individualmente</p>
        <ol className="mt-5">
          {CFG.integral.map((x, i) => (
            <motion.li
              key={x.servico}
              initial={false}
              animate={{ opacity: v ? 1 : 0, y: v ? 0 : 10 }}
              transition={{ duration: 0.55, delay: v ? 0.15 + i * 0.09 : 0, ease: EASE }}
              className="group relative grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-2 py-4 sm:grid-cols-[3rem_1fr_auto] sm:py-5"
            >
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scaleX: v ? 1 : 0 }}
                transition={{ duration: 0.9, delay: v ? 0.1 + i * 0.09 : 0, ease: EASE }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-black/15"
              />
              <span className="font-mono text-[11px] tabular-nums text-black/40">{dois(i + 1)}</span>
              <span className="text-[15px] leading-snug text-black/80 sm:text-[17px]">{x.servico}</span>
              <span className="whitespace-nowrap pl-3 text-[15px] tabular-nums text-black/80 sm:text-[17px]">{brl(x.valor)}</span>
            </motion.li>
          ))}
        </ol>
        <motion.div
          initial={false}
          animate={{ opacity: v ? 1 : 0 }}
          transition={{ duration: 0.6, delay: v ? fimPilha : 0 }}
          className="flex items-baseline justify-between gap-4 border-t border-black pt-5"
        >
          <span className={`${ROTULO} text-black/70`}>Valor integral do projeto</span>
          <span className="whitespace-nowrap font-display text-[clamp(1.6rem,3vw,2.25rem)] font-light tabular-nums tracking-tight text-black/45">
            <Riscado ativo={v} delay={fimPilha + 0.5}>
              {brl(INTEGRAL)}
            </Riscado>
          </span>
        </motion.div>
      </div>

      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-20">
          <motion.div
            initial={false}
            animate={{ opacity: v ? 1 : 0, y: v ? 0 : 16 }}
            transition={{ duration: 0.8, delay: v ? fimPilha + 0.9 : 0, ease: EASE }}
            className="relative bg-[#0a0a0a] p-7 text-white sm:p-10"
          >
            <p className={`${ROTULO} text-white/55`}>Condição especial para {CFG.cliente.primeiroNome}</p>
            <p className="mt-5 text-[15px] tabular-nums text-white/40">
              <Riscado ativo={v} delay={fimPilha + 0.5}>
                {brl(INTEGRAL)}
              </Riscado>
            </p>
            <p className="mt-2 whitespace-nowrap font-display text-[clamp(3.2rem,14vw,5.25rem)] font-light leading-[0.88] tracking-tight tabular-nums lg:text-[clamp(3.4rem,5.6vw,5.75rem)]">
              {brl(CFG.investimento.valor)}
            </p>
            <div className="mt-7 border-t border-white/15 pt-5">
              <p className={`text-[clamp(1.25rem,2vw,1.5rem)] leading-snug ${SERIF} italic`}>Uma economia de {brl(ECONOMIA)}.</p>
              <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">{REDUCAO}% de redução sobre o valor integral</p>
            </div>
            <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">02 sites + 03 vídeos cinematográficos</p>
          </motion.div>
          <div className="mt-6 space-y-3 text-[13px] leading-relaxed text-black/60">
            <p>
              <span className="text-black">Investimento pontual,</span> via PIX ou cartão de crédito em até {max}x. Não inclui contratação mensal de gestão de marketing.
            </p>
            <p>Custos de terceiros, como domínio, hospedagem, ferramentas externas, licenças e manutenção, serão esclarecidos antes da contratação definitiva.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Investimento() {
  const listaRef = useRef<HTMLUListElement>(null);
  const vista = useEmVista(listaRef, { uma: true, limiar: 0.15 });
  return (
    <section id="investimento" className={`${CLARO} scroll-mt-12`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02" tone="light">
            Investimento e possibilidades de pagamento
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-6`}>Investimento.</h2>
        </Reveal>

        <Empilhamento />

        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-black/15 pt-10 lg:mt-20 lg:grid-cols-12 lg:gap-14 lg:pt-14">
          <Reveal className="lg:col-span-5">
            <p className={`${ROTULO} text-black/55`}>Possibilidades de pagamento</p>
            <p className="mt-4 max-w-[18ch] font-display text-[clamp(1.8rem,3.4vw,2.75rem)] font-light leading-[1.05] tracking-tight">
              Simule a condição que faz sentido para ti.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-black/55">
              PIX à vista, cartão em até 12x ou uma entrada via PIX com o saldo no cartão. Todos os cálculos partem de {brl(CFG.investimento.valor)}; a taxa incide só sobre a parte paga no cartão.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="border border-black/15 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)]">
              <SimuladorPagamento cfg={CFG} />
            </div>
          </Reveal>
        </div>

        <div className="mt-14 border-t border-black/15 pt-10 lg:mt-20 lg:pt-14">
          <p className={`${ROTULO} text-black/55`}>Tudo o que está incluso</p>
          <ul ref={listaRef} className="mt-4 grid grid-cols-1 border-t border-black/15 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
            {INCLUSO.map((x, i) => (
              <motion.li
                key={x}
                initial={false}
                animate={{ opacity: vista ? 1 : 0.15 }}
                transition={{ duration: 0.35, delay: vista ? i * 0.04 : 0 }}
                className="flex items-start gap-3 border-b border-black/10 py-2.5 text-[15px] leading-snug text-black/80"
              >
                <motion.span
                  initial={false}
                  animate={{ scale: vista ? 1 : 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 22, delay: vista ? 0.08 + i * 0.04 : 0 }}
                  className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-black text-white"
                >
                  <Check className="size-2.5" strokeWidth={3} />
                </motion.span>
                {x}
              </motion.li>
            ))}
          </ul>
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
  const v = useEmVista(ref, { uma: true, limiar: 0.15 });
  const total = CFG.calendario.length;
  return (
    <section id="calendario" className={`${ESCURO} scroll-mt-12`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="03">Calendário</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-6`}>Calendário de planejamento.</h2>
        </Reveal>

        <div className="relative mt-10 lg:mt-16">
          <div className="absolute bottom-6 left-[6px] top-2 w-px bg-white/15 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[6px] lg:h-px lg:w-auto" aria-hidden="true">
            <motion.span
              className="absolute inset-0 origin-top bg-white lg:origin-left"
              initial={false}
              animate={{ scaleY: v ? 1 : 0, scaleX: v ? 1 : 0 }}
              transition={{ duration: 0.5 * total, ease: [0.65, 0, 0.35, 1] }}
            />
          </div>
          <ol ref={ref} className="relative grid grid-cols-1 gap-10 lg:grid-cols-6 lg:gap-5">
            {CFG.calendario.map((e, i) => (
              <li key={e.etapa} className="relative pl-9 lg:pl-0 lg:pt-11">
                <motion.span
                  className="absolute left-0 top-0.5 size-[13px] rounded-full border border-white bg-[#0a0a0a] lg:top-0"
                  initial={false}
                  animate={{ backgroundColor: v ? "#ffffff" : "#0a0a0a", scale: v ? 1 : 0.7 }}
                  transition={{ duration: 0.3, delay: v ? 0.15 + i * 0.5 : 0 }}
                  aria-hidden="true"
                />
                <Reveal delay={i * 0.05}>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-4xl font-light leading-none tracking-tight">{dois(i + 1)}</span>
                    <span className={`${ROTULO} text-white/40`}>Etapa</span>
                  </div>
                  <h3 className="mt-3 font-display text-[1.35rem] font-light leading-tight tracking-tight">{e.etapa}</h3>
                  <ul className="mt-3 space-y-1.5">
                    {e.itens.map((x) => (
                      <li key={x} className="flex gap-2 text-[13px] leading-snug text-white/60">
                        <span className="mt-[0.55em] h-px w-2 shrink-0 bg-white/35" aria-hidden="true" />
                        {x}
                      </li>
                    ))}
                  </ul>
                  <p
                    className={`mt-4 inline-flex min-h-9 items-center gap-2 border px-3 font-mono text-[10px] uppercase tracking-[0.16em] ${
                      e.data ? "border-white bg-white text-black" : "border-dashed border-white/30 text-white/50"
                    }`}
                  >
                    <span className={`size-1.5 rounded-full ${e.data ? "bg-black" : "bg-white/30"}`} aria-hidden="true" />
                    {e.data ?? "Data a definir"}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-10 max-w-3xl text-sm leading-relaxed text-white/45">
          As datas são definidas contigo após a confirmação do projeto, respeitando a tua agenda.
        </p>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 04 · Análise de marketing
// ────────────────────────────────────────────────────────────────────────────────────────────

type Escopo = "projeto" | "base" | "futuro";
const ESCOPO: Record<Escopo, string> = {
  projeto: "Executado neste projeto",
  base: "Base construída neste projeto · continuidade futura",
  futuro: "Estratégia para etapa futura · não inclusa",
};

function MarcaEscopo({ escopo, className = "size-3" }: { escopo: Escopo; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={`shrink-0 ${className}`} aria-hidden="true">
      <circle
        cx="6"
        cy="6"
        r="5"
        fill={escopo === "projeto" ? "#0a0a0a" : "none"}
        stroke="#0a0a0a"
        strokeOpacity={escopo === "futuro" ? 0.5 : 1}
        strokeDasharray={escopo === "futuro" ? "2 1.6" : undefined}
      />
      {escopo === "base" && <path d="M6 1a5 5 0 0 0 0 10z" fill="#0a0a0a" />}
    </svg>
  );
}

function Futuro({ titulo, itens }: { titulo: string; itens: readonly string[] }) {
  return (
    <div className="border border-dashed border-black/30 p-4 sm:p-5">
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">
        <MarcaEscopo escopo="futuro" /> {titulo}
      </p>
      <Lista itens={itens} className="mt-3" />
    </div>
  );
}

function Pacotes() {
  const pacotes = [
    { valor: "R$ 1.600,00", altura: 32, itens: ["Maquiagem da prévia.", "Maquiagem do casamento.", "Deslocamento à parte, quando aplicável."], atual: true },
    {
      valor: "R$ 3.000,00",
      altura: 60,
      itens: ["Maquiagem da prévia.", "Maquiagem do casamento.", "Maquiagem para pré-wedding.", "Planejamento de beleza.", "Acompanhamento até a cerimônia."],
    },
    { valor: "R$ 5.000,00", altura: 100, itens: ["Serviços da modalidade intermediária.", "Possibilidade de penteado e planejamento ampliado."] },
  ];
  return (
    <div>
      <div className="grid grid-cols-3 items-end gap-2 sm:gap-3">
        {pacotes.map((p, i) => (
          <div key={p.valor} className="flex flex-col">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${p.altura * 1.1}px` }}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease: EASE }}
              className={`relative ${p.atual ? "bg-black" : "bg-black/15"}`}
            >
              {p.atual && <span className="absolute -top-6 left-0 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.14em] text-black/70">Hoje: maioria</span>}
            </motion.div>
            <p className="mt-3 font-display text-lg font-light tabular-nums sm:text-2xl">{p.valor}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-black/10 pt-4 sm:grid-cols-3 sm:gap-3">
        {pacotes.map((p) => (
          <div key={p.valor}>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/50 sm:hidden">{p.valor}</p>
            <Lista itens={p.itens} className="mt-1 [&_li]:text-[13px]" />
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-black/50">
        Composição a validar com o PDF comercial da Nicole. Inclusão e disponibilidade de cabelo a confirmar.
      </p>
    </div>
  );
}

type Topico = {
  titulo: string;
  escopo: Escopo;
  identificamos: string[];
  trabalhar: string[];
  trabalharTitulo?: string;
  direcionamento?: string[];
  extra?: () => ReactNode;
};

const ANALISE: Topico[] = [
  {
    titulo: "Transição de posicionamento",
    escopo: "projeto",
    identificamos: [
      "Nicole deseja concentrar sua atuação no mercado de noivas em 2027, diminuindo gradualmente a dependência dos atendimentos sociais.",
      "Ela já possui noivas agendadas, experiência profissional e materiais de qualidade, e atualizou os preços para acompanhar o novo posicionamento.",
      "O desafio é atrair um público que reconheça e valorize seu trabalho.",
    ],
    trabalhar: [
      "Site oficial dedicado às noivas.",
      "Comunicação direcionada a esse público.",
      "Fortalecimento da marca pessoal.",
      "Produção audiovisual profissional.",
      "Separação comercial entre noivas e formandas.",
      "Imagem coerente com os valores praticados.",
    ],
    direcionamento: ["Concentrar a principal comunicação no mercado de noivas, mantendo uma estrutura independente para atender formandas."],
  },
  {
    titulo: "Percepção de valor dos serviços",
    escopo: "projeto",
    identificamos: [
      "Nicole possui três modalidades de contratação para noivas. Hoje, a maior parte das contratações acontece na de menor valor.",
      "Existe uma oportunidade de melhorar a apresentação dos serviços mais completos, especialmente do planejamento de beleza e da experiência oferecida.",
    ],
    extra: () => <Pacotes />,
    trabalhar: [
      "Comunicação dos diferenciais.",
      "Valorização do planejamento de beleza.",
      "Apresentação do processo de atendimento.",
      "Demonstração da experiência da noiva.",
      "Conteúdos que expliquem o valor dos serviços mais completos.",
      "Estruturação da apresentação comercial.",
    ],
    direcionamento: ["Aumentar a compreensão do valor entregue antes de apresentar o preço, sem depender de descontos como argumento de venda."],
  },
  {
    titulo: "Processo comercial para noivas",
    escopo: "projeto",
    identificamos: [
      "Hoje, Nicole recebe contatos pelo WhatsApp, reúne informações iniciais e encaminha um PDF com os pacotes. Parte das potenciais clientes deixa de responder após receber o orçamento.",
      "A apresentação por mensagem dificulta comunicar os diferenciais dos serviços mais completos, enquanto Nicole tem facilidade para criar conexão, transmitir confiança e tranquilizar suas clientes.",
    ],
    extra: () => (
      <div>
        <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">Nova jornada comercial</p>
        <Jornada
          tom="claro"
          vertical
          destaque={[3, 4, 6]}
          etapas={["Conhece o trabalho", "Acessa o site", "Compreende os diferenciais", "Agenda uma reunião", "Nicole conhece suas necessidades", "Apresenta serviços e valores", "Conduz a contratação"]}
        />
      </div>
    ),
    trabalhar: ["Vitrine profissional.", "Apresentação estruturada dos serviços.", "Formulário inicial.", "Agendamento de reuniões.", "Integração com Google Agenda.", "Integração com Google Meet."],
    direcionamento: [
      "Usar a capacidade de relacionamento da Nicole como parte do processo de venda.",
      "O site prepara o primeiro contato. Nicole continua conduzindo as reuniões e o fechamento.",
    ],
  },
  {
    titulo: "Organização do atendimento às formandas",
    escopo: "projeto",
    identificamos: [
      "Formandas têm necessidades comerciais diferentes das noivas: valores menores e, muitas vezes, maquiagem para diferentes datas e ocasiões.",
      "Não faz sentido exigir uma reunião comercial para cada atendimento.",
    ],
    trabalhar: [
      "Site específico para formandas.",
      "Apresentação dos serviços e valores.",
      "Seleção de múltiplos eventos.",
      "Organização das datas.",
      "Escolha dos serviços.",
      "Solicitação de cabelo.",
      "Encaminhamento organizado pelo WhatsApp.",
    ],
    direcionamento: ["Reduzir o esforço operacional de cada atendimento: Nicole recebe as informações completas antes de responder."],
    extra: () => (
      <Futuro
        titulo="Possibilidades futuras · não inclusas"
        itens={["Pagamento de sinal online.", "Programa de indicações.", "Seleção de profissionais da equipe.", "Automação da disponibilidade.", "Ampliação da operação."]}
      />
    ),
  },
  {
    titulo: "Autoridade e conteúdo audiovisual",
    escopo: "projeto",
    identificamos: [
      "Nicole já percebeu que conteúdos audiovisuais de maior qualidade contribuíram para a credibilidade do perfil e para a atração de novas noivas.",
      "Existe uma oportunidade de criar materiais pensados especificamente para posicionamento, apresentação e vendas.",
    ],
    trabalhar: [
      "Produção de 03 vídeos estratégicos.",
      "Apresentação profissional da Nicole.",
      "Comunicação dos diferenciais.",
      "Valorização da experiência da noiva.",
      "Apresentação dos serviços para formandas.",
      "Uso dos vídeos nos dois sites.",
      "Reutilização no Instagram e em campanhas futuras.",
    ],
    direcionamento: ["Construir um acervo estratégico que continue sendo usado depois da conclusão do projeto."],
  },
  {
    titulo: "Tráfego pago e aquisição",
    escopo: "base",
    identificamos: [
      "Nicole iniciou a reunião com três possibilidades de campanha: reconhecimento entre noivas, aquisição de contatos de noivas pelo WhatsApp e divulgação para formandas.",
      "Na conversa, identificamos que estruturar a jornada comercial antes de ampliar os anúncios contribui para uma aquisição mais organizada.",
    ],
    trabalharTitulo: "O que vamos trabalhar neste projeto",
    trabalhar: ["Páginas de destino.", "Materiais audiovisuais.", "Estruturação dos formulários.", "Organização das jornadas comerciais.", "Preparação dos canais de contato."],
    extra: () => (
      <div className="border border-dashed border-black/30 p-4 sm:p-5">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">
          <MarcaEscopo escopo="futuro" /> Etapa posterior · não inclusa nos {brl(CFG.investimento.valor)}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium">Meta Ads</p>
            <ol className="mt-2 space-y-2">
              {[
                "Reconhecimento e atração de potenciais noivas para o Instagram.",
                "Potenciais noivas ao site oficial, com incentivo ao agendamento.",
                "Campanhas pontuais para formandas, direcionadas ao site específico.",
              ].map((c, i) => (
                <li key={c} className="flex gap-3 text-[13px] leading-snug text-black/70">
                  <span className="font-mono text-[10px] text-black/40">{dois(i + 1)}</span>
                  {c}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-sm font-medium">Google Ads · pesquisa</p>
            <p className="mt-2 text-[13px] leading-snug text-black/70">Para quem já procura serviços relacionados, por exemplo:</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {["Maquiadora de noivas em Porto Alegre", "Maquiagem para casamento", "Maquiagem profissional para noivas", "Maquiagem para formatura"].map((k) => (
                <li key={k} className="border border-black/15 bg-white px-2 py-1 text-[12px] text-black/70">
                  “{k}”
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-xs text-black/50">Gestão de tráfego, implementação das campanhas e verba de mídia não estão inclusas.</p>
      </div>
    ),
  },
  {
    titulo: "Posicionamento premium e autenticidade",
    escopo: "projeto",
    identificamos: [
      "Nicole deseja atrair clientes que valorizem seu trabalho, sem construir uma imagem distante, artificial ou inacessível.",
      "Sua personalidade próxima e calorosa e sua capacidade de criar relacionamento são diferenciais relevantes.",
    ],
    trabalhar: [
      "Identidade visual sofisticada.",
      "Comunicação humana.",
      "Produção cinematográfica.",
      "Valorização da experiência.",
      "Demonstração de profissionalismo.",
      "Conteúdos que transmitam confiança e segurança.",
    ],
    direcionamento: ["Construir percepção de valor pela competência, pela qualidade e pelo cuidado. Não por ostentação ou por uma personalidade que não seja a da Nicole."],
  },
  {
    titulo: "Crescimento profissional",
    escopo: "futuro",
    identificamos: [
      "Nicole manifestou interesse em, futuramente, ensinar outras maquiadoras e reduzir a dependência exclusiva dos atendimentos.",
      "Também existe a perspectiva de ampliar a estrutura física e a capacidade de atendimento.",
    ],
    trabalhar: [],
    direcionamento: ["O fortalecimento da autoridade como maquiadora de noivas pode servir de base para iniciativas futuras."],
    extra: () => (
      <Futuro
        titulo="Possibilidades · fora do escopo contratado"
        itens={[
          "Mentorias.",
          "Cursos.",
          "Formações profissionais.",
          "Produtos educacionais digitais.",
          "Ampliação da equipe.",
          "Organização da operação.",
          "Networking no mercado de casamentos.",
          "Parcerias com profissionais e fornecedores de eventos.",
        ]}
      />
    ),
  },
];

function ItemAnalise({ item, i, aberto, alternar }: { item: Topico; i: number; aberto: boolean; alternar: () => void }) {
  const id = useId();
  return (
    <li className={`border-b border-black/15 transition-colors duration-500 ${aberto ? "bg-white" : ""}`}>
      <h3>
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls={`${id}-painel`}
          onClick={alternar}
          className="group flex w-full items-center gap-4 px-1 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:gap-8 sm:px-4 sm:py-6"
        >
          <span
            className={`w-[2.4ch] shrink-0 font-display text-[clamp(2.2rem,5vw,4rem)] font-light leading-none tracking-tight transition-colors duration-300 ${
              aberto ? "text-black" : "text-transparent [-webkit-text-stroke:1px_rgba(0,0,0,0.35)] group-hover:[-webkit-text-stroke:1px_black]"
            }`}
          >
            {dois(i + 1)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[clamp(1.25rem,2.6vw,2.1rem)] font-light leading-[1.1] tracking-tight transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
              {item.titulo}
            </span>
            <span className={`mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] ${item.escopo === "projeto" ? "text-black/80" : "text-black/50"}`}>
              <MarcaEscopo escopo={item.escopo} />
              {ESCOPO[item.escopo]}
            </span>
          </span>
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 sm:size-12 ${
              aberto ? "rotate-45 border-black bg-black text-white" : "border-black/25 text-black/60 group-hover:border-black group-hover:text-black"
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
            <div className="grid grid-cols-1 gap-10 px-1 pb-10 sm:px-4 md:grid-cols-2 md:gap-14 lg:pl-[8.5rem]">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12, ease: EASE }}>
                <p className={`${ROTULO} text-black/50`}>O que identificamos</p>
                {item.identificamos.map((t, k) => (
                  <p
                    key={t}
                    className={`mt-4 leading-relaxed ${k === 0 ? "font-display text-[clamp(1.15rem,1.8vw,1.4rem)] font-light tracking-tight text-black" : "text-[15px] text-black/65"}`}
                  >
                    {t}
                  </p>
                ))}
                {item.extra && <div className="mt-8">{item.extra()}</div>}
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2, ease: EASE }}>
                {item.trabalhar.length > 0 && (
                  <>
                    <p className={`${ROTULO} text-black/50`}>{item.trabalharTitulo ?? "O que vamos trabalhar"}</p>
                    <ul className="mt-4 border-t border-black/10">
                      {item.trabalhar.map((d, k) => (
                        <motion.li
                          key={d}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, delay: 0.3 + k * 0.05, ease: EASE }}
                          className="flex items-start gap-3 border-b border-black/10 py-2.5 text-[15px] leading-snug text-black/80"
                        >
                          <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-black/40" aria-hidden="true" />
                          {d}
                        </motion.li>
                      ))}
                    </ul>
                  </>
                )}
                {item.direcionamento && (
                  <div className={`${item.trabalhar.length > 0 ? "mt-8" : ""} border-l-2 border-black bg-black/[0.03] py-4 pl-5 pr-4`}>
                    <p className={`${ROTULO} text-black/50`}>Direcionamento estratégico</p>
                    {item.direcionamento.map((d) => (
                      <p key={d} className="mt-3 font-display text-[1.15rem] font-light leading-snug tracking-tight text-black">
                        {d}
                      </p>
                    ))}
                  </div>
                )}
              </motion.div>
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
    <section id="analise" className={`${CLARO} scroll-mt-12`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="04" tone="light">
            Análise de marketing
          </SectionLabel>
        </Reveal>
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal delay={0.06} className="lg:col-span-8">
            <h2 className={H2}>Nossa análise sobre teu negócio.</h2>
            <p className="mt-5 text-lg text-black/60 sm:text-xl">Diagnóstico e direcionamentos a partir da nossa reunião.</p>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-4">
            <div className="flex gap-1" aria-hidden="true">
              {ANALISE.map((t, i) => (
                <motion.span
                  key={t.titulo}
                  className={`h-2 flex-1 origin-left ${
                    t.escopo === "projeto" ? "bg-black" : t.escopo === "base" ? "bg-[linear-gradient(90deg,#0a0a0a_50%,rgba(0,0,0,0.15)_50%)]" : "border border-dashed border-black/40"
                  }`}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.07, ease: EASE }}
                />
              ))}
            </div>
            <ul className="mt-4 space-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-black/65">
              {(["projeto", "base", "futuro"] as const).map((e) => (
                <li key={e} className="flex items-center gap-2.5">
                  <MarcaEscopo escopo={e} />
                  <span>
                    {dois(contagem(e))} · {e === "projeto" ? "Executado neste projeto" : e === "base" ? "Base neste projeto, continuidade futura" : "Etapa futura · não inclusa"}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <ol className="mt-12 border-t border-black/15 lg:mt-16">
          {ANALISE.map((item, i) => (
            <ItemAnalise key={item.titulo} item={item} i={i} aberto={abertos.has(i)} alternar={() => alternar(i)} />
          ))}
        </ol>

        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-black/50">
          Gestão de tráfego, verba de mídia, pagamento de sinal online, automações e produtos educacionais não estão inclusos no investimento de{" "}
          {brl(CFG.investimento.valor)} e poderão ser desenvolvidos em projetos específicos.
        </p>
      </div>
    </section>
  );
}

function Rodape() {
  return (
    <footer className={`bg-[#0a0a0a] text-white/60 ${PX} py-8`}>
      <div className={`${WRAP} flex items-center justify-between gap-4`}>
        <div className="flex items-center gap-2.5">
          <ProcreatingMark className="size-4" />
          <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">02 sites · 03 vídeos · {brl(CFG.investimento.valor)}</span>
      </div>
    </footer>
  );
}

export function PropostaNicole() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const [video, setVideo] = useState<Video | null>(null);
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative overflow-x-clip bg-[#0a0a0a] font-sans text-white">
        <motion.div aria-hidden="true" style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/80 mix-blend-difference" />
        <Navegacao />
        <Header />
        <Construir abrir={setVideo} />
        <Investimento />
        <Calendario />
        <Analise />
        <Rodape />
        <VideoModal video={video} onClose={() => setVideo(null)} />
      </main>
    </MotionConfig>
  );
}
