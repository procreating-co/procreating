"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Foto } from "./content";
import { Plate } from "./plate";
import { track } from "./analytics";
import { abrirCamada, fecharCamada } from "./overlay";

const POS = ["nk-g1", "nk-g2", "nk-g3", "nk-g6", "nk-g4", "nk-g5", "nk-g7"];
const SIZES = [
  "(min-width: 900px) 46vw, 80vw",
  "(min-width: 900px) 38vw, 80vw",
  "(min-width: 900px) 30vw, 48vw",
  "100vw",
  "(min-width: 900px) 30vw, 48vw",
  "(min-width: 900px) 30vw, 80vw",
  "(min-width: 900px) 22vw, 64vw",
];
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Selected Brides — grid editorial assimétrico + galeria imersiva (<dialog> nativo):
 * setas/teclado, gesto de arrastar no toque, Escape, foco restaurado na miniatura de origem.
 * `texto` (copy da seção) entra no meio da composição.
 */
export function Gallery({ fotos, texto }: { fotos: Foto[]; texto: ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const [idx, setIdx] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const total = fotos.length;

  const abrir = (i: number, el: HTMLElement) => {
    origem.current = el;
    setDir(1);
    setIdx(i);
    dlg.current?.showModal();
    abrirCamada("gallery");
    track("portfolio_image_open", { index: i + 1 });
  };
  const fechar = useCallback(() => dlg.current?.close(), []);
  const ir = useCallback(
    (d: number) => {
      setDir(d);
      setIdx((i) => (i === null ? i : (i + d + total) % total));
    },
    [total],
  );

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

  // Gesto: arrastar horizontalmente no palco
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
      <div className="nk-grid nk-gallery">
        {fotos.map((f, i) => {
          const item = (
            <button
              key={f.id}
              type="button"
              className={`nk-gitem ${POS[i] ?? "nk-g1"}${i === 3 ? " nk-bleed" : ""}`}
              onClick={(e) => abrir(i, e.currentTarget)}
            >
              <span className="nk-sr">Abrir fotografia{f.src ? `: ${f.alt}.` : "."}</span>
              <div data-reveal="clip" style={{ ["--d" as string]: (i % 2) * 140 }}>
                <Plate foto={f} sizes={SIZES[i] ?? "50vw"} legendaInterna={false} decorativa />
              </div>
              <span className="nk-gitem__cap nk-label">
                <span className="nk-num">N° {pad(i + 1)}</span>
                <span className="nk-muted">{f.legenda}</span>
              </span>
              <span className="nk-gitem__open" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14"><path d="M1 5V1h4M13 9v4H9M1 1l5 5M13 13L8 8" stroke="currentColor" strokeWidth="1.2" fill="none" /></svg>
              </span>
            </button>
          );
          // a copy entra depois da segunda imagem
          return i === 2 ? [<div key="txt" className="nk-gtext" data-reveal="fade">{texto}</div>, item] : item;
        })}
      </div>

      <dialog ref={dlg} className="nk-lb" aria-label="Galeria do portfólio" onClick={(e) => e.target === e.currentTarget && fechar()}>
        <div className="nk-lb__bar nk-wrap">
          <span className="nk-label nk-num" aria-live="polite">
            {idx !== null && `${pad(idx + 1)} / ${pad(total)}`}
          </span>
          <button type="button" className="nk-lb__btn" onClick={fechar} autoFocus>
            Fechar
            <svg viewBox="0 0 16 16" style={{ width: 14, height: 14 }} aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
        </div>
        <div className="nk-lb__stage" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (x0.current = null)}>
          {atual && (
            <div key={atual.id} className="nk-lb__frame" data-dir={dir} style={{ ["--ar" as string]: `${atual.largura} / ${atual.altura}`, ["--arn" as string]: atual.largura / atual.altura }}>
              <Plate foto={atual} indice={`N° ${pad((idx ?? 0) + 1)}`} tom="dark" estatica sizes="100vw" />
            </div>
          )}
        </div>
        <div className="nk-lb__foot nk-wrap">
          <span className="nk-label nk-muted">{atual?.legenda}</span>
          <div className="nk-lb__nav">
            <button type="button" className="nk-lb__btn" onClick={() => ir(-1)} aria-label="Fotografia anterior">
              <svg viewBox="0 0 24 12" fill="none" aria-hidden="true"><path d="M24 6H2M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1.25" /></svg>
            </button>
            <button type="button" className="nk-lb__btn" onClick={() => ir(1)} aria-label="Próxima fotografia">
              <svg viewBox="0 0 24 12" fill="none" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" stroke="currentColor" strokeWidth="1.25" /></svg>
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
