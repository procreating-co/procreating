"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clapperboard, Copy } from "lucide-react";
import type { PosterSlop, TileComparacao } from "./data";
import { Reveal, SectionLabel, useProposta } from "./primitives";

/**
 * 01 · Posicionamento — dois perfis FICTÍCIOS (nunca o perfil real do prospect).
 * O perfil A é 100% "AI slop" (imagens de IA de domínio público + pôsteres genéricos).
 * Microinteração: tocar/passar sobre um quadro destaca o par correspondente no outro perfil.
 */

/**
 * Pôster "feito no automático" sobre a imagem de IA: as fórmulas que todo mundo usa —
 * dourado com brilhos, neon de promoção, "bom dia" com emoji, e o texto com erros típico de IA.
 */
function Poster({ p }: { p: PosterSlop }) {
  const t = "text-[clamp(0.6rem,2.4vw,1.45rem)]";
  const sub = "text-[clamp(0.38rem,1.25vw,0.78rem)]";
  if (p.estilo === "dourado")
    return (
      <span className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-[#2a0845]/95 via-[#6441a5]/40 to-transparent p-[6%] text-center">
        <span className={`${t} bg-gradient-to-b from-[#fff6c8] via-[#f5c542] to-[#b8860b] bg-clip-text font-serif font-bold italic leading-none text-transparent drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]`}>
          {p.titulo}
        </span>
        {p.sub && <span className={`${sub} mt-[4%] font-semibold leading-tight text-white`}>{p.sub}</span>}
        <span className={`${sub} mt-[6%] rounded-full bg-gradient-to-r from-[#ff512f] to-[#dd2476] px-[8%] py-[2%] font-black uppercase text-white shadow-[0_2px_8px_rgba(221,36,118,0.7)]`}>
          Peça já 📲
        </span>
      </span>
    );
  if (p.estilo === "neon")
    return (
      <span className="absolute inset-0 flex flex-col items-center justify-start bg-gradient-to-b from-black/70 to-transparent p-[6%] text-center">
        <span
          className={`${t} font-black uppercase leading-none text-[#ff2bd6]`}
          style={{ fontFamily: "Impact, 'Arial Black', sans-serif", textShadow: "0 0 6px #ff2bd6, 0 0 14px #ff2bd6, 2px 2px 0 #00f0ff" }}
        >
          {p.titulo}
        </span>
        {p.sub && (
          <span className={`${sub} mt-[5%] -rotate-6 bg-[#ffe600] px-[6%] py-[1%] font-black text-[#d90429]`} style={{ fontFamily: "Impact, 'Arial Black', sans-serif" }}>
            {p.sub}
          </span>
        )}
      </span>
    );
  if (p.estilo === "bomdia")
    return (
      <span className="absolute inset-0 flex flex-col items-center justify-center bg-[#ff9ec7]/20 p-[6%] text-center">
        <span className={`${t} leading-none text-white`} style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive", textShadow: "0 2px 0 #c2185b, 0 0 10px rgba(0,0,0,0.6)" }}>
          {p.titulo}
        </span>
        {p.sub && <span className={`${sub} mt-[5%] font-semibold leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]`}>{p.sub}</span>}
      </span>
    );
  return (
    <span className="absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-black/80 to-transparent px-[6%] pb-[7%] pt-[20%] text-center">
      <span className={`${t} font-black uppercase leading-none tracking-wide text-[#ffd84d] [text-shadow:0_3px_0_#a0522d,0_0_12px_rgba(255,170,0,0.8)]`}>{p.titulo}</span>
      {p.sub && <span className={`${sub} mt-[4%] font-serif italic text-white`}>{p.sub}</span>}
    </span>
  );
}

function Perfil({
  lado,
  tiles,
  ativo,
  setAtivo,
}: {
  lado: "amador" | "profissional";
  tiles: TileComparacao[];
  ativo: number | null;
  setAtivo: (i: number | null) => void;
}) {
  const pro = lado === "profissional";
  return (
    <div className="min-w-0">
      <p className={`min-h-[2.6em] font-mono text-[9px] uppercase leading-[1.3] tracking-[0.2em] sm:min-h-0 sm:text-[11px] sm:tracking-[0.24em] ${pro ? "text-white" : "text-white/55"}`}>
        {pro ? "Posicionamento profissional" : "Feito por IA, no automático"}
      </p>
      <div className="mt-3 bg-white text-black sm:mt-4">
        {/* Cabeçalho mínimo de perfil — fictício, sem métricas. */}
        <div className="flex items-center gap-2 px-2 py-2 sm:gap-3 sm:px-4 sm:py-3">
          <span
            className={`size-6 shrink-0 rounded-full sm:size-9 ${pro ? "bg-[#0a0a0a]" : "bg-[conic-gradient(from_200deg,#ff2bd6,#f5c542,#00f0ff,#6441a5,#ff2bd6)]"}`}
            aria-hidden="true"
          />
          <span className="truncate text-[10px] font-semibold sm:text-sm">{pro ? "perfil.b" : "perfil.a"}</span>
        </div>
        <ul className="grid grid-cols-3 gap-[2px]">
          {tiles.map((t, i) => {
            const on = ativo === i;
            const apagado = ativo !== null && !on;
            return (
              <motion.li
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: "-15%" }}
                transition={{ duration: 0.5, delay: (pro ? 0.6 : 0) + i * 0.07 }}
              >
                <button
                  type="button"
                  onMouseEnter={() => setAtivo(i)}
                  onMouseLeave={() => setAtivo(null)}
                  onFocus={() => setAtivo(i)}
                  onBlur={() => setAtivo(null)}
                  onClick={() => setAtivo(on ? null : i)}
                  aria-pressed={on}
                  aria-label={`${pro ? "Perfil profissional" : "Perfil amador"}, publicação ${i + 1}: ${t.midia.alt}${t.poster ? `, com o texto "${t.poster.titulo}"` : ""}`}
                  className={`relative block aspect-[3/4] w-full overflow-hidden bg-black/5 transition-opacity duration-300 ${apagado ? "opacity-30" : "opacity-100"} ${
                    on ? "outline outline-2 -outline-offset-2 outline-[#0a0a0a]" : ""
                  }`}
                >
                  <Image src={t.midia.src} alt="" fill sizes="(min-width: 1024px) 200px, 17vw" className="object-cover" />
                  {t.poster && <Poster p={t.poster} />}
                  {t.formato && t.formato !== "foto" && (
                    <span className="absolute right-1 top-1 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                      {t.formato === "reel" ? <Clapperboard className="size-2.5 sm:size-4" /> : <Copy className="size-2.5 -scale-x-100 sm:size-4" />}
                    </span>
                  )}
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
      <p className={`mt-4 font-display text-[clamp(0.85rem,2.4vw,1.6rem)] font-light leading-snug tracking-tight ${pro ? "text-white" : "text-white/50"}`}>
        {pro ? "Identidade. Consistência. Percepção de valor." : "Genérico. Artificial. Igual a todo mundo."}
      </p>
    </div>
  );
}

export function Posicionamento() {
  const { proposta } = useProposta();
  const [ativo, setAtivo] = useState<number | null>(null);
  const { amador, profissional } = proposta.comparacao;

  return (
    <section id="posicionamento" className="bg-black px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <SectionLabel n="01">Posicionamento</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[16ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            Qual desses restaurantes desperta mais vontade de conhecer?
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-8 lg:mt-20 lg:gap-20">
          <Perfil lado="amador" tiles={amador} ativo={ativo} setAtivo={setAtivo} />
          <Perfil lado="profissional" tiles={profissional} ativo={ativo} setAtivo={setAtivo} />
        </div>

        <p className="mt-6 min-h-[1.5em] font-mono text-[10px] uppercase tracking-[0.2em] text-white/55" aria-live="polite">
          {ativo === null ? "Toque em uma publicação para comparar" : "Mesmo espaço no feed. Outra presença."}
        </p>

        <Reveal className="mt-16 lg:mt-24">
          <p className="max-w-[20ch] font-display text-[clamp(1.9rem,4.6vw,4rem)] font-light leading-[1.05] tracking-tight lg:ml-auto lg:text-right">
            A mesma qualidade. Duas formas de apresentá-la.
          </p>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 lg:text-right">
            Perfis fictícios · Perfil A: imagens geradas por IA (Wikimedia Commons, domínio público)
          </p>
        </Reveal>
      </div>
    </section>
  );
}
