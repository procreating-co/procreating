"use client";

import { useId, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Pin, Play, Plus } from "lucide-react";
import { REFERENCIAS, type Estudo, type RefId } from "./estudos";
import { pad2, type Video } from "./data";
import { Reveal, SectionLabel, useProposta } from "./primitives";

/**
 * Camada personalizada das prospecções (`proposta.estudo`): 01 posicionamento digital,
 * 02 o que queremos produzir (com as referências reais da Procreating) e a análise de
 * oportunidades. Só renderiza quando a proposta tem estudo.
 */

const PX = "px-5 sm:px-8 lg:px-12";
const WRAP = "mx-auto w-full max-w-[1400px]";
const MONO = "font-mono text-[11px] uppercase tracking-[0.22em]";
const EASE = [0.22, 1, 0.36, 1] as const;

/** "o Le Bistrot" → "do Le Bistrot"; "a La Ragazza" → "da La Ragazza". */
export const de = (s: string) => (s.startsWith("o ") ? `do ${s.slice(2)}` : s.startsWith("a ") ? `da ${s.slice(2)}` : `de ${s}`);
/** "o Le Bistrot" → "no Le Bistrot". */
export const em = (s: string) => (s.startsWith("o ") ? `no ${s.slice(2)}` : s.startsWith("a ") ? `na ${s.slice(2)}` : `em ${s}`);
/** Sem artigo: "o Le Bistrot" → "Le Bistrot". */
const semArtigo = (s: string) => s.replace(/^(o|a) /, "");

function useEstudo(): { estudo: Estudo; nome: string; frase: string } {
  const { proposta } = useProposta();
  if (!proposta.estudo) throw new Error("Proposta sem estudo");
  return { estudo: proposta.estudo, nome: proposta.nome, frase: proposta.nomeEmFrase };
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 01 · Posicionamento digital
// ────────────────────────────────────────────────────────────────────────────────────────────

function Monograma({ texto, className = "" }: { texto: string; className?: string }) {
  const ini = texto
    .replace(/[^A-Za-zÀ-ÿ' ]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.replace(/^L'/, "")[0])
    .join("");
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-[#0a0a0a] font-display font-light text-white ${className}`} aria-hidden="true">
      {ini}
    </span>
  );
}

/** Celular com o perfil conceitual: bio sugerida, destaques, 3 fixados e o feed. */
function PerfilConceito() {
  const { estudo, nome } = useEstudo();
  const usuario = estudo.instagram ?? nome;
  return (
    <figure className="mx-auto w-full max-w-[360px]">
      <div className="overflow-hidden rounded-[2.4rem] border-[7px] border-[#0a0a0a] bg-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between px-5 pb-2 pt-3 text-[11px] font-semibold text-black">
          <span>9:41</span>
          <span className="truncate px-2">{estudo.instagram ? `@${usuario}` : usuario}</span>
          <span className="w-6" />
        </div>
        <div className="px-4 pb-3">
          <div className="flex items-center gap-4">
            <Monograma texto={estudo.rotulo} className="size-16 text-xl" />
            <p className="min-w-0 font-display text-[17px] font-light leading-tight tracking-tight text-black">{nome}</p>
          </div>
          <div className="mt-3 space-y-0.5 text-[12px] leading-snug text-black/85">
            {estudo.bio.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <ul className="mt-4 flex gap-3 overflow-hidden" aria-label="Destaques sugeridos">
            {estudo.destaques.slice(0, 5).map((d, i) => (
              <li key={d} className="flex w-[52px] shrink-0 flex-col items-center gap-1">
                <span className="relative size-[52px] overflow-hidden rounded-full border border-black/15 p-[2px]">
                  <span className="relative block size-full overflow-hidden rounded-full">
                    <Image src={estudo.conceito[(i + 3) % estudo.conceito.length].src} alt="" fill sizes="52px" className="object-cover grayscale-[35%]" />
                  </span>
                </span>
                <span className="w-full truncate text-center text-[9px] text-black/75">{d}</span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid grid-cols-3 gap-px bg-white">
          {estudo.conceito.slice(0, 9).map((m, i) => (
            <li key={m.src + i} className="relative aspect-[3/4] overflow-hidden bg-black/5">
              <Image src={m.src} alt={m.alt} fill sizes="120px" className="object-cover" />
              {i < 3 && (
                <>
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" aria-hidden="true" />
                  <Pin className="absolute right-1.5 top-1.5 size-3 rotate-45 fill-white text-white" aria-hidden="true" />
                  <span className="absolute inset-x-1.5 bottom-1.5 font-display text-[10px] leading-tight text-white">{estudo.fixados[i].titulo}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-4 text-center font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-black/50">
        Conceito de posicionamento visual
        <span className="mt-1 block normal-case tracking-normal text-black/45">
          Imagens ilustrativas de produções da Procreating — não são do {nome}.
        </span>
      </figcaption>
    </figure>
  );
}

export function EstudoPerfil() {
  const { estudo, nome, frase } = useEstudo();
  const p = estudo.perfil;
  return (
    <section id="estudo" className={`scroll-mt-4 bg-[#f4f3f1] ${PX} py-20 text-[#0a0a0a] lg:py-32`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="01" tone="light">
            Posicionamento digital
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[18ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            O que mudaríamos na comunicação {de(frase)}?
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className={`mt-6 ${MONO} text-black/55`}>
            {estudo.segmento} · {estudo.local}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          {/* Perfil atual */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="flex items-baseline justify-between gap-4 border-b border-black pb-3">
                <p className={`${MONO} text-black`}>Perfil atual</p>
                <p className="truncate font-mono text-[11px] text-black/55">{estudo.instagram ? `@${estudo.instagram}` : "Leitura pública"}</p>
              </div>
            </Reveal>

            {p.dados.length > 0 && (
              <Reveal delay={0.04}>
                <ul className="mt-6 flex gap-10">
                  {p.dados.map((d) => (
                    <li key={d.rotulo}>
                      <p className="font-display text-[clamp(2.4rem,5vw,3.5rem)] font-light leading-none tracking-tight tabular-nums">{d.valor}</p>
                      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">{d.rotulo}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal delay={0.06}>
              <p className="mt-7 max-w-[60ch] text-[17px] leading-relaxed text-black/75">{p.leitura}</p>
            </Reveal>

            {p.destaquesAtuais.length > 0 && (
              <Reveal delay={0.08}>
                <p className={`mt-8 ${MONO} text-black/50`}>Destaques hoje</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {p.destaquesAtuais.map((d) => (
                    <li key={d} className="border border-black/20 px-2.5 py-1 text-[13px] text-black/70">
                      {d}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              <Reveal delay={0.04}>
                <p className={`${MONO} text-black/50`}>O que já funciona</p>
                <ul className="mt-4 space-y-2.5">
                  {p.jaFunciona.map((x) => (
                    <li key={x} className="flex gap-3 text-[15px] leading-snug text-black/80">
                      <span className="mt-[0.6em] h-px w-3 shrink-0 bg-black/40" aria-hidden="true" />
                      {x}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.08}>
                <p className={`${MONO} text-black/50`}>O que podemos desenvolver</p>
                <ol className="mt-4 space-y-2.5">
                  {p.desenvolver.map((x, i) => (
                    <li key={x} className="flex gap-3 text-[15px] leading-snug text-black">
                      <span className="w-5 shrink-0 pt-0.5 font-mono text-[10px] text-black/45">{pad2(i + 1)}</span>
                      {x}
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>
            <p className="mt-8 font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-black/40">
              Leitura feita a partir de informações públicas {de(frase)}, antes de qualquer conversa.
            </p>
          </div>

          {/* Proposta de posicionamento */}
          <div className="lg:col-span-5">
            <Reveal>
              <div className="flex items-baseline justify-between gap-4 border-b border-black pb-3">
                <p className={`${MONO} text-black`}>Proposta de posicionamento</p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="mt-8">
                <PerfilConceito />
              </div>
            </Reveal>
          </div>
        </div>

        {/* Sugestões práticas */}
        <div className="mt-20 border-t border-black/15 pt-12 lg:mt-28">
          <Reveal>
            <h3 className="max-w-[20ch] font-display text-[clamp(1.9rem,4vw,3.25rem)] font-light leading-[1.02] tracking-tight">
              O que mudaríamos no Instagram.
            </h3>
          </Reveal>
          <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-4">
              <p className={`${MONO} text-black/50`}>Biografia</p>
              <div className="mt-4 border-l-2 border-black py-1 pl-5 text-[17px] leading-relaxed">
                {estudo.bio.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-black/55">
                Em quatro linhas: a trajetória, o segmento, as ocasiões, a localização e o próximo passo.
              </p>
            </Reveal>
            <Reveal delay={0.06} className="lg:col-span-5">
              <p className={`${MONO} text-black/50`}>Publicações fixadas</p>
              <ol className="mt-4 border-t border-black/15">
                {estudo.fixados.map((f, i) => (
                  <li key={f.titulo} className="grid grid-cols-[3.5rem_1fr] gap-x-3 border-b border-black/15 py-4">
                    <span className="font-mono text-[10px] uppercase leading-5 tracking-[0.14em] text-black/45">Fixado {pad2(i + 1)}</span>
                    <div>
                      <p className="font-display text-xl font-light tracking-tight">{f.titulo}</p>
                      <p className="mt-1 text-[14px] leading-snug text-black/60">{f.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-sm leading-relaxed text-black/55">
                Quem chega ao perfil entende, em três vídeos, as principais dimensões {de(frase)}.
              </p>
            </Reveal>
            <Reveal delay={0.12} className="lg:col-span-3">
              <p className={`${MONO} text-black/50`}>Destaques</p>
              <ol className="mt-4 space-y-2">
                {estudo.destaques.map((d, i) => (
                  <li key={d} className="flex items-baseline gap-3 text-[17px]">
                    <span className="font-mono text-[10px] text-black/45">{pad2(i + 1)}</span>
                    {d}
                  </li>
                ))}
              </ol>
              {estudo.notaDestaques && <p className="mt-4 text-sm leading-relaxed text-black/55">{estudo.notaDestaques}</p>}
              <p className="mt-3 text-sm leading-relaxed text-black/55">Sem alteração de logotipo: a identidade existente é respeitada.</p>
            </Reveal>
          </div>
        </div>
        <p className="sr-only">Estudo preparado para {semArtigo(frase)}.</p>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// 02 · O que queremos produzir
// ────────────────────────────────────────────────────────────────────────────────────────────

function Chips({ itens, tone = "dark" }: { itens: string[]; tone?: "dark" | "light" }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {itens.map((x) => (
        <li
          key={x}
          className={`border px-2.5 py-1 text-[13px] ${tone === "dark" ? "border-white/20 text-white/75" : "border-black/20 text-black/70"}`}
        >
          {x}
        </li>
      ))}
    </ul>
  );
}

function Acordeao({
  n,
  titulo,
  sub,
  tone,
  aberto,
  alternar,
  children,
}: {
  n: string;
  titulo: string;
  sub?: string;
  tone: "dark" | "light";
  aberto: boolean;
  alternar: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const escuro = tone === "dark";
  return (
    <li className={`border-b ${escuro ? "border-white/15" : "border-black/15"}`}>
      <h3>
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls={id}
          onClick={alternar}
          className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 py-6 text-left sm:grid-cols-[4rem_1fr_auto] sm:py-8"
        >
          <span className={`font-mono text-[11px] ${escuro ? "text-white/45" : "text-black/45"}`}>{n}</span>
          <span>
            <span className="block font-display text-[clamp(1.5rem,3.2vw,2.5rem)] font-light leading-[1.05] tracking-tight">{titulo}</span>
            {sub && <span className={`mt-1.5 block text-[15px] italic ${escuro ? "text-white/55" : "text-black/55"}`}>{sub}</span>}
          </span>
          <span
            className={`flex size-11 items-center justify-center rounded-full border transition-colors ${
              escuro ? "border-white/25 group-hover:border-white" : "border-black/25 group-hover:border-black"
            }`}
          >
            <Plus className={`size-4 transition-transform duration-300 ${aberto ? "rotate-45" : ""}`} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div
            id={id}
            role="region"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-10 sm:pl-[4.75rem]">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function BotaoPlay({ video, rotulo, grande = false }: { video: Video; rotulo: string; grande?: boolean }) {
  const { abrirVideo } = useProposta();
  return (
    <button
      type="button"
      onClick={() => abrirVideo(video)}
      aria-label={`Assistir: ${rotulo}`}
      className={`group relative block w-full overflow-hidden bg-black ${video.formato === "vertical" ? "aspect-[9/16]" : "aspect-video"}`}
    >
      <Image
        src={video.poster}
        alt=""
        fill
        sizes={grande ? "(min-width: 1024px) 1400px, 100vw" : "(min-width: 1024px) 700px, 100vw"}
        className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10" aria-hidden="true" />
      <span
        className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/30 text-white backdrop-blur-sm transition-transform group-hover:scale-105 ${
          grande ? "size-20 sm:size-24" : "size-16"
        }`}
        aria-hidden="true"
      >
        <Play className="size-6 translate-x-[2px] fill-white" />
      </span>
      <span className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/85">Assistir com som</span>
    </button>
  );
}

function Referencia({ id, numeroFormato }: { id: RefId; numeroFormato: number | null }) {
  const { frase } = useEstudo();
  const r = REFERENCIAS[id];
  if (!r.video) return null;
  const video = r.video;

  if (id === "provocateur") {
    return (
      <Reveal>
        <div className="border-t border-white/15 pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className={`${MONO} text-white/55`}>{r.rotulo}{numeroFormato ? ` · formato ${pad2(numeroFormato)}` : ""}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">{r.formatoRef}</p>
          </div>
          <h3 className="mt-6 font-display text-[clamp(2rem,4.6vw,3.75rem)] font-light leading-[1] tracking-tight">
            Referência de produção audiovisual.
          </h3>
          <p className="mt-3 text-lg text-white/70">{r.nome}</p>
          <div className="mt-8">
            <BotaoPlay video={video} rotulo={r.nome} grande />
          </div>
          <p className="mt-6 max-w-[62ch] text-[17px] leading-relaxed text-white/70">
            Uma referência da linguagem cinematográfica que queremos aplicar à comunicação {de(frase)}, valorizando a gastronomia, a
            atmosfera, os detalhes e a experiência proporcionada pela casa.
          </p>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <div className="grid gap-8 border-t border-white/15 pt-10 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="lg:col-span-7">
          <BotaoPlay video={video} rotulo={r.nome} />
        </div>
        <div className="lg:col-span-5">
          <p className={`${MONO} text-white/55`}>{r.rotulo}{numeroFormato ? ` · formato ${pad2(numeroFormato)}` : ""}</p>
          <p className="mt-5 font-display text-[clamp(1.6rem,3vw,2.4rem)] font-light leading-[1.08] tracking-tight">
            É dessa maneira que queremos apresentar a história e a autoridade {de(frase)}.
          </p>
          <p className="mt-5 text-lg text-white/70">{r.nome}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-white/55">
            {r.formatoRef} Uma oficina mecânica contando sua história: a referência é de linguagem e de narrativa, não de segmento.
          </p>
        </div>
      </div>
    </Reveal>
  );
}

export function Formatos() {
  const { estudo, frase } = useEstudo();
  const { proposta } = useProposta();
  const [aberto, setAberto] = useState<number | null>(null);
  const numeroDe = (id: RefId) => {
    const i = estudo.formatos.findIndex((f) => f.ref === id);
    return i >= 0 ? i + 1 : null;
  };
  return (
    <section id="formatos" className={`bg-[#0a0a0a] ${PX} py-20 text-white lg:py-32`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n="02">O que queremos produzir</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[18ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            O que queremos produzir para {frase}.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
            Formatos pensados para {semArtigo(frase)} — possibilidades criativas, não produções já realizadas. O projeto contempla{" "}
            {pad2(proposta.oferta.reels)} Reels autorais; os formatos finais são definidos juntos.
          </p>
        </Reveal>

        <ol className="mt-12 border-t border-white/15 lg:mt-16">
          {estudo.formatos.map((f, i) => (
            <Acordeao
              key={f.titulo}
              n={pad2(i + 1)}
              titulo={f.titulo}
              sub={f.conceito}
              tone="dark"
              aberto={aberto === i}
              alternar={() => setAberto(aberto === i ? null : i)}
            >
              <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="space-y-5 lg:col-span-5">
                  <div>
                    <p className={`${MONO} text-white/45`}>Formato</p>
                    <p className="mt-2 text-[17px] leading-snug text-white/85">{f.formato}</p>
                  </div>
                  <div>
                    <p className={`${MONO} text-white/45`}>Objetivo</p>
                    <p className="mt-2 text-[17px] leading-snug text-white/85">{f.objetivo}</p>
                  </div>
                  {f.ref && REFERENCIAS[f.ref].video && (
                    <p className="border-l border-white/40 pl-4 text-sm leading-relaxed text-white/60">{REFERENCIAS[f.ref].formatoRef}</p>
                  )}
                </div>
                <div className="space-y-6 lg:col-span-7">
                  <div>
                    <p className={`${MONO} mb-3 text-white/45`}>Possibilidades de cenas</p>
                    <Chips itens={f.cenas} />
                  </div>
                  {f.abordagens && (
                    <div>
                      <p className={`${MONO} mb-3 text-white/45`}>Perguntas-guia</p>
                      <ul className="space-y-2">
                        {f.abordagens.map((a) => (
                          <li key={a} className="font-display text-lg font-light italic leading-snug text-white/80">
                            “{a}”
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs text-white/45">Sem falas prontas: a ideia é extrair o conhecimento de quem faz a cozinha.</p>
                    </div>
                  )}
                </div>
              </div>
            </Acordeao>
          ))}
        </ol>

        <div className="mt-16 space-y-16 lg:mt-24 lg:space-y-24">
          <Referencia id="provocateur" numeroFormato={numeroDe("provocateur")} />
          <Referencia id="pascoal" numeroFormato={numeroDe("pascoal")} />
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────────────────────────────
// Análise · Oportunidades
// ────────────────────────────────────────────────────────────────────────────────────────────

export function Oportunidades({ n = "04" }: { n?: string }) {
  const { estudo, frase } = useEstudo();
  const [aberto, setAberto] = useState<number | null>(null);
  return (
    <section id="oportunidades" className={`bg-[#f4f3f1] ${PX} py-20 text-[#0a0a0a] lg:py-32`}>
      <div className={WRAP}>
        <Reveal>
          <SectionLabel n={n} tone="light">
            Análise de marketing
          </SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[18ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            Oportunidades que identificamos {em(frase)}.
          </h2>
        </Reveal>
        <ol className="mt-12 border-t border-black/15 lg:mt-16">
          {estudo.oportunidades.map((o, i) => (
            <Acordeao key={o.titulo} n={pad2(i + 1)} titulo={o.titulo} tone="light" aberto={aberto === i} alternar={() => setAberto(aberto === i ? null : i)}>
              <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
                <div>
                  <p className={`${MONO} text-black/45`}>O que identificamos</p>
                  <p className="mt-3 text-[17px] leading-relaxed text-black/80">{o.identificamos}</p>
                </div>
                <div>
                  <p className={`${MONO} mb-3 text-black/45`}>O que queremos trabalhar</p>
                  <Chips itens={o.trabalhar} tone="light" />
                </div>
              </div>
            </Acordeao>
          ))}
        </ol>
        <p className="mt-8 max-w-3xl font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-black/45">
          A análise orienta a produção. Gestão de tráfego pago, gestão de redes sociais e desenvolvimento de site não fazem parte deste projeto.
        </p>
      </div>
    </section>
  );
}
