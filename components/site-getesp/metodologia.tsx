"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ETAPAS } from "./dados";
import { Marcador, Midia, PX, Revela, WRAP, tracoVital } from "./primitivos";

const TRACO = tracoVital({ largura: 1000, base: 430, batidas: ETAPAS.length, amplitude: 2.1, inicio: 0.32 });
const total = String(ETAPAS.length).padStart(2, "0");

function Grade() {
  const id = `ge-met-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1000 800">
      <defs>
        <pattern id={id} width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M50 0H0V50" fill="none" stroke="#fff" strokeOpacity="0.055" />
        </pattern>
      </defs>
      <rect width="1000" height="800" fill={`url(#${id})`} />
    </svg>
  );
}

/**
 * 04 · Teoria e prática. Uma cena e três etapas. No desktop a cena fica parada (sticky, CSS) enquanto as
 * etapas rolam; o traço de sinais vitais avança um batimento por etapa. Um IntersectionObserver só informa
 * qual etapa está no centro da tela. Fotos reais das etapas, quando existirem, entram no lugar do traço.
 */
export function Metodologia() {
  const [ativa, setAtiva] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) setAtiva(Number((e.target as HTMLElement).dataset.i));
        }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  const etapa = ETAPAS[ativa];
  const comFotos = ETAPAS.some((e) => e.midia);

  return (
    <section id="metodologia" aria-labelledby="metodo-t" className={`relative bg-[var(--azul)] text-white ${PX} pt-24 sm:pt-28 lg:pt-36`}>
      <div className={WRAP}>
        <Revela as="header" className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Marcador />
            <h2 id="metodo-t" className="ge-t ge-h2">
              Teoria e prática.
            </h2>
          </div>
          <p className="ge-corpo max-w-[46ch] text-white/75 lg:col-span-5 lg:col-start-8">
            Os treinamentos combinam conteúdo técnico com atividades práticas, conforme a proposta de cada capacitação.
          </p>
        </Revela>

        {/* Cena no mobile: uma vez, antes das etapas. */}
        <Revela className="relative mt-12 aspect-[4/3] overflow-hidden rounded-[2px] bg-[var(--azul-2)] lg:hidden">
          {comFotos && ETAPAS[0].midia ? (
            <Midia midia={ETAPAS[0].midia} sizes="100vw" />
          ) : (
            <>
              <Grade />
              <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1000 800">
                <path className="ge-traco" data-desenha="visivel" pathLength={1} d={TRACO} fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
              </svg>
            </>
          )}
        </Revela>

        <div className="grid pb-16 lg:grid-cols-12 lg:gap-10 lg:pb-0">
          {/* Cena fixa (desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-0 flex h-[100svh] items-center">
              <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[2px] bg-[var(--azul-2)]">
                <Grade />
                {ETAPAS.map((e, i) =>
                  e.midia ? (
                    <div key={e.id} className="ge-cena-camada absolute inset-0" data-ativa={i === ativa}>
                      <Midia midia={e.midia} sizes="45vw" />
                    </div>
                  ) : null,
                )}
                {!comFotos && (
                  <svg aria-hidden="true" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1000 800">
                    <path d={TRACO} fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="3" strokeLinejoin="round" />
                    <path
                      className="ge-cena-traco"
                      style={{ ["--p" as string]: (ativa + 1) / ETAPAS.length } as CSSProperties}
                      pathLength={1}
                      d={TRACO}
                      fill="none"
                      stroke="#fff"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <div className="absolute inset-x-7 bottom-6 flex items-center justify-between">
                  <span className="ge-rotulo ge-num text-white/70">
                    <span className="text-white">{etapa.n}</span> / {total} <span className="mx-2 text-white/35">·</span> {etapa.nome}
                  </span>
                  <span aria-hidden="true" className="flex gap-1.5">
                    {ETAPAS.map((e, i) => (
                      <span key={e.id} className={`h-[3px] w-8 transition-colors duration-500 ${i <= ativa ? "bg-[var(--vermelho)]" : "bg-white/20"}`} />
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Etapas */}
          <ol className="mt-4 lg:col-span-5 lg:col-start-8 lg:mt-0">
            {ETAPAS.map((e, i) => (
              <li
                key={e.id}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-i={i}
                data-ativa={i === ativa}
                className="ge-etapa flex flex-col justify-center border-t border-white/15 py-10 first:border-t-0 lg:min-h-[78svh] lg:border-0 lg:py-0"
              >
                <p className="ge-num text-[14px] font-semibold text-[var(--ouro)]">{e.n}</p>
                <h3 className="ge-t mt-3 text-[clamp(2rem,1.4rem+2.2vw,3.4rem)]">{e.nome}</h3>
                <p className="ge-corpo mt-4 max-w-[34ch] text-white/75">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
