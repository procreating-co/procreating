"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Foto } from "./content";
import { track } from "./analytics";
import { abrirCamada, fecharCamada } from "./overlay";

/** Posições da sequência (após a abertura em tela cheia) — repetem em ciclo. */
const POS = ["nk-pf--r", "nk-pf--l", "nk-pf--rs", "nk-pf--bleed"];
const SIZES: Record<string, string> = {
  "nk-pf--open": "100vw",
  "nk-pf--r": "(min-width: 900px) 40vw, 78vw",
  "nk-pf--l": "(min-width: 900px) 52vw, 86vw",
  "nk-pf--rs": "(min-width: 900px) 30vw, 62vw",
  "nk-pf--bleed": "100vw",
};

/**
 * Portfólio: a primeira fotografia abre em tela cheia (recorte que se expande com a rolagem);
 * as seguintes entram numa sequência assimétrica. `entre` é inserido após a abertura.
 * Clique → visualização imersiva (<dialog>): setas, teclado, arrastar no toque, Esc, foco restaurado.
 */
export function Gallery({ fotos, entre }: { fotos: Foto[]; entre?: ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const [idx, setIdx] = useState<number | null>(null);
  const total = fotos.length;

  const abrir = (i: number, el: HTMLElement) => {
    origem.current = el;
    setIdx(i);
    dlg.current?.showModal();
    abrirCamada("gallery");
    track("portfolio_image_open", { index: i + 1 });
  };
  const fechar = useCallback(() => dlg.current?.close(), []);
  const ir = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + total) % total)), [total]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => {
      setIdx(null);
      fecharCamada();
      origem.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") ir(1);
      else if (e.key === "ArrowLeft") ir(-1);
    };
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("keydown", onKey);
    };
  }, [ir]);

  const x0 = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") x0.current = e.clientX;
  };
  const onUp = (e: React.PointerEvent) => {
    if (x0.current === null) return;
    const dx = e.clientX - x0.current;
    x0.current = null;
    if (Math.abs(dx) > 48) ir(dx < 0 ? 1 : -1);
  };

  const atual = idx === null ? null : fotos[idx];

  return (
    <>
      <div className="nk-pf">
        {fotos.map((f, i) => {
          const pos = i === 0 ? "nk-pf--open" : POS[(i - 1) % POS.length];
          const item = (
            <figure key={f.id} className={`nk-pf__item ${pos}`}>
              <button type="button" className="nk-pf__btn" onClick={(e) => abrir(i, e.currentTarget)} aria-label={`Ampliar fotografia: ${f.alt}`}>
                <span className="nk-pf__img" data-reveal={i === 0 ? undefined : "clip"}>
                  <Image src={f.src} alt="" width={f.largura} height={f.altura} sizes={SIZES[pos]} quality={75} style={{ objectPosition: f.foco }} />
                </span>
              </button>
            </figure>
          );
          return i === 0 && entre ? [item, <div key="entre" className="nk-pf__entre">{entre}</div>] : item;
        })}
      </div>

      <dialog ref={dlg} className="nk-lb" aria-label="Portfólio" onClick={(e) => e.target === e.currentTarget && fechar()}>
        <button type="button" className="nk-lb__close" onClick={fechar} autoFocus>
          Fechar
        </button>
        <div className="nk-lb__stage" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (x0.current = null)}>
          {atual && (
            <Image key={atual.id} className="nk-lb__img" src={atual.src} alt={atual.alt} width={atual.largura} height={atual.altura} sizes="100vw" quality={90} />
          )}
        </div>
        {total > 1 && (
          <div className="nk-lb__nav">
            <button type="button" onClick={() => ir(-1)} aria-label="Fotografia anterior">
              <svg viewBox="0 0 28 12" fill="none" aria-hidden="true"><path d="M28 6H2M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1" /></svg>
            </button>
            <button type="button" onClick={() => ir(1)} aria-label="Próxima fotografia">
              <svg viewBox="0 0 28 12" fill="none" aria-hidden="true"><path d="M0 6h26M21 1l5 5-5 5" stroke="currentColor" strokeWidth="1" /></svg>
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
