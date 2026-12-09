"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Clapperboard, Copy, Play, X } from "lucide-react";
import { feedPublicacoes } from "./config";
import { ROTULO_FORMATO, pad2, type Formato, type Publicacao } from "./data";
import { OrigemNota, Reveal, SectionLabel, useProposta } from "./primitives";

/**
 * 05 · Seu próximo mês — simulação ilustrativa de presença digital.
 * Feed e calendário leem a MESMA lista (`proposta.feed.publicacoes`): a capa de cada post no feed é a mesma
 * publicação que aparece no dia correspondente do calendário.
 */

const DIAS_SEMANA = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

/** Marcador de formato — forma (não só cor) para ser distinguível sem depender de cor. */
export function MarcadorFormato({ formato, className = "" }: { formato: Formato; className?: string }) {
  if (formato === "reel") return <span aria-hidden="true" className={`inline-block size-2.5 bg-current ${className}`} />;
  if (formato === "carrossel")
    return (
      <span aria-hidden="true" className={`relative inline-block size-2.5 ${className}`}>
        <span className="absolute inset-0 translate-x-[2px] -translate-y-[2px] border border-current opacity-60" />
        <span className="absolute inset-0 border border-current bg-inherit" />
      </span>
    );
  return <span aria-hidden="true" className={`inline-block size-2.5 rounded-full bg-current ${className}`} />;
}

function Legenda({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-black/60 ${className}`}>
      {(["reel", "carrossel", "foto"] as Formato[]).map((f) => (
        <li key={f} className="flex items-center gap-2">
          <MarcadorFormato formato={f} className="text-black/80" />
          {ROTULO_FORMATO[f]}
        </li>
      ))}
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="inline-block size-2.5 border border-dashed border-black/30" />
        Sem publicação
      </li>
    </ul>
  );
}

/**
 * Prévia de uma publicação: carrossel navegável, Reel reproduzível (inline, com controles) e
 * foto. Usada no calendário (inline) e no feed (dentro do modal).
 */
export function PreviaPublicacao({ pub, tone = "light" }: { pub: Publicacao; tone?: "light" | "dark" }) {
  const { proposta } = useProposta();
  const tituloFrente = (id: string) => proposta.frentes.find((f) => f.id === id)?.titulo ?? "";
  const [slide, setSlide] = useState(0);
  const [tocando, setTocando] = useState(false);
  const total = pub.imagens.length;
  const atual = pub.imagens[Math.min(slide, total - 1)];
  const dark = tone === "dark";

  return (
    <article className="flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-black">
        {pub.video && tocando ? (
          <video
            src={pub.video.src}
            poster={atual.src}
            className="absolute inset-0 h-full w-full bg-black object-contain"
            controls
            autoPlay
            playsInline
            preload="metadata"
          />
        ) : (
          <>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={atual.src}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <Image src={atual.src} alt={atual.alt} fill sizes="(min-width: 1280px) 360px, (min-width: 640px) 480px, 92vw" className="object-cover" />
              </motion.div>
            </AnimatePresence>

            {pub.video && (
              <button
                type="button"
                onClick={() => setTocando(true)}
                aria-label={`Reproduzir Reel: ${pub.titulo}`}
                className="group absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/50 via-transparent to-transparent"
              >
                <span className="flex size-14 items-center justify-center rounded-full border border-white/60 bg-black/30 text-white transition-colors group-hover:bg-black/55">
                  <Play className="size-5 translate-x-[2px]" />
                </span>
              </button>
            )}

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlide((s) => (s - 1 + total) % total)}
                  aria-label="Imagem anterior do carrossel"
                  className="absolute left-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-black transition-colors hover:bg-white"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlide((s) => (s + 1) % total)}
                  aria-label="Próxima imagem do carrossel"
                  className="absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-black transition-colors hover:bg-white"
                >
                  <ChevronRight className="size-5" />
                </button>
                <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden="true">
                  {pub.imagens.map((img, i) => (
                    <span key={img.src} className={`size-1.5 rounded-full transition-colors ${i === slide ? "bg-white" : "bg-white/45"}`} />
                  ))}
                </div>
                <span className="sr-only" aria-live="polite">
                  Imagem {slide + 1} de {total}
                </span>
              </>
            )}
          </>
        )}
      </div>

      <div className="mt-4">
        <p className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] ${dark ? "text-white/60" : "text-black/55"}`}>
          <MarcadorFormato formato={pub.formato} className={dark ? "text-white/80" : "text-black/80"} />
          Dia {pad2(pub.dia)} · {ROTULO_FORMATO[pub.formato]}
          {total > 1 && ` · ${total} imagens`}
        </p>
        <h4 className={`mt-2 font-display text-2xl font-light leading-tight tracking-tight ${dark ? "text-white" : "text-black"}`}>
          {pub.titulo}
        </h4>
        <p className={`mt-1 text-sm ${dark ? "text-white/60" : "text-black/55"}`}>Frente criativa · {tituloFrente(pub.frente)}</p>
        <OrigemNota origem={atual.origem} tone={dark ? "dark" : "light"} className="mt-3 block" />
      </div>
    </article>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Modo A — Feed
// ────────────────────────────────────────────────────────────────────────────────────────────

function Feed() {
  const { proposta } = useProposta();
  const posts = feedPublicacoes(proposta);
  const iniciais = proposta.nome.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  const [aberta, setAberta] = useState<Publicacao | null>(null);

  return (
    <div className="mx-auto w-full max-w-[600px] bg-white text-black">
      {/* Cabeçalho de perfil — sem seguidores, curtidas ou métricas (não inventamos números). */}
      <div className="flex items-center gap-4 px-4 py-5 sm:px-6">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-black/15 font-display text-lg tracking-tight sm:size-16">
          {iniciais}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{proposta.feed.usuario}</p>
          <p className="truncate text-sm text-black/75">{proposta.nome}</p>
          <p className="mt-0.5 text-sm leading-snug text-black/55">{proposta.feed.bio}</p>
        </div>
      </div>
      <ul className="grid grid-cols-3 gap-[2px]" aria-label="Grade do feed simulado">
        {posts.map((p) => (
          <li key={p.dia}>
            <button
              type="button"
              onClick={() => setAberta(p)}
              aria-label={`${ROTULO_FORMATO[p.formato]} do dia ${pad2(p.dia)}: ${p.titulo}`}
              className="group relative block aspect-[3/4] w-full overflow-hidden bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black"
            >
              <Image
                src={p.imagens[0].src}
                alt=""
                fill
                sizes="(min-width: 640px) 200px, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              {p.formato !== "foto" && (
                <span className="absolute right-1.5 top-1.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] sm:right-2 sm:top-2">
                  {p.formato === "reel" ? <Clapperboard className="size-4 sm:size-[18px]" /> : <Copy className="size-4 -scale-x-100 sm:size-[18px]" />}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Root open={!!aberta} onOpenChange={(o) => !o && setAberta(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/85 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed left-1/2 top-1/2 z-[90] max-h-[92svh] w-[calc(100vw-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-[#0a0a0a] p-4 outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <Dialog.Title className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                Simulação ilustrativa
              </Dialog.Title>
              <Dialog.Close aria-label="Fechar prévia" className="flex size-11 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            {aberta && <PreviaPublicacao key={aberta.dia} pub={aberta} tone="dark" />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Modo B — Calendário
// ────────────────────────────────────────────────────────────────────────────────────────────

function Calendario() {
  const { proposta } = useProposta();
  const PUBLICACOES = proposta.feed.publicacoes;
  const OFERTA = proposta.oferta;
  const porDia = new Map(PUBLICACOES.map((p) => [p.dia, p]));
  const [selecionado, setSelecionado] = useState<number>(PUBLICACOES[0].dia);
  const pub = porDia.get(selecionado) ?? PUBLICACOES[0];
  const dias = Array.from({ length: OFERTA.duracaoDias }, (_, i) => i + 1);
  const vazios = (7 - (OFERTA.duracaoDias % 7)) % 7;

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-10">
      <div>
        <div className="flex items-baseline justify-between gap-4 border-b border-black/12 pb-3">
          <p className="font-display text-xl font-light tracking-tight">Próximos {OFERTA.duracaoDias} dias</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/50">
            {PUBLICACOES.length} publicações
          </p>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 sm:gap-1.5" role="group" aria-label="Calendário editorial ilustrativo">
          {DIAS_SEMANA.map((d) => (
            <span key={d} className="pb-1 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-black/45">
              {d}
            </span>
          ))}
          {dias.map((dia) => {
            const p = porDia.get(dia);
            if (!p)
              return (
                <div
                  key={dia}
                  className="flex aspect-square flex-col border border-dashed border-black/15 p-1 sm:p-1.5"
                  aria-label={`Dia ${pad2(dia)}, sem publicação de feed`}
                >
                  <span className="font-mono text-[10px] text-black/35 sm:text-[11px]">{pad2(dia)}</span>
                </div>
              );
            const ativo = dia === selecionado;
            return (
              <button
                key={dia}
                type="button"
                onClick={() => setSelecionado(dia)}
                aria-pressed={ativo}
                aria-label={`Dia ${pad2(dia)}: ${ROTULO_FORMATO[p.formato]} — ${p.titulo}`}
                className={`group relative flex aspect-square flex-col justify-between overflow-hidden p-1 text-left transition-[box-shadow,transform] sm:p-1.5 ${
                  ativo ? "ring-2 ring-black ring-offset-2 ring-offset-[#f4f3f1]" : "hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
                }`}
              >
                <Image src={p.imagens[0].src} alt="" fill sizes="(min-width: 1280px) 90px, (min-width: 640px) 12vw, 13vw" className="object-cover" />
                <span className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/40" aria-hidden="true" />
                <span className="relative font-mono text-[10px] text-white sm:text-[11px]">{pad2(dia)}</span>
                <MarcadorFormato formato={p.formato} className="relative self-end bg-transparent text-white" />
              </button>
            );
          })}
          {Array.from({ length: vazios }, (_, i) => (
            <span key={`v${i}`} aria-hidden="true" />
          ))}
        </div>
        <Legenda className="mt-5" />
      </div>

      <div aria-live="polite" className="xl:pt-1">
        <PreviaPublicacao key={pub.dia} pub={pub} />
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Seção
// ────────────────────────────────────────────────────────────────────────────────────────────

type Modo = "feed" | "calendario";
const MODOS: { id: Modo; label: string }[] = [
  { id: "feed", label: "Feed" },
  { id: "calendario", label: "Calendário" },
];

export function PresencaDigital() {
  const { proposta } = useProposta();
  const OFERTA = proposta.oferta;
  const [modo, setModo] = useState<Modo>("feed");
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const prox = (i + (e.key === "ArrowRight" ? 1 : -1) + MODOS.length) % MODOS.length;
    setModo(MODOS[prox].id);
    tabs.current[prox]?.focus();
  };

  return (
    <section id="presenca" className="bg-[#f4f3f1] px-5 py-24 text-[#0a0a0a] sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto grid w-full max-w-[1400px] gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <SectionLabel n="02" tone="light">
                Seu próximo mês
              </SectionLabel>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="mt-8 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-light leading-[0.98] lg:text-[clamp(2.6rem,3.6vw,3.75rem)] tracking-tight">
                Imagine o seu restaurante assim.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-black/60 sm:text-lg">
                Uma nova identidade visual. Uma comunicação consistente. Um mês inteiro de conteúdo.
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <div role="tablist" aria-label="Modo de visualização" className="mt-10 inline-flex border border-black/15 p-1">
                {MODOS.map((m, i) => {
                  const ativo = modo === m.id;
                  return (
                    <button
                      key={m.id}
                      ref={(el) => {
                        tabs.current[i] = el;
                      }}
                      id={`${base}-tab-${m.id}`}
                      role="tab"
                      type="button"
                      aria-selected={ativo}
                      aria-controls={`${base}-painel`}
                      tabIndex={ativo ? 0 : -1}
                      onClick={() => setModo(m.id)}
                      onKeyDown={(e) => onKey(e, i)}
                      className={`min-h-11 px-5 font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
                        ativo ? "bg-[#0a0a0a] text-white" : "text-black/60 hover:text-black"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-black/55">
                {modo === "feed"
                  ? "Toque em uma publicação para ver a prévia."
                  : `${OFERTA.reels} Reels e ${OFERTA.postsCarrosseis} posts em ${OFERTA.duracaoDias} dias. Toque em um dia.`}
              </p>
              <p className="mt-6 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-black/50">
                Simulação criativa · imagens ilustrativas.
                <br />
                Não são trabalhos realizados para {proposta.nomeEmFrase}.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div id={`${base}-painel`} role="tabpanel" aria-labelledby={`${base}-tab-${modo}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={modo}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {modo === "feed" ? <Feed /> : <Calendario />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
