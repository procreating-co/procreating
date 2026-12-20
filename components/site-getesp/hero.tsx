import type { CSSProperties } from "react";
import { MIDIAS } from "./dados";
import { Acao, Marca, Midia, PX, tracoVital } from "./primitivos";

const i = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

/**
 * Composição do quadro do hero enquanto não há fotografia real de treinamento:
 * grade técnica, contorno e o traço de sinais vitais desenhado na entrada. Não é uma foto.
 */
function Composicao() {
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-[var(--azul-2)]">
      <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1000 1000">
        <defs>
          <pattern id="ge-hero-grade" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M50 0H0V50" fill="none" stroke="#fff" strokeOpacity="0.055" />
          </pattern>
          <radialGradient id="ge-hero-luz" cx="0.7" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#000080" stopOpacity="0.6" />
            <stop offset="1" stopColor="#000080" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1000" height="1000" fill="url(#ge-hero-luz)" />
        <rect width="1000" height="1000" fill="url(#ge-hero-grade)" />
        <path
          className="ge-traco"
          data-desenha="carga"
          pathLength={1}
          d={tracoVital({ largura: 1000, base: 560, batidas: 3, amplitude: 2.3, inicio: 0.5 })}
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** 01 · Hero: a marca, uma frase, uma subfrase e o caminho direto para as turmas. Sem menu. */
export function Hero() {
  const m = MIDIAS.hero;
  return (
    <section id="inicio" aria-labelledby="hero-t" className="relative bg-[var(--azul)] text-white">
      <div className="grid lg:min-h-[100svh] lg:grid-cols-12">
        <div className={`relative z-10 flex flex-col ${PX} pb-12 pt-8 sm:pt-10 lg:col-span-6 lg:pb-12 lg:pl-[max(3rem,calc((100vw-1360px)/2))] 2xl:col-span-7 lg:pt-12`}>
          <div className="ge-entra" style={i(0)}>
            <Marca prioridade />
          </div>

          <div className="mt-20 sm:mt-24 lg:my-auto lg:pt-16">
            <h1 id="hero-t" className="ge-t ge-h1">
              <span className="ge-entra-linha">
                <span style={i(0)}>Formação prática</span>
              </span>
              <span className="ge-entra-linha">
                <span style={i(1)}>em saúde.</span>
              </span>
            </h1>
            <p className="ge-entra ge-corpo mt-7 max-w-[36ch] text-white/80" style={i(3)}>
              Cursos e treinamentos para estudantes, profissionais e equipes de saúde.
            </p>
            <div className="ge-entra mt-9 flex flex-wrap gap-3" style={i(4)}>
              <Acao href="#cursos">Ver próximas turmas</Acao>
              <Acao href="#sobre" tipo="contorno">
                Conheça a GETESP
              </Acao>
            </div>
          </div>

          <div aria-hidden="true" className="ge-entra mt-12 hidden lg:block" style={i(7)}>
            <span className="ge-rolar block" />
          </div>
        </div>

        <div className="relative lg:col-span-6 2xl:col-span-5">
          <div className="ge-hero-quadro relative h-[78vw] max-h-[560px] min-h-[300px] overflow-hidden lg:absolute lg:inset-0 lg:h-auto lg:max-h-none">
            <div className="ge-hero-interno absolute inset-0">
              <div className="ge-profundo absolute inset-x-0 -top-[12%] bottom-0">
                {m ? <Midia midia={m} sizes="(min-width: 1024px) 50vw, 100vw" prioridade /> : <Composicao />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
