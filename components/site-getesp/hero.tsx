import Image from "next/image";
import type { CSSProperties } from "react";
import { INSTITUICAO } from "./dados";
import { Acao, PX, WRAP } from "./primitivos";

const v = (o: Record<string, string | number>) => o as CSSProperties;

/** Graduação do anel externo: 72 marcas, mais longas a cada 30°. */
const MARCAS = Array.from({ length: 72 }, (_, i) => {
  const a = (i * 5 * Math.PI) / 180;
  const longa = i % 6 === 0;
  const r1 = longa ? 166 : 171;
  const r2 = 178;
  // Arredondado: o seno/cosseno do Node e o do navegador divergem na última casa (erro de hidratação).
  const r = (n: number) => Math.round(n * 100) / 100;
  return { x1: r(200 + r1 * Math.sin(a)), y1: r(200 - r1 * Math.cos(a)), x2: r(200 + r2 * Math.sin(a)), y2: r(200 - r2 * Math.cos(a)), longa };
});

/**
 * Selo do hero (M02): anel de graduação e o Bastão de Asclépio, símbolo universal da saúde, desenhados
 * em traço (stroke-dashoffset, só CSS). Com o brasão oficial em `dados.ts`, ele ocupa o centro.
 * Não é um logotipo: é um elemento gráfico, e não reproduz o brasão.
 */
function Selo() {
  const b = INSTITUICAO.brasao;
  return (
    <div className="ge-selo relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden={!b}>
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" fill="none" aria-hidden="true">
        <g className="ge-gira">
          {MARCAS.map((m, i) => (
            <line key={i} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke={m.longa ? "#F0A900" : "rgba(212,223,237,.35)"} strokeWidth={m.longa ? 1.4 : 1} className="ge-aparece" style={v({ "--d": `${0.2 + i * 0.012}s` })} />
          ))}
        </g>
        <circle cx="200" cy="200" r="186" stroke="rgba(240,169,0,.55)" strokeWidth="1" pathLength={1} className="ge-traco" style={v({ "--d": "0.2s", "--t": "2.4s" })} />
        <circle cx="200" cy="200" r="150" stroke="rgba(212,223,237,.22)" strokeWidth="1" pathLength={1} className="ge-traco" style={v({ "--d": "0.5s", "--t": "2.4s" })} />
        {!b && (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* bastão */}
            <path d="M200 96 V304" stroke="#fff" strokeWidth="3.2" pathLength={1} className="ge-traco" style={v({ "--d": "0.7s", "--t": "1.4s" })} />
            {/* serpente, enrolada em torno do bastão */}
            <path
              d="M200 290 C238 282 238 256 200 248 C162 240 162 214 200 206 C238 198 238 172 200 164 C166 157 164 134 186 126 C198 122 214 122 224 130 C230 135 236 134 240 130"
              stroke="#F0A900"
              strokeWidth="3.2"
              pathLength={1}
              className="ge-traco"
              style={v({ "--d": "1.1s", "--t": "2.2s" })}
            />
            <circle cx="243" cy="127" r="2.4" fill="#F0A900" className="ge-aparece" style={v({ "--d": "2.9s" })} />
          </g>
        )}
      </svg>
      {b && (
        <div className="ge-aparece absolute inset-[24%]" style={v({ "--d": "0.9s" })}>
          <Image src={b.src} alt={b.alt} fill sizes="260px" className="object-contain" priority />
        </div>
      )}
    </div>
  );
}

const FATOS = [
  ...INSTITUICAO.fatos.map((f) => ({ valor: f.valor, rotulo: f.rotulo })),
  { valor: "Prática", rotulo: "Equipamentos e simuladores" },
];

/**
 * 01 · Hero. Text reveal por linha (M01, CSS) e o selo desenhado em traço (M02).
 * Tudo é HTML estático: título, fatos e botões legíveis e clicáveis desde o primeiro quadro.
 */
export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-t" className="ge-hero text-white">
      <div className={`${PX} relative`}>
        <div className={`${WRAP} grid min-h-[100svh] grid-rows-[1fr_auto] pt-24 lg:pt-28`}>
          <div className="grid items-center gap-6 py-10 lg:grid-cols-12 lg:gap-10">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <p className="ge-rotulo ge-entra flex items-center gap-3 text-[var(--gelo)]" style={v({ "--d": "0.05s" })}>
                <span aria-hidden="true" className="h-px w-8 bg-[var(--ouro)]" />
                Ensino e treinamento em saúde
              </p>
              <h1 id="hero-t" className="ge-titulo ge-h1 mt-7">
                <span className="ge-linha">
                  <span className="ge-sobe" style={v({ "--i": 0 })}>
                    O conhecimento prepara.
                  </span>
                </span>
                <span className="ge-linha">
                  <span className="ge-sobe" style={v({ "--i": 1 })}>
                    A prática <span className="ge-serif text-[1.08em] text-[var(--ouro)]">transforma.</span>
                  </span>
                </span>
              </h1>
              <p className="ge-entra mt-7 max-w-[38ch] text-[clamp(1.08rem,1.4vw,1.3rem)] leading-relaxed text-white/80" style={v({ "--d": "0.6s" })}>
                Cursos e treinamentos práticos em saúde e prevenção.
              </p>
              <div className="ge-entra mt-9 flex flex-col gap-3 sm:flex-row" style={v({ "--d": "0.75s" })}>
                <Acao href="#cursos">Ver cursos</Acao>
                <Acao href="#escola" tipo="contorno" className="text-white">
                  A escola
                </Acao>
              </div>
            </div>
            <div className="order-1 mx-auto w-[min(56vw,240px)] lg:order-2 lg:col-span-5 lg:w-full">
              <Selo />
            </div>
          </div>

          <dl className="ge-entra grid grid-cols-3 border-t border-white/15" style={v({ "--d": "1s" })}>
            {FATOS.map((f, i) => (
              <div key={f.rotulo} className={`flex flex-col py-5 lg:py-7 ${i ? "border-l border-white/15 pl-4 sm:pl-8" : "pr-4"}`}>
                <dt className="ge-rotulo order-2 mt-2 text-[10.5px] leading-snug text-white/60 sm:text-[12px]">{f.rotulo}</dt>
                <dd className="ge-titulo -order-1 text-[clamp(1.5rem,3.2vw,2.6rem)] text-white">{f.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
