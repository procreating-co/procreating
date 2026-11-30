"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Check, Download, FileText, Play } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";

/**
 * `/proposta/nikoba` — Projeto Audiovisual da Procreating Co. para o Nikō Bā (Parte I).
 *
 * Conteúdo e vídeos: apresentação do cliente (Canva "Projeto Audiovisual | Nikō Ba"). Design/
 * estrutura editorial: documento "NIKŌ BĀ · Parte I". Mesma linguagem das outras propostas da
 * Procreating (`urbancompany`, `formaturasv`): barra de progresso, `Reveal` no scroll e player de
 * vídeo que abre em tela cheia com som ao clicar.
 *
 * Os vídeos da seção "Referências Audiovisuais" são o REPERTÓRIO ENCAMINHADO (referências de
 * inspiração, imagens ilustrativas — não são registros do Nikō Bā), hospedados em
 * `public/videos/nikoba/`. Página one-off, não indexável.
 */

const DATA_STORAGE_KEY = "nikoba-captacao-data";

/** Revela o conteúdo ao entrar na viewport (uma vez), com leve subida. */
function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12%" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Rótulo de seção — maior e mais visual (linha de acento + mono em caixa alta). */
function SectionLabel({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "light" }) {
  const line = tone === "dark" ? "bg-white/35" : "bg-black/35";
  const text = tone === "dark" ? "text-white/80" : "text-black/70";
  return (
    <div className="flex items-center gap-3.5">
      <span className={`h-px w-10 ${line} sm:w-14`} />
      <span className={`font-mono text-[0.8rem] uppercase tracking-[0.32em] sm:text-base sm:tracking-[0.28em] ${text}`}>
        {children}
      </span>
    </div>
  );
}

/** As três frentes de captação (Canva · slide 3). */
const FRENTES = [
  {
    n: "01",
    titulo: "Almoço no Nikō",
    desc: "Divulgar a novidade criando conteúdos que exploram a experiência de estar no Nikō durante o dia e ao ar livre.",
  },
  {
    n: "02",
    titulo: "A Casa",
    desc: "Apresentar o espaço, seus detalhes e sua atmosfera, valorizando os elementos que constroem a identidade do Nikō.",
  },
  {
    n: "03",
    titulo: "O Cardápio",
    desc: "Valorizar os pratos e os drinks da casa, explorando suas particularidades.",
  },
];

/**
 * Referências audiovisuais — repertório encaminhado (referências de inspiração, com áudio),
 * hospedadas localmente em `public/videos/nikoba`.
 */
const REFERENCIAS: { src: string; label: string }[] = [
  { src: "/videos/nikoba/ref-casa-ambiente.mp4", label: "Ambiente e atmosfera da casa" },
  { src: "/videos/nikoba/ref-casa-detalhes.mp4", label: "A casa, nos detalhes" },
  { src: "/videos/nikoba/ref-cardapio-avia.mp4", label: "O bar e os drinks" },
  { src: "/videos/nikoba/ref-almoco-fachada.mp4", label: "A casa ao ar livre" },
  { src: "/videos/nikoba/ref-cardapio-preparo.mp4", label: "O preparo dos pratos" },
  { src: "/videos/nikoba/ref-cardapio-drink.mp4", label: "Os drinks em detalhe" },
];

/** Checklist de pré-produção — visualizar e baixar (PDF em public/docs/nikoba). */
const CHECKLIST_PDF = "/docs/nikoba/checklist-captacao.pdf";

/** Janela de disponibilidade da captação (Canva/PDF · 07 a 14 de dezembro de 2026). */
const DIAS_DISPONIVEIS = [7, 8, 9, 10, 11, 12, 13, 14];
const captacaoDate = (dia: number) => new Date(2026, 11, dia, 12, 0, 0);
const weekdayShort = (dia: number) => captacaoDate(dia).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
const weekdayLong = (dia: number) => captacaoDate(dia).toLocaleDateString("pt-BR", { weekday: "long" });
const dataPorExtenso = (dia: number) => captacaoDate(dia).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

/**
 * Tile de referência (formato retrato, como as cartelas do repertório no documento). Mostra o
 * primeiro frame como capa; ao clicar, abre o vídeo em TELA CHEIA e COM SOM (reprodução rápida:
 * `preload="metadata"`, sem baixar o vídeo inteiro antes do play).
 */
function RefVideo({ src, label }: { src: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const abrir = () => {
    const v = videoRef.current;
    if (!v) return;
    setPlaying(true);
    v.muted = false;
    v.currentTime = 0;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    // Tela cheia (desktop: Fullscreen API no elemento; iOS: player nativo via webkitEnterFullscreen).
    const anyV = v as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (typeof v.requestFullscreen === "function") {
      v.requestFullscreen().catch(() => {});
    } else if (typeof anyV.webkitEnterFullscreen === "function") {
      anyV.webkitEnterFullscreen();
    }
  };

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-white/10 bg-[#0c0c0c]">
      <video
        ref={videoRef}
        src={`${src}#t=0.5`}
        className={`absolute inset-0 h-full w-full ${playing ? "object-contain" : "object-cover"}`}
        preload="metadata"
        playsInline
        controls={playing}
      />
      {!playing && (
        <button
          type="button"
          onClick={abrir}
          aria-label={`Reproduzir referência em tela cheia: ${label}`}
          className="group absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/65 via-transparent to-black/10 transition-colors hover:from-black/45"
        >
          <span className="flex size-14 items-center justify-center rounded-full border border-white/50 bg-black/30 text-white backdrop-blur-sm transition-colors group-hover:border-white group-hover:bg-black/50 sm:size-16">
            <Play className="size-5 translate-x-[2px] sm:size-6" />
          </span>
          <span className="absolute left-4 right-4 top-4 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">
            Assistir referência
          </span>
          <span className="absolute bottom-4 left-4 right-4 text-left font-mono text-[11px] uppercase leading-snug tracking-[0.18em] text-white/85">
            {label}
          </span>
        </button>
      )}
    </div>
  );
}

/** Uma etapa do mapa de ação (revela ao rolar; a próxima só aparece depois desta). */
function PassoMapa({ n, titulo, children }: { n: string; titulo: string; children?: ReactNode }) {
  return (
    <Reveal>
      <div className="border-t border-black/12 py-10 lg:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:gap-10">
          <span className="font-display text-4xl font-light leading-none text-black/35 sm:w-28 sm:text-6xl">{n}</span>
          <div className="sm:flex-1">
            <h3 className="font-display text-2xl font-light tracking-tight sm:text-3xl lg:text-4xl">{titulo}</h3>
            {children}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/**
 * Mapa de ação (seção 04). Interativo: no passo 01 o cliente escolhe a data no calendário da
 * janela de disponibilidade (07–14/dez/2026, com o dia da semana à vista). A escolha fica salva
 * (localStorage) e alimenta o passo 06 ("Captação no dia …"). A persistência é por navegador —
 * ver nota ao enviar o link.
 */
function MapaDeAcao() {
  const [diaSelecionado, setDiaSelecionado] = useState<number | null>(null);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    try {
      const salvo = window.localStorage.getItem(DATA_STORAGE_KEY);
      if (salvo && DIAS_DISPONIVEIS.includes(Number(salvo))) setDiaSelecionado(Number(salvo));
    } catch {
      /* localStorage indisponível (ex.: janela privada) — segue sem data salva. */
    }
    setHidratado(true);
  }, []);

  const escolher = (dia: number) => {
    setDiaSelecionado(dia);
    try {
      window.localStorage.setItem(DATA_STORAGE_KEY, String(dia));
    } catch {
      /* ignora falha de escrita */
    }
  };

  return (
    <section className="bg-[#f4f3f1] px-6 py-24 text-[#0a0a0a] lg:px-12 lg:py-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <SectionLabel tone="light">04 · Mapa de ação</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 font-display text-[clamp(2rem,6vw,4.5rem)] font-light leading-[1] tracking-tight">
            Próximos passos.
          </h2>
        </Reveal>

        <div className="mt-12 lg:mt-16">
          {/* 01 · Data — calendário */}
          <PassoMapa n="01" titulo="Escolher a data da captação">
            <p className="mt-3 max-w-xl text-base leading-relaxed text-black/55 sm:text-lg">
              Disponibilidade de <span className="text-black/80">07 a 14 de dezembro de 2026</span>. Escolha o dia — o
              dia da semana aparece em cada data para facilitar a análise.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-8">
              {DIAS_DISPONIVEIS.map((dia) => {
                const ativo = diaSelecionado === dia;
                return (
                  <button
                    key={dia}
                    type="button"
                    onClick={() => escolher(dia)}
                    aria-pressed={ativo}
                    className={`relative flex flex-col items-center gap-1 rounded-md border px-3 py-4 transition-colors ${
                      ativo
                        ? "border-black bg-[#0a0a0a] text-white"
                        : "border-black/15 bg-white text-[#0a0a0a] hover:border-black/40"
                    }`}
                  >
                    <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${ativo ? "text-white/60" : "text-black/45"}`}>
                      {weekdayShort(dia)}
                    </span>
                    <span className="font-display text-3xl font-light leading-none sm:text-4xl">{dia}</span>
                    <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${ativo ? "text-white/60" : "text-black/45"}`}>
                      dez
                    </span>
                    {ativo && (
                      <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-white text-[#0a0a0a]">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-5 min-h-[1.25rem] font-mono text-xs uppercase tracking-[0.2em] text-black/55">
              {hidratado && diaSelecionado
                ? `Selecionado · ${weekdayLong(diaSelecionado)}, ${dataPorExtenso(diaSelecionado)}`
                : "Nenhuma data selecionada ainda"}
            </p>
          </PassoMapa>

          <PassoMapa n="02" titulo="Assinatura de contrato">
            <p className="mt-3 max-w-xl text-base leading-relaxed text-black/55 sm:text-lg">
              Acesse a minuta{" "}
              <a
                href="/proposta/nikoba/minuta"
                className="font-medium text-black underline decoration-black/30 underline-offset-4 transition-colors hover:decoration-black"
              >
                clicando aqui
              </a>
              .
            </p>
          </PassoMapa>
          <PassoMapa n="03" titulo="Definição dos pratos e drinks">
            <p className="mt-3 max-w-xl text-base leading-relaxed text-black/55 sm:text-lg">
              Definimos juntos quais pratos e drinks serão protagonistas das gravações — garantindo que o cardápio
              apareça com destaque e fidelidade nas peças finais.
            </p>
          </PassoMapa>
          <PassoMapa n="04" titulo="Alinhar o funcionamento da casa">
            <p className="mt-3 max-w-xl text-base leading-relaxed text-black/55 sm:text-lg">
              Equipe, horários de operação e logística da casa no dia, para a captação fluir sem interferir no serviço.
            </p>
          </PassoMapa>
          <PassoMapa n="05" titulo="Alinhar possíveis modelos e atores">
            <p className="mt-3 max-w-xl text-base leading-relaxed text-black/55 sm:text-lg">
              Caso o projeto peça figuração ou elenco, o casting pode ser alinhado em conjunto com a equipe de
              audiovisual, conforme a necessidade de cada cena.
            </p>
          </PassoMapa>

          {/* 06 · Captação — reflete a data escolhida no passo 01 */}
          <PassoMapa n="06" titulo="Captação">
            <div className="mt-5">
              {hidratado && diaSelecionado ? (
                <p className="font-display text-[clamp(1.75rem,5vw,3.5rem)] font-light leading-[1.05] tracking-tight">
                  No dia {diaSelecionado} de dezembro
                  <span className="text-black/40"> · {weekdayLong(diaSelecionado)}</span>
                </p>
              ) : (
                <p className="font-display text-[clamp(1.75rem,5vw,3.5rem)] font-light leading-[1.05] tracking-tight text-black/35">
                  No dia a definir
                </p>
              )}
            </div>
          </PassoMapa>
          <div className="border-t border-black/12" />

          {/* Card de download — Checklist para Captação */}
          <div className="mt-14 lg:mt-20">
            <div className="flex flex-col gap-6 rounded-xl border border-black/15 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#0a0a0a] text-white">
                  <FileText className="size-6" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-light tracking-tight sm:text-2xl">Checklist para Captação</h3>
                  <p className="mt-1 max-w-md text-sm leading-relaxed text-black/55">
                    Visualize e baixe o checklist completo de pré-produção.
                  </p>
                </div>
              </div>

              {CHECKLIST_PDF ? (
                <div className="flex items-center gap-3">
                  <a
                    href={CHECKLIST_PDF}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-black/20 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-black transition-colors hover:border-black"
                  >
                    Visualizar
                  </a>
                  <a
                    href={CHECKLIST_PDF}
                    download
                    className="inline-flex items-center gap-2 rounded-md bg-[#0a0a0a] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-black"
                  >
                    <Download className="size-4" />
                    Baixar
                  </a>
                </div>
              ) : (
                <span className="inline-flex shrink-0 items-center rounded-md border border-dashed border-black/25 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-black/45">
                  Disponível em breve
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function NikobaProposal() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  return (
    <div className="relative bg-black font-sans text-white">
      {/* Barra de progresso de leitura */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-white/70"
      />

      {/* Marca fixa discreta */}
      <div className="pointer-events-none fixed left-5 top-5 z-40 flex items-center gap-2 text-white/70 mix-blend-difference lg:left-9 lg:top-8">
        <ProcreatingMark className="size-5" />
        <span className="text-[11px] font-medium uppercase tracking-[0.3em]">Procreating</span>
      </div>

      {/* ───────────────── CAPA ───────────────── */}
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-6 pb-20 pt-28 lg:px-12 lg:pb-28">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal delay={0.05}>
            <SectionLabel>Projeto Audiovisual</SectionLabel>
          </Reveal>
          <Reveal delay={0.12}>
            <h1 className="mt-6 font-display text-[clamp(3.5rem,16vw,13rem)] font-light leading-[0.9] tracking-tight">
              Nikō Bā
            </h1>
          </Reveal>
          <Reveal delay={0.28} className="mt-10 flex items-center gap-3 text-white/40">
            <span className="h-px w-8 bg-white/30" />
            <span className="font-mono text-[11px] uppercase tracking-[0.25em]">Role para entender</span>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── 01 · PROPOSTA DE CAPTAÇÃO (preto) ───────────────── */}
      <section className="bg-black px-6 py-24 lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <SectionLabel>01 · Proposta de captação</SectionLabel>
          </Reveal>

          <Reveal delay={0.06}>
            <h2 className="mt-12 max-w-[48rem] font-display text-[clamp(1.85rem,4.4vw,3.75rem)] font-light leading-[1.14] tracking-tight lg:mt-16">
              Uma captação audiovisual onde gravaremos o máximo de material inspirado nas referências escolhidas.
            </h2>
          </Reveal>

          <Reveal delay={0.12} className="my-14 lg:my-20">
            <span className="block h-px w-16 bg-white/25" />
          </Reveal>

          <Reveal delay={0.06}>
            <p className="max-w-[44rem] font-display text-[clamp(1.85rem,4.4vw,3.75rem)] font-light leading-[1.14] tracking-tight text-white/50 lg:ml-auto lg:text-right">
              A partir desse material, serão selecionados <span className="text-white">três vídeos</span> para divulgação
              e postagens.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── 02 · FRENTES DE CAPTAÇÃO (claro) ───────────────── */}
      <section className="bg-[#f4f3f1] px-6 py-24 text-[#0a0a0a] lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <SectionLabel tone="light">02 · Frentes de captação</SectionLabel>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-10 max-w-3xl font-display text-[clamp(2rem,5.5vw,4.25rem)] font-light leading-[1.02] tracking-tight">
              O que queremos evocar nos materiais.
            </h2>
          </Reveal>

          <div className="mt-14 lg:mt-20">
            {FRENTES.map((item, i) => (
              <Reveal key={item.n} delay={i * 0.08}>
                <div className="flex flex-col gap-3 border-t border-black/12 py-8 sm:flex-row sm:gap-10 sm:py-10 lg:py-12">
                  <span className="font-display text-4xl font-light leading-none text-black/80 sm:w-48 sm:text-6xl lg:text-7xl">{item.n}</span>
                  <div className="sm:flex-1">
                    <h3 className="font-display text-2xl font-medium tracking-tight sm:text-3xl lg:text-4xl">{item.titulo}</h3>
                    <p className="mt-3 max-w-xl text-base leading-relaxed text-black/55 sm:text-lg">{item.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <div className="border-t border-black/12" />
          </div>
        </div>
      </section>

      {/* ───────────────── 03 · REFERÊNCIAS AUDIOVISUAIS (preto, cinematográfico) ───────────────── */}
      <section className="bg-black px-6 py-24 lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <SectionLabel>03 · Referências audiovisuais</SectionLabel>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-10 font-display text-[clamp(2rem,6vw,4.5rem)] font-light leading-[1] tracking-tight">
              Repertório encaminhado.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/50 sm:text-lg">
              As referências que orientam a direção visual da captação, organizadas pelas três frentes. Cada cartela
              abre o vídeo em tela cheia, com som.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:mt-14 lg:gap-5">
            {REFERENCIAS.map((clip, i) => (
              <Reveal key={clip.src} delay={i * 0.07}>
                <RefVideo src={clip.src} label={clip.label} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <p className="mt-12 font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/35">
              Imagens ilustrativas · referências encaminhadas para inspiração. Não são registros do Nikō Bā.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── 04 · MAPA DE AÇÃO (claro, interativo) ───────────────── */}
      <MapaDeAcao />

      {/* ───────────────── RODAPÉ ───────────────── */}
      <footer className="bg-black px-6 py-16 lg:px-12 lg:py-20">
        <div className="mx-auto w-full max-w-[1400px] border-t border-white/10 pt-10">
          <Reveal>
            <a
              href="https://www.procreatingco.com/"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-3 font-display text-2xl font-light tracking-tight text-white transition-colors hover:text-white/60 sm:text-3xl"
            >
              Conheça outros trabalhos
              <ArrowUpRight className="size-6 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:size-7" />
            </a>
          </Reveal>

          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 text-white/80">
              <ProcreatingMark className="size-6" />
              <span className="text-sm font-medium uppercase tracking-[0.3em]">Procreating Co.</span>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
              Projeto Audiovisual · Nikō Bā · Parte I
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
