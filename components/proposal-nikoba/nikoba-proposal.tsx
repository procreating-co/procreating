"use client";

import { useState, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import { ProcreatingMark } from "@/components/dashboard/procreating-mark";

/**
 * `/proposta/nikoba` — Projeto Audiovisual da Procreating Co. para o Nikō Bā (Parte I).
 *
 * Conteúdo e vídeos: adaptação da apresentação do cliente (Canva "Projeto Audiovisual | Nikō
 * Ba"). Design/estrutura editorial: documento "NIKŌ BĀ · Parte I" (capa monumental, seções
 * numeradas, tipografia display + rótulos mono, alternância preto/claro) — a mesma linguagem das
 * outras propostas da Procreating (`urbancompany`, `formaturasv`): barra de progresso, `Reveal`
 * no scroll e player de vídeo inline com reprodução rápida.
 *
 * Os vídeos da seção "Referências Audiovisuais" são o REPERTÓRIO ENCAMINHADO (referências de
 * inspiração, imagens ilustrativas — não são registros do Nikō Bā), hospedados em
 * `public/videos/nikoba/` e servidos pela própria aplicação. Página one-off, não indexável.
 */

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
 * Referências audiovisuais — repertório encaminhado, agrupado pelas três frentes. São
 * referências de inspiração (imagens ilustrativas), hospedadas localmente em `public/videos`.
 */
const REFERENCIAS: { grupo: string; clips: { src: string; label: string }[] }[] = [
  {
    grupo: "01 · Almoço",
    clips: [{ src: "/videos/nikoba/ref-almoco-fachada.mp4", label: "Luz natural · a casa ao ar livre" }],
  },
  {
    grupo: "02 · A Casa",
    clips: [
      { src: "/videos/nikoba/ref-casa-cadeiras.mp4", label: "Detalhes, superfícies e atmosfera" },
      { src: "/videos/nikoba/ref-casa-cozinha.mp4", label: "O calor dos bastidores" },
    ],
  },
  {
    grupo: "03 · O Cardápio",
    clips: [
      { src: "/videos/nikoba/ref-cardapio-preparo.mp4", label: "O preparo, antes do prato" },
      { src: "/videos/nikoba/ref-cardapio-drink.mp4", label: "Os drinks em detalhe" },
    ],
  },
];

/** Organização por ambientes (PDF · Planejamento da captação). */
const AMBIENTES = [
  "Ambientes da casa",
  "Área destinada ao almoço",
  "Área de preparação dos pratos",
  "Área de apresentação dos produtos",
  "Bar e captação dos drinks",
];

/** Mapa de ação — próximos passos (PDF · seção 09·10). */
const PROXIMOS_PASSOS = [
  "Escolher a data da captação",
  "Definir horário de término",
  "Validar as referências audiovisuais",
  "Definir quantidade e perfil dos modelos",
  "Definir figurinos e acessórios",
  "Selecionar os pratos do almoço",
  "Selecionar os demais pratos",
  "Selecionar os drinks",
  "Confirmar a participação dos profissionais",
  "Alinhar o funcionamento da casa",
  "Confirmar responsáveis pelo acompanhamento da produção",
  "Aprovar o planejamento final",
];

/**
 * Tile de referência (formato retrato, como as cartelas do repertório no documento). Primeiro
 * frame como capa + play; ao clicar, toca inline com controles e som. Reprodução rápida:
 * `preload="metadata"` e capa via `#t=0.5`, sem download do vídeo inteiro antes do play.
 */
function RefVideo({ src, label }: { src: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-white/10 bg-[#0c0c0c]">
      <video
        src={playing ? src : `${src}#t=0.5`}
        className={`absolute inset-0 h-full w-full ${playing ? "object-contain" : "object-cover"}`}
        preload="metadata"
        playsInline
        controls={playing}
        autoPlay={playing}
      />
      {!playing && (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Reproduzir referência: ${label}`}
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
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
              Projeto Audiovisual
            </span>
          </Reveal>
          <Reveal delay={0.12}>
            <h1 className="mt-6 font-display text-[clamp(3.5rem,16vw,13rem)] font-light leading-[0.9] tracking-tight">
              Nikō Bā
            </h1>
          </Reveal>
          <Reveal delay={0.28} className="mt-10 flex items-center gap-3 text-white/40">
            <span className="h-px w-8 bg-white/30" />
            <span className="font-mono text-[11px] uppercase tracking-[0.25em]">Role para ver o projeto</span>
          </Reveal>
        </div>
        <Reveal delay={0.2} className="mx-auto mt-16 flex w-full max-w-[1400px] items-center justify-between border-t border-white/12 pt-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Parte I — Dezembro de 2026</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Procreating Co.</span>
        </Reveal>
      </section>

      {/* ───────────────── 01 · PROPOSTA DE CAPTAÇÃO (preto) ───────────────── */}
      <section className="bg-black px-6 py-24 lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">01 · Proposta de captação</span>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-8 max-w-5xl font-display text-[clamp(2rem,5.5vw,4.5rem)] font-light leading-[1.02] tracking-tight">
              Uma captação audiovisual onde gravaremos o máximo de material inspirado nas referências escolhidas.
            </h2>
          </Reveal>

          <div className="mt-16 grid gap-10 border-t border-white/12 pt-14 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-16 lg:mt-20 lg:pt-20">
            <Reveal>
              <span className="block font-display text-[clamp(6rem,18vw,13rem)] font-light leading-[0.8] tracking-tight text-white/90">
                3
              </span>
            </Reveal>
            <Reveal delay={0.08} className="flex flex-col justify-center">
              <p className="max-w-xl text-lg leading-relaxed text-white/70 sm:text-xl">
                A partir desse material, serão selecionados <span className="text-white">três vídeos</span> para divulgação
                e postagens, além da construção de um acervo audiovisual para futuras produções.
              </p>
              <p className="mt-8 max-w-xl font-mono text-[11px] uppercase leading-relaxed tracking-[0.2em] text-white/40">
                Seleção · os vídeos finais não partem de roteiros definidos previamente. A captação é uma exploração
                ampla de ambientes, produtos e situações; os melhores momentos definem as peças.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────── 02 · FRENTES DE CAPTAÇÃO (claro) ───────────────── */}
      <section className="bg-[#f4f3f1] px-6 py-24 text-[#0a0a0a] lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-black/40">02 · Frentes de captação</span>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-8 max-w-3xl font-display text-[clamp(2rem,5.5vw,4.25rem)] font-light leading-[1.02] tracking-tight">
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
            <Reveal delay={0.1}>
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-black/45">
                Os drinks integram o planejamento da captação e a seleção de produtos.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────── 03 · REFERÊNCIAS AUDIOVISUAIS (preto, cinematográfico) ───────────────── */}
      <section className="bg-black px-6 py-24 lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">03 · Referências audiovisuais</span>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-8 font-display text-[clamp(2rem,6vw,4.5rem)] font-light leading-[1] tracking-tight">
              Repertório encaminhado.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/50 sm:text-lg">
              As referências que orientam a direção visual da captação, organizadas pelas três frentes. Cada cartela
              reproduz o vídeo correspondente.
            </p>
          </Reveal>

          <div className="mt-12 flex flex-col gap-14 lg:mt-16 lg:gap-20">
            {REFERENCIAS.map((grupo, gi) => (
              <div key={grupo.grupo}>
                <Reveal>
                  <div className="flex items-center gap-3 border-b border-white/12 pb-4">
                    <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/55">{grupo.grupo}</span>
                  </div>
                </Reveal>
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
                  {grupo.clips.map((clip, ci) => (
                    <Reveal key={clip.src} delay={ci * 0.07 + gi * 0.02}>
                      <RefVideo src={clip.src} label={clip.label} />
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <Reveal delay={0.1}>
            <p className="mt-12 font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/35">
              Imagens ilustrativas · referências encaminhadas para inspiração. Não são registros do Nikō Bā.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── 04 · PLANEJAMENTO DA CAPTAÇÃO (claro) ───────────────── */}
      <section className="bg-[#f4f3f1] px-6 py-24 text-[#0a0a0a] lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-black/40">04 · Planejamento da captação</span>
          </Reveal>
          <Reveal delay={0.06}>
            <span className="mt-8 block font-mono text-xs uppercase tracking-[0.25em] text-black/45">Disponibilidade de datas</span>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 font-display text-[clamp(2.25rem,9vw,7rem)] font-light leading-[0.98] tracking-tight">
              07/12/2026
              <span className="px-3 text-black/40">a</span>
              14/12/2026
            </p>
          </Reveal>

          <div className="mt-16 grid gap-10 border-t border-black/12 pt-14 lg:mt-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 lg:pt-20">
            <Reveal>
              <h3 className="font-display text-[clamp(1.75rem,4vw,3rem)] font-light leading-[1.05] tracking-tight">
                Organização
                <br />
                por ambientes.
              </h3>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-black/55">
                Sequência preliminar, ajustada conforme a operação da casa durante a captação.
              </p>
            </Reveal>

            <div className="flex flex-col">
              {AMBIENTES.map((amb, i) => (
                <Reveal key={amb} delay={i * 0.05}>
                  <div className="flex items-baseline gap-5 border-b border-black/10 py-5">
                    <span className="font-mono text-xs tracking-[0.2em] text-black/40">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-xl font-light tracking-tight sm:text-2xl">{amb}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── 05 · MAPA DE AÇÃO · PRÓXIMOS PASSOS (preto) ───────────────── */}
      <section className="bg-black px-6 py-24 lg:px-12 lg:py-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">05 · Mapa de ação</span>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-8 font-display text-[clamp(2rem,6vw,4.5rem)] font-light leading-[1] tracking-tight">
              Próximos passos.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/50 sm:text-lg">
              O caminho até a captação. Cada etapa validada em conjunto garante que o material final traduza a identidade
              do Nikō Bā.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-x-16 gap-y-0 lg:mt-16 lg:grid-cols-2">
            {PROXIMOS_PASSOS.map((passo, i) => (
              <Reveal key={passo} delay={(i % 2) * 0.05}>
                <div className="flex items-baseline gap-5 border-t border-white/12 py-5 lg:py-6">
                  <span className="font-mono text-xs tracking-[0.2em] text-white/40">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-lg text-white/80 sm:text-xl">{passo}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── ENCERRAMENTO (preto) ───────────────── */}
      <section className="bg-black px-6 pb-16 pt-24 lg:px-12 lg:pb-20 lg:pt-36">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <h2 className="font-display text-[clamp(2.25rem,7vw,5.5rem)] font-light leading-[1.02] tracking-tight">
              Antes de virar prato,
              <br />
              é um gesto. Uma casa.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/55 sm:text-xl">
              A Procreating Co. transforma a atmosfera, os detalhes e a gastronomia do Nikō Bā em um acervo audiovisual
              à altura da casa. Será um prazer construir essa primeira captação juntos.
            </p>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-10 font-display text-2xl font-light tracking-tight text-white/80 sm:text-3xl">Procreating Co.</p>
          </Reveal>
        </div>
      </section>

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
