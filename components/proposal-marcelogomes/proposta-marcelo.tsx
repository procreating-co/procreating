"use client";

import { useId, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { Plus } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";
import { Reveal, SectionLabel } from "@/components/proposal-restaurantes/primitives";
import { PROPOSTA_MARCELO as CFG } from "./config";
import { brl } from "./pagamento";
import { SimuladorPagamento } from "./simulador";

/**
 * Proposta comercial — Projeto de Posicionamento · GETESP (Marcelo Gomes).
 * Página enxuta e orientada ao fechamento, na linguagem visual da proposta de restaurantes:
 *
 * Header → 01 O que vamos fazer → 02 Investimento → 03 Calendário → 04 Análise de marketing.
 * Dados, valores, taxas e datas: `config.ts`. Cálculo: `pagamento.ts`.
 */

const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1200px]";
const CLARO = `bg-[#f4f3f1] text-[#0a0a0a] ${PX} py-16 lg:py-24`;
const ESCURO = `bg-[#0a0a0a] text-white ${PX} py-16 lg:py-24`;
const H2 = "font-display text-[clamp(2.2rem,5vw,4rem)] font-light leading-[1.02] tracking-tight";
const ROTULO = "font-mono text-[11px] uppercase tracking-[0.22em]";
const dois = (n: number) => String(n).padStart(2, "0");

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
// Header
// ────────────────────────────────────────────────────────────────────────────────────────────

function Header() {
  return (
    <header className={`bg-[#0a0a0a] text-white ${PX} pb-12 pt-8 lg:pb-16 lg:pt-10`}>
      <div className={WRAP}>
        <div className="flex items-center gap-2.5 text-white/85">
          <ProcreatingMark className="size-5" />
          <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 font-display text-[clamp(2.4rem,6.5vw,5.25rem)] font-light leading-[0.98] tracking-tight lg:mt-20"
        >
          Projeto de Posicionamento{" "}
          <span className="mt-3 block text-[0.42em] leading-tight text-white/60">
            para {CFG.cliente.responsavel} | {CFG.cliente.empresa}
          </span>
        </motion.h1>
      </div>
    </header>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · Projeto de posicionamento
// ────────────────────────────────────────────────────────────────────────────────────────────

const PILARES = [
  {
    nome: "Vitrine profissional",
    texto: `Estruturação dos perfis da ${CFG.cliente.empresa} e de Marcelo.`,
    itens: ["Foto de perfil.", "Biografia.", "Destaques.", "Publicações fixadas.", "Meta Business.", "Organização dos canais digitais."],
  },
  {
    nome: "Autoridade digital",
    texto: "Produção de 03 vídeos estratégicos e cinematográficos para posicionamento da empresa.",
    itens: [`História e trajetória da ${CFG.cliente.empresa}.`, "Estrutura, equipamentos e metodologia.", "Experiência, conhecimento e autoridade."],
  },
  {
    nome: "Aquisição de clientes",
    texto: "Produção de 03 vídeos estratégicos direcionados à atração de potenciais clientes.",
    itens: [
      "Atração de estudantes e profissionais da saúde.",
      "Divulgação das oportunidades de capacitação.",
      "Apresentação dos treinamentos para empresas e instituições.",
    ],
  },
] as const;

const SERVICOS = [
  "Planejamento estratégico",
  "Construção do mapa mental",
  "Desenvolvimento de roteiros",
  "04 horas de captação presencial",
  "Videomaker",
  "Fotógrafo",
  "Produção e edição de 06 vídeos",
  "Planejamento editorial",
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

        <ol className="mt-10 grid grid-cols-1 border-t border-black/15 md:grid-cols-3 lg:mt-14">
          {PILARES.map((p, i) => (
            <li key={p.nome} className="border-b border-black/15 py-8 md:border-b-0 md:py-10 md:pr-8 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-8">
              <Reveal delay={i * 0.06}>
                <p className="font-display text-5xl font-light leading-none tracking-tight">{dois(i + 1)}</p>
                <p className={`${ROTULO} mt-5 text-black`}>{p.nome}</p>
                <p className="mt-3 text-base leading-relaxed text-black/65">{p.texto}</p>
                <Lista itens={p.itens} className="mt-5" />
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-2 border-t border-black/15 pt-8 md:mt-0">
          <p className={`${ROTULO} text-black/55`}>Serviços inclusos</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SERVICOS.map((s) => (
              <li key={s} className="border border-black/15 bg-white/60 px-3 py-2 text-sm leading-none text-black/80">
                {s}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 02 · Investimento
// ────────────────────────────────────────────────────────────────────────────────────────────

function Investimento() {
  const inv = CFG.investimento;
  const detalhado = inv.detalhamento.every((d) => typeof d.valor === "number");
  const maxParcelas = Math.max(...Object.keys(CFG.taxasCartao).map(Number));
  return (
    <section id="investimento" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02">Investimento e possibilidades de pagamento</SectionLabel>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Reveal delay={0.06}>
              <h2 className={H2}>Investimento.</h2>
              <p className="mt-8 text-base text-white/50 lg:mt-12">
                De <span className="tabular-nums line-through decoration-white/40">{brl(inv.referencia)}</span>
              </p>
              <p className="mt-2 whitespace-nowrap font-display text-[clamp(2.9rem,8vw,4rem)] font-light leading-[0.9] tracking-tight tabular-nums">
                <span className="mr-3 align-middle text-[0.3em] tracking-normal text-white/60">Por</span>
                {brl(inv.valor)}
              </p>
              <p className="mt-4 text-base text-white/70">Via PIX ou cartão de crédito em até {maxParcelas}x.</p>
            </Reveal>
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

          <Reveal delay={0.1} className="lg:col-span-7">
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

        <ol className="mt-10 grid grid-cols-1 lg:mt-14 lg:grid-cols-5 lg:gap-4">
          {CFG.calendario.map((e, i) => (
            <li key={e.etapa} className="relative pb-8 pl-8 last:pb-0 lg:pb-0 lg:pl-0 lg:pt-8">
              {/* trilho: vertical no celular, horizontal no desktop */}
              {i < CFG.calendario.length - 1 && (
                <span
                  className="absolute bottom-0 left-[5px] top-3 w-px bg-black/20 lg:bottom-auto lg:left-3 lg:right-[-1rem] lg:top-[5px] lg:h-px lg:w-auto"
                  aria-hidden="true"
                />
              )}
              <span className="absolute left-0 top-1.5 size-[11px] rounded-full border border-black bg-[#f4f3f1] lg:top-0" aria-hidden="true" />
              <Reveal delay={i * 0.05}>
                <p className={`${ROTULO} text-black/50`}>Etapa {dois(i + 1)}</p>
                <h3 className="mt-2 font-display text-2xl font-light leading-tight tracking-tight">{e.etapa}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-black/65">{e.texto}</p>
                <p
                  className={`mt-4 inline-flex min-h-9 items-center border px-3 font-mono text-[11px] uppercase tracking-[0.18em] ${
                    e.data ? "border-black bg-black text-white" : "border-dashed border-black/30 text-black/50"
                  }`}
                >
                  {e.data ?? "Data a definir"}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 04 · Análise de marketing
// ────────────────────────────────────────────────────────────────────────────────────────────

type Escopo = "projeto" | "base" | "futuro";
const ESCOPO: Record<Escopo, string> = {
  projeto: "Executado no projeto de posicionamento",
  base: "Base no projeto · continuidade em etapa futura",
  futuro: "Estratégia para etapa futura · não incluso",
};

const ANALISE: { titulo: string; escopo: Escopo; identificamos: string[]; lista?: string[]; direcionamento: string[] }[] = [
  {
    titulo: "Posicionamento e percepção de valor",
    escopo: "projeto",
    identificamos: [
      "A GETESP possui uma trajetória desde 2008, aproximadamente 15 instrutores, mais de 20 cursos e uma estrutura relevante de equipamentos e simuladores.",
      "Entretanto, esses diferenciais ainda podem ser melhor explorados na comunicação digital.",
    ],
    direcionamento: [
      "Profissionalização da imagem digital.",
      "Comunicação dos diferenciais da empresa.",
      "Valorização da metodologia de ensino.",
      "Demonstração da estrutura e dos equipamentos.",
      "Construção de uma comunicação compatível com a experiência da GETESP.",
    ],
  },
  {
    titulo: "Marca pessoal e autoridade",
    escopo: "projeto",
    identificamos: [
      "Marcelo possui conhecimento técnico, experiência profissional e reconhecimento entre os alunos.",
      "Os conteúdos que já publicou apresentando técnicas, equipamentos e bastidores despertaram interesse do público, conforme relatado na reunião.",
    ],
    direcionamento: [
      "Marcelo como rosto e referência técnica da GETESP.",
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
    identificamos: [
      "A GETESP possui um portfólio amplo de cursos, mas concentrar esforços de comunicação em muitos produtos simultaneamente pode dificultar o planejamento comercial e a distribuição do investimento em marketing.",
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
      "Além das matrículas individuais, a GETESP possui estrutura para atender empresas, instituições e órgãos públicos por meio de treinamentos fechados.",
      "Durante a reunião, identificamos mercados que podem ser explorados de maneira mais direcionada:",
    ],
    lista: ["Prefeituras e secretarias de saúde.", "Hospitais.", "Escolas e creches.", "Academias.", "Hotéis.", "Indústrias.", "Empresas."],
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

function ItemAnalise({ item, i }: { item: (typeof ANALISE)[number]; i: number }) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  const incluso = item.escopo === "projeto";
  return (
    <li className="border-b border-white/15">
      <h3>
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls={`${id}-painel`}
          onClick={() => setAberto((a) => !a)}
          className="group flex w-full items-start gap-4 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:items-center sm:gap-6 sm:py-6"
        >
          <span className="pt-1 font-mono text-xs text-white/45 sm:pt-0">{dois(i + 1)}</span>
          <span className="flex-1">
            <span className="block font-display text-xl font-light leading-snug tracking-tight sm:text-2xl">{item.titulo}</span>
            <span className={`mt-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] ${incluso ? "text-white/80" : "text-white/45"}`}>
              {ESCOPO[item.escopo]}
            </span>
          </span>
          <Plus
            className={`mt-1 size-5 shrink-0 text-white/60 transition-transform duration-300 group-hover:text-white motion-reduce:transition-none sm:mt-0 ${aberto ? "rotate-45" : ""}`}
            aria-hidden="true"
          />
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
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 gap-8 pb-8 sm:pl-[3.25rem] md:grid-cols-2 md:gap-12">
              <div>
                <p className={`${ROTULO} text-white/50`}>O que identificamos</p>
                {item.identificamos.map((t) => (
                  <p key={t} className="mt-3 text-[15px] leading-relaxed text-white/75">
                    {t}
                  </p>
                ))}
                {item.lista && <Lista itens={item.lista} tone="dark" className="mt-3" />}
              </div>
              <div>
                <p className={`${ROTULO} text-white/50`}>Direcionamento estratégico</p>
                <Lista itens={item.direcionamento} tone="dark" className="mt-3" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Analise() {
  return (
    <section id="analise" className={ESCURO}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="04">Análise de marketing | {CFG.cliente.empresa}</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={`${H2} mt-6`}>Nossa análise sobre a {CFG.cliente.empresa}.</h2>
          <p className="mt-4 text-base text-white/60 sm:text-lg">Diagnóstico e direcionamentos a partir da nossa reunião.</p>
        </Reveal>

        <ol className="mt-10 border-t border-white/15 lg:mt-12">
          {ANALISE.map((item, i) => (
            <ItemAnalise key={item.titulo} item={item} i={i} />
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
