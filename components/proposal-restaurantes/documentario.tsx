"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { whatsappHref } from "./config";
import { ROTULO_ORIGEM } from "./data";
import { OrigemNota, Reveal, SectionLabel, VideoMudo, WhatsappIcon, useProposta } from "./primitives";

/**
 * 03 · O primeiro passo — vídeo documental GRATUITO (porta de entrada comercial).
 * Tratamento de filme: quadro letterbox, créditos, timecodes. Sem estética de promoção/varejo.
 * É uma produção independente da proposta mensal (seção 04).
 */

const INCLUSO = [
  "Planejamento criativo",
  "Roteirização",
  "Captação audiovisual",
  "Entrevista documental",
  "Direção",
  "Edição e finalização",
  "01 vídeo documental",
];

const LEGENDAS_FRAMES = ["Entrevista", "Bastidores", "Detalhes"];
const TIMECODES = ["00:01:12:04", "00:03:47:19", "00:05:30:11"];

export function Documentario() {
  const { proposta, abrirVideo } = useProposta();
  const { referencia, frames } = proposta.documentario;
  const notaRef = ROTULO_ORIGEM[referencia.origem];

  return (
    <section id="documentario" className="bg-[#0b0a09] px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <Reveal>
          <SectionLabel n="03">O primeiro passo</SectionLabel>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-8 max-w-[18ch] font-display text-[clamp(2.2rem,5.6vw,4.75rem)] font-light leading-[1] tracking-tight">
            O que queremos fazer para {proposta.nomeEmFrase}.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 font-display text-[clamp(1.2rem,2.4vw,1.9rem)] font-light tracking-tight text-white/65">
            Nosso primeiro vídeo é por nossa conta.
          </p>
        </Reveal>

        {/* Quadro de cinema (letterbox) */}
        <Reveal className="mt-14 lg:mt-20">
          <figure>
            <button
              type="button"
              onClick={() => abrirVideo(referencia)}
              aria-label={`Assistir referência do documentário: ${referencia.titulo}`}
              className="group relative block aspect-[4/5] w-full overflow-hidden bg-black text-left sm:aspect-video lg:aspect-[2.39/1]"
            >
              <VideoMudo video={referencia} className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity duration-700 group-hover:opacity-95" />
              <span className="absolute inset-0 bg-black/35" aria-hidden="true" />
              <span className="absolute inset-x-0 top-0 h-[7%] bg-black" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 h-[7%] bg-black" aria-hidden="true" />

              <span className="absolute left-5 top-[10%] font-mono text-[10px] uppercase tracking-[0.3em] text-white/75 sm:left-8 sm:text-xs">
                Vídeo 01
              </span>
              <span className="absolute right-5 top-[10%] flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75 sm:right-8 sm:text-xs">
                <span className="flex size-9 items-center justify-center rounded-full border border-white/60 transition-colors group-hover:bg-white/15">
                  <Play className="size-3.5 translate-x-[1px]" />
                </span>
                <span className="hidden sm:inline">Assistir referência</span>
              </span>

              <span className="absolute inset-x-5 bottom-[12%] sm:inset-x-8">
                <span className="block font-display text-[clamp(2.2rem,7.5vw,6.5rem)] font-light uppercase leading-[0.9] tracking-[0.08em]">
                  O Documentário
                </span>
                <span className="mt-3 block max-w-md text-sm text-white/80 sm:text-lg">
                  A história de quem está por trás da experiência.
                </span>
                <span className="mt-4 block font-mono text-[9px] uppercase tracking-[0.28em] text-white/55 sm:text-[11px]">
                  Uma produção Procreating Co. · para {proposta.nome}
                </span>
              </span>
            </button>
            {notaRef && (
              <figcaption className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                {notaRef} · direção de linguagem
              </figcaption>
            )}
          </figure>
        </Reveal>

        {/* Valor + proposta */}
        <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-12">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/55">Investimento</p>
            <p className="mt-3 font-display text-[clamp(3.6rem,14vw,10.5rem)] font-light uppercase leading-[0.85] tracking-[0.02em]">
              Gratuito
            </p>
            <p className="mt-4 font-mono text-lg tracking-[0.12em] text-white/70 sm:text-xl">R$ 0,00</p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6 lg:col-start-7">
            <p className="text-lg leading-relaxed text-white/80 sm:text-xl">
              Queremos contar a história do seu restaurante. Sua origem, sua essência, as pessoas e tudo aquilo que torna a casa
              única.
            </p>
            <p className="mt-5 text-base leading-relaxed text-white/60">A primeira produção será inteiramente por nossa conta.</p>
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-white">Sem custo. Sem compromisso de contratação.</p>
          </Reveal>
        </div>

        {/* Frames */}
        <div className="mt-16 grid grid-cols-3 gap-2 sm:gap-4 lg:mt-24">
          {frames.slice(0, 3).map((f, i) => (
            <Reveal key={f.src} delay={i * 0.08}>
              <figure>
                <div className="relative aspect-video overflow-hidden bg-black">
                  <Image src={f.src} alt={f.alt} fill sizes="(min-width: 1024px) 33vw, 33vw" className="object-cover" />
                  <span className="absolute bottom-1.5 right-2 font-mono text-[8px] tracking-[0.1em] text-white/80 sm:text-[10px]">{TIMECODES[i]}</span>
                </div>
                <figcaption className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-white/60 sm:text-[11px]">
                  {LEGENDAS_FRAMES[i]}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <OrigemNota origem={frames[0]?.origem ?? "autoral"} className="mt-3 block" />

        {/* Créditos */}
        <Reveal className="mt-16 border-t border-white/12 pt-10 lg:mt-24">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">Incluso nesta primeira produção</p>
          <ul className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            {INCLUSO.map((item) => (
              <li key={item} className="border-b border-white/10 pb-3 font-display text-lg font-light tracking-tight text-white/85">
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-14">
          <a
            href={whatsappHref(proposta.whatsapp.digits, proposta.whatsapp.documentario)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-14 items-center gap-3 bg-white px-6 text-left text-base font-medium text-black transition-colors hover:bg-white/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-7"
          >
            <WhatsappIcon className="size-5 shrink-0" />
            Quero contar a história do meu restaurante.
          </a>
        </Reveal>
      </div>
    </section>
  );
}
