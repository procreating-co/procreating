"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clapperboard, Copy } from "lucide-react";
import type { TileComparacao } from "./data";
import { Reveal, SectionLabel, useProposta } from "./primitives";

/**
 * 01 · Posicionamento — dois perfis ILUSTRATIVOS (nunca o perfil real do prospect), com os mesmos
 * assuntos em cada posição da grade. O contraste está na apresentação, não na gastronomia.
 * Microinteração: tocar/passar sobre um quadro destaca o par correspondente no outro perfil.
 */

function Arte({ linhas, estilo }: { linhas: string[]; estilo: "promo" | "aviso" }) {
  const promo = estilo === "promo";
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-[0.15em] p-1 text-center leading-none ${
        promo ? "bg-[#ffd400] text-[#d90429]" : "bg-[#2e7d32] text-white"
      }`}
      style={{ fontFamily: promo ? "Impact, 'Arial Black', sans-serif" : "'Comic Sans MS', 'Chalkboard SE', cursive" }}
    >
      {linhas.map((l, i) => (
        <span key={l} className={`block ${i === 0 ? "text-[clamp(0.55rem,2.3vw,1.35rem)]" : "text-[clamp(0.45rem,1.7vw,1rem)]"} ${promo && i === 1 ? "-rotate-6" : ""}`}>
          {l}
        </span>
      ))}
    </div>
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
        Posicionamento {pro ? "profissional" : "amador"}
      </p>
      <div className="mt-3 bg-white text-black sm:mt-4">
        {/* Cabeçalho mínimo de perfil — fictício, sem métricas. */}
        <div className="flex items-center gap-2 px-2 py-2 sm:gap-3 sm:px-4 sm:py-3">
          <span className={`size-6 shrink-0 rounded-full sm:size-9 ${pro ? "bg-[#0a0a0a]" : "bg-[#ff7a00]"}`} aria-hidden="true" />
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
                  aria-label={`${pro ? "Perfil profissional" : "Perfil amador"}, publicação ${i + 1}${t.tipo === "foto" ? `: ${t.midia.alt}` : `: arte com o texto ${t.linhas.join(" ")}`}`}
                  className={`relative block aspect-[3/4] w-full overflow-hidden bg-black/5 transition-opacity duration-300 ${apagado ? "opacity-30" : "opacity-100"} ${
                    on ? "outline outline-2 -outline-offset-2 outline-[#0a0a0a]" : ""
                  }`}
                >
                  {t.tipo === "foto" ? (
                    <Image src={t.midia.src} alt="" fill sizes="(min-width: 1024px) 200px, 17vw" className="object-cover" />
                  ) : (
                    <Arte linhas={t.linhas} estilo={t.estilo} />
                  )}
                  {t.tipo === "foto" && t.formato && t.formato !== "foto" && (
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
        {pro ? "Identidade. Consistência. Percepção de valor." : "Sem estratégia. Sem identidade. Sem consistência."}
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
          {ativo === null ? "Toque em uma publicação para comparar" : "Mesmo assunto. Outra apresentação."}
        </p>

        <Reveal className="mt-16 lg:mt-24">
          <p className="max-w-[20ch] font-display text-[clamp(1.9rem,4.6vw,4rem)] font-light leading-[1.05] tracking-tight lg:ml-auto lg:text-right">
            A mesma qualidade. Duas formas de apresentá-la.
          </p>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 lg:text-right">
            Comparação ilustrativa · perfis fictícios
          </p>
        </Reveal>
      </div>
    </section>
  );
}
