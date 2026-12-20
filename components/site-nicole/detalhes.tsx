"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AVISO_EDITORIAL, DETALHES } from "./conteudo";

const pad = (n: number) => String(n).padStart(2, "0");
const N = DETALHES.itens.length;
const ZOOM = 2.4;

/**
 * 04 · Os detalhes — pele, olhar, lábios e acabamento.
 * A troca é uma íris (clip-path circular) que abre a partir do ponto tocado/clicado, com a nova
 * fotografia assentando por escala. Desktop: lupa circular que segue o cursor (ampliação real
 * da mesma fotografia — nenhuma textura é alterada). Touch: botões grandes e gesto lateral.
 * Fotografias editoriais (Unsplash), identificadas como tal.
 */
export function Detalhes({ numero }: { numero: string }) {
  const [ativa, setAtiva] = useState(0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [origem, setOrigem] = useState({ x: "50%", y: "50%" });
  const palco = useRef<HTMLDivElement>(null);
  const lupa = useRef<HTMLDivElement>(null);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const raf = useRef(0);

  const ir = useCallback(
    (i: number, o?: { x: string; y: string }) => {
      const alvo = (i + N) % N;
      if (alvo === ativa) return;
      setOrigem(o ?? { x: "50%", y: "50%" });
      setAnterior(ativa);
      setAtiva(alvo);
    },
    [ativa],
  );

  const teclado = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const prox = (ativa + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + N) % N;
    ir(prox);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("button")[prox]?.focus();
  };

  // lupa: posição e fundo calculados sobre o object-fit: cover da imagem ativa
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = palco.current;
    const l = lupa.current;
    if (!el || !l) return;
    const r = el.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const f = DETALHES.itens[ativa].foto;
      const esc = Math.max(r.width / f.largura, r.height / f.altura);
      const dw = f.largura * esc;
      const dh = f.altura * esc;
      const [fx, fy] = (f.foco ?? "50% 50%").split(" ").map((v) => parseFloat(v) / 100);
      const ox = (r.width - dw) * fx;
      const oy = (r.height - dh) * fy;
      const R = l.offsetWidth / 2;
      l.style.transform = `translate3d(${mx - R}px, ${my - R}px, 0)`;
      l.style.backgroundImage = `url("${f.src}")`;
      l.style.backgroundSize = `${dw * ZOOM}px ${dh * ZOOM}px`;
      l.style.backgroundPosition = `${R - (mx - ox) * ZOOM}px ${R - (my - oy) * ZOOM}px`;
      el.setAttribute("data-lupa", "");
    });
  };
  const sair = () => {
    cancelAnimationFrame(raf.current);
    palco.current?.removeAttribute("data-lupa");
  };

  const ponto = (cx: number, cy: number) => {
    const r = palco.current?.getBoundingClientRect();
    if (!r) return undefined;
    return { x: `${((cx - r.left) / r.width) * 100}%`, y: `${((cy - r.top) / r.height) * 100}%` };
  };

  return (
    <section id="detalhes" className="sn-dt" data-tema="escuro" aria-labelledby="sn-dt-t">
      <div className="sn-dt__grade">
        <div className="sn-dt__lado">
          <header className="sn-dt__topo" data-revela="">
            <p className="sn-rot">
              <span>{numero}</span> Os detalhes
            </p>
            <h2 id="sn-dt-t" className="sn-h2">
              {DETALHES.h2}
            </h2>
            <p className="sn-dt__texto">{DETALHES.texto}</p>
          </header>

          <div className="sn-dt__lista" role="group" aria-label="Escolha o detalhe" onKeyDown={teclado}>
            {DETALHES.itens.map((d, i) => (
              <button
                key={d.rotulo}
                type="button"
                className="sn-dt__item"
                aria-pressed={i === ativa}
                aria-controls="sn-dt-palco"
                tabIndex={i === ativa ? 0 : -1}
                onClick={() => ir(i)}
              >
                <span className="sn-dt__n">{pad(i + 1)}</span>
                <span className="sn-dt__nome">{d.rotulo}</span>
              </button>
            ))}
          </div>

          <p className="sn-dt__frase" aria-live="polite">
            <span key={ativa}>{DETALHES.itens[ativa].texto}</span>
          </p>
          <p className="sn-dt__dica sn-dt__dica--lupa">Passe o cursor sobre a foto para ver de perto · clique para o próximo</p>
          <p className="sn-dt__dica sn-dt__dica--toque">Toque nos nomes ou deslize a foto</p>
        </div>

        <figure className="sn-dt__fig">
          <div
            ref={palco}
            id="sn-dt-palco"
            className="sn-dt__palco"
            style={{ ["--ox" as string]: origem.x, ["--oy" as string]: origem.y }}
            onPointerMove={mover}
            onPointerLeave={sair}
            onPointerDown={(e) => {
              toque.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const t = toque.current;
              toque.current = null;
              if (!t) return;
              const dx = e.clientX - t.x;
              const dy = e.clientY - t.y;
              if (e.pointerType === "mouse") {
                if (Math.hypot(dx, dy) < 6) ir(ativa + 1, ponto(e.clientX, e.clientY));
              } else if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                ir(ativa + (dx < 0 ? 1 : -1), ponto(e.clientX, e.clientY));
              }
            }}
            onPointerCancel={() => {
              toque.current = null;
            }}
          >
            {DETALHES.itens.map((d, i) => (
              <div key={d.rotulo} className="sn-dt__camada" data-estado={i === ativa ? "ativa" : i === anterior ? "anterior" : undefined} aria-hidden={i !== ativa}>
                <Image src={d.foto.src} alt={i === ativa ? d.foto.alt : ""} width={d.foto.largura} height={d.foto.altura} sizes="(min-width: 900px) 52vw, 92vw" style={{ objectPosition: d.foto.foco }} />
              </div>
            ))}
            <div ref={lupa} className="sn-dt__lupa" aria-hidden="true" />
            <div className="sn-dt__hud" aria-hidden="true">
              <span>{DETALHES.itens[ativa].rotulo}</span>
              <span>
                {pad(ativa + 1)} / {pad(N)}
              </span>
            </div>
          </div>
          <figcaption className="sn-dt__aviso">{AVISO_EDITORIAL}</figcaption>
        </figure>
      </div>
    </section>
  );
}
