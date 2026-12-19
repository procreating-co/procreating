"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ETAPAS } from "./dados";
import { Capitulo, Linhas, Midia, PX, WRAP } from "./primitivos";

const L = { pathLength: 1 } as const;

/** Desenhos em traço de cada etapa (viewBox 200×200). Símbolos genéricos: nenhum procedimento é ilustrado. */
const DESENHOS: Record<string, ReactNode> = {
  conhecer: (
    <>
      <path {...L} d="M100 62 C80 50 50 48 28 54 V150 C50 144 80 146 100 158 C120 146 150 144 172 150 V54 C150 48 120 50 100 62 Z" stroke="#fff" />
      <path {...L} d="M100 62 V158" stroke="#fff" />
      <path {...L} d="M44 80 H84 M44 96 H84 M44 112 H76" stroke="#F0A900" />
      <path {...L} d="M116 80 H156 M116 96 H150" stroke="#F0A900" />
    </>
  ),
  praticar: (
    <>
      <circle {...L} cx="100" cy="100" r="66" stroke="#fff" />
      <circle {...L} cx="100" cy="100" r="82" stroke="rgba(212,223,237,.35)" />
      <path {...L} d="M88 64 H112 V88 H136 V112 H112 V136 H88 V112 H64 V88 H88 Z" stroke="#F0A900" />
    </>
  ),
  desenvolver: (
    <>
      <polyline {...L} points="26,164 66,164 66,128 106,128 106,92 146,92 146,56 176,56" stroke="#fff" />
      <path {...L} d="M150 38 L178 56 L150 74" stroke="#F0A900" />
      <path {...L} d="M26 176 H176" stroke="rgba(212,223,237,.35)" />
    </>
  ),
};

function Desenho({ id, ativa }: { id: string; ativa: boolean }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ge-desenho absolute left-[18%] top-[16%] size-[64%]" data-ativa={ativa} aria-hidden="true">
      {DESENHOS[id]}
    </svg>
  );
}

const FUNDO = "absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_35%,#123571_0%,#071b40_75%)]";

/**
 * Da teoria à prática (M04): storytelling com coluna fixa. À esquerda, o quadro fica parado (sticky,
 * CSS) e redesenha o símbolo da etapa; à direita, o texto rola. Um IntersectionObserver só informa qual
 * etapa está no centro da tela. No mobile, as etapas ficam empilhadas, cada uma com o seu desenho.
 */
export function Metodologia({ numero }: { numero: string }) {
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

  return (
    <section id="metodologia" aria-labelledby="metodo-t" className={`relative bg-[var(--azul)] text-white ${PX} pt-24 lg:pt-32`}>
      <div className={WRAP}>
        <Capitulo n={numero}>Metodologia</Capitulo>
        <Linhas id="metodo-t" className="ge-titulo ge-h2 mt-7" linhas={["Da teoria", <span key="s" className="ge-serif text-[var(--ouro)]">à prática.</span>]} />

        <div className="mt-6 grid lg:mt-0 lg:grid-cols-12 lg:gap-10">
          {/* quadro fixo (desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-0 flex h-[100svh] items-center">
              <div className="ge-quadro relative aspect-square w-full rounded-[4px] ring-1 ring-white/10">
                <div aria-hidden="true" className={FUNDO} />
                {ETAPAS.map((e, i) =>
                  e.midia ? (
                    <div key={e.id} className="ge-quadro-camada" data-ativa={i === ativa}>
                      <Midia midia={e.midia} sizes="45vw" />
                    </div>
                  ) : (
                    <Desenho key={e.id} id={e.id} ativa={i === ativa} />
                  ),
                )}
                <div className="absolute inset-x-6 bottom-5 z-[3] flex items-center justify-between">
                  <span className="ge-rotulo text-white/60">
                    {etapa.n} / {String(ETAPAS.length).padStart(2, "0")} · {etapa.nome}
                  </span>
                  <span aria-hidden="true" className="flex gap-1.5">
                    {ETAPAS.map((e, i) => (
                      <span key={e.id} className={`h-[3px] w-8 transition-colors duration-500 ${i <= ativa ? "bg-[var(--ouro)]" : "bg-white/20"}`} />
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* etapas */}
          <ol className="lg:col-span-5 lg:col-start-8">
            {ETAPAS.map((e, i) => (
              <li
                key={e.id}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-i={i}
                data-ativa={i === ativa}
                aria-current={i === ativa ? "step" : undefined}
                className="ge-etapa flex flex-col justify-center border-t border-white/15 py-12 lg:min-h-[100svh] lg:border-0 lg:py-0"
              >
                <div className="ge-quadro relative mb-8 aspect-[4/3] rounded-[4px] ring-1 ring-white/10 lg:hidden">
                  <div aria-hidden="true" className={FUNDO} />
                  {e.midia ? (
                    <div className="ge-quadro-camada" data-ativa="true">
                      <Midia midia={e.midia} sizes="100vw" />
                    </div>
                  ) : (
                    <Desenho id={e.id} ativa />
                  )}
                </div>
                <p className="ge-mono text-sm text-[var(--ouro)]">{e.n}</p>
                <h3 className="ge-titulo mt-3 text-[clamp(2.4rem,4.4vw,4rem)]">{e.nome}</h3>
                <p className="mt-4 max-w-[34ch] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-relaxed text-white/75">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
