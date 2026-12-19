"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useEmVista } from "@/components/proposal-restaurantes/primitives";
import { reduzMovimento } from "./camadas";
import { PORTFOLIO, indiceGaleria } from "./conteudo";

const CENAS = PORTFOLIO.detalhes;
const MS = 3400;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Detalhes — a "tela" 9:16 da Leiteria Verão (`tela.tsx`) aplicada a fotografias reais:
 * cenas temporizadas que só correm enquanto a tela está visível, barra segmentada de progresso,
 * contador e botão de pausa (WCAG 2.2.2). Cada troca é uma cortina de baixo para cima com a
 * imagem assentando da escala 1.14 → 1. Tocar/clicar na imagem amplia a cena atual.
 * Movimento reduzido: começa pausada; as cenas mudam só pelos botões.
 */
export function Detalhes() {
  const ref = useRef<HTMLDivElement>(null);
  const visivel = useEmVista(ref, { limiar: 0.35 });
  const [cena, setCena] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (reduzMovimento()) setPausado(true);
  }, []);
  const tocando = visivel && !pausado;
  useEffect(() => {
    if (!tocando) return;
    const id = window.setTimeout(() => setCena((c) => (c + 1) % CENAS.length), MS);
    return () => window.clearTimeout(id);
  }, [tocando, cena]);

  const atual = CENAS[cena];
  return (
    <div className="sn-det">
      <div className="sn-det__texto">
        <p className="sn-eyebrow sn-det__eyebrow">Detalhes</p>
        <p className="sn-det__grande" aria-hidden="true">
          <span className="sn-det__n">{pad(cena + 1)}</span>
          <span className="sn-det__rot" key={atual.rotulo}>
            {atual.rotulo}
          </span>
        </p>
        <ol className="sn-det__lista">
          {CENAS.map((c, i) => (
            <li key={c.rotulo}>
              <button
                type="button"
                aria-current={i === cena ? "true" : undefined}
                onClick={() => {
                  setCena(i);
                  setPausado(true);
                }}
              >
                <span>{pad(i + 1)}</span> {c.rotulo}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <figure className="sn-det__tela">
        <div ref={ref} className="sn-det__quadro">
          {CENAS.map((c, i) => (
            <button
              key={c.rotulo}
              type="button"
              className="sn-det__cena"
              data-estado={i === cena ? "ativa" : "fora"}
              data-ampliar={indiceGaleria(c.foto)}
              tabIndex={i === cena ? 0 : -1}
              aria-hidden={i === cena ? undefined : true}
              aria-label={`Ampliar fotografia: ${c.foto.alt}`}
            >
              <Image src={c.foto.src} alt="" width={c.foto.largura} height={c.foto.altura} sizes="(min-width: 900px) 30vw, 78vw" style={{ objectPosition: c.foto.foco }} />
            </button>
          ))}
          <div className="sn-det__hud" aria-hidden="true">
            <span>
              Cena {pad(cena + 1)}/{pad(CENAS.length)}
            </span>
            <span>{atual.rotulo}</span>
          </div>
          <div className="sn-det__barra" aria-hidden="true">
            {CENAS.map((c, i) => (
              <span key={c.rotulo}>
                <span
                  style={{
                    transform: `scaleX(${i < cena || (i === cena && tocando) ? 1 : 0})`,
                    transition: i === cena && tocando ? `transform ${MS}ms linear` : "none",
                  }}
                />
              </span>
            ))}
          </div>
          <button type="button" className="sn-det__pausa" onClick={() => setPausado((p) => !p)} aria-label={pausado ? "Reproduzir a sequência de detalhes" : "Pausar a sequência de detalhes"}>
            <span aria-hidden="true" className="sn-pausa__ico" data-estado={pausado ? "play" : "pause"} />
          </button>
        </div>
        <figcaption className="sn-sr">Sequência de detalhes da maquiagem: {CENAS.map((c) => c.rotulo).join(", ")}.</figcaption>
      </figure>
    </div>
  );
}
