"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Foto } from "./content";
import { track } from "./analytics";
import { abrirCamada, fecharCamada, reduzMovimento } from "./overlay";

const EASE = "cubic-bezier(0.7, 0, 0.2, 1)";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Visualização imersiva do portfólio. Qualquer botão com `data-lb="<índice em PORTFOLIO>"` a abre
 * (delegação: o grid continua sendo HTML do servidor, sem hidratação).
 *
 * Continuidade visual (FLIP): a fotografia sai exatamente do recorte clicado — escala + clip-path
 * convertem o enquadramento da miniatura no enquadramento inteiro — e volta para ele ao fechar.
 * Setas / teclado (← → Esc) / arrastar no toque; foco preso no diálogo e devolvido ao fechar.
 */
export function Lightbox({ fotos }: { fotos: Foto[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const fechando = useRef(false);
  const [idx, setIdx] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [prev, setPrev] = useState<string | null>(null);
  const [pronta, setPronta] = useState(false);
  const total = fotos.length;

  /** Retângulo de origem → retângulo final: transform + clip-path para o enquadramento coincidir. */
  const flip = useCallback((de: DOMRect, alvo: HTMLElement, reverso: boolean) => {
    const r = alvo.getBoundingClientRect();
    if (!r.width || !de.width) return null;
    const s = Math.max(de.width / r.width, de.height / r.height);
    const ix = Math.max(0, (r.width - de.width / s) / 2);
    const iy = Math.max(0, (r.height - de.height / s) / 2);
    const dx = de.left + de.width / 2 - (r.left + r.width / 2);
    const dy = de.top + de.height / 2 - (r.top + r.height / 2);
    const k = [
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: `inset(${iy}px ${ix}px)` },
      { transform: "none", clipPath: "inset(0px 0px)" },
    ];
    return alvo.animate(reverso ? k.reverse() : k, { duration: reverso ? 620 : 860, easing: EASE, fill: "both" });
  }, []);

  const abrir = useCallback(
    (i: number, el: HTMLElement) => {
      const d = dlg.current;
      if (!d || d.open) return;
      origem.current = el;
      const img = el.querySelector("img");
      // Miniatura já carregada da MESMA fotografia (ou a própria, se for o arquivo original):
      // aparece instantaneamente enquanto o arquivo grande carrega por cima.
      const orig = document.querySelector<HTMLImageElement>(`img[data-foto="${fotos[i].id}"]`);
      setPrev((orig?.complete && orig.currentSrc) || null);
      setPronta(false);
      setDir(1);
      setIdx(i);
      d.showModal();
      abrirCamada("gallery");
      track("portfolio_image_open", { index: i + 1 });
      if (reduzMovimento() || !img) return;
      const de = img.getBoundingClientRect();
      requestAnimationFrame(() => {
        if (frame.current) flip(de, frame.current, false);
        d.animate([{ backgroundColor: "rgba(5,5,5,0)" }, { backgroundColor: "rgba(5,5,5,1)" }], { duration: 500, easing: "ease-out" });
      });
    },
    [fotos, flip],
  );

  const fechar = useCallback(() => {
    const d = dlg.current;
    if (!d?.open || fechando.current) return;
    const el = origem.current;
    const img = el?.querySelector("img");
    const de = img?.getBoundingClientRect();
    const visivel = de && de.bottom > 0 && de.top < window.innerHeight && de.width > 0;
    // Só volta para o recorte se a fotografia exibida for a mesma que foi clicada.
    const mesma = el && Number(el.dataset.lb) === idx;
    if (reduzMovimento() || !frame.current || !visivel || !mesma) {
      d.close();
      return;
    }
    fechando.current = true;
    d.setAttribute("data-closing", "");
    const a = flip(de!, frame.current, true);
    d.animate([{ backgroundColor: "rgba(5,5,5,1)" }, { backgroundColor: "rgba(5,5,5,0)" }], { duration: 620, easing: EASE, fill: "both" });
    const fim = () => {
      fechando.current = false;
      d.removeAttribute("data-closing");
      d.getAnimations().forEach((x) => x.cancel());
      d.close();
    };
    if (a) a.finished.then(fim, fim);
    else fim();
  }, [flip, idx]);

  const ir = useCallback(
    (delta: 1 | -1) => {
      if (total < 2) return;
      setDir(delta);
      setPronta(false);
      setIdx((i) => {
        if (i === null) return i;
        const n = (i + delta + total) % total;
        const orig = document.querySelector<HTMLImageElement>(`img[data-foto="${fotos[n].id}"]`);
        setPrev((orig?.complete && orig.currentSrc) || null);
        return n;
      });
    },
    [total, fotos],
  );

  // Delegação: [data-lb]
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-lb]");
      if (!el) return;
      e.preventDefault();
      abrir(Number(el.dataset.lb), el);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [abrir]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => {
      setIdx(null);
      fecharCamada();
      origem.current?.focus({ preventScroll: true });
    };
    const onCancel = (e: Event) => {
      e.preventDefault();
      fechar();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") ir(1);
      else if (e.key === "ArrowLeft") ir(-1);
    };
    d.addEventListener("close", onClose);
    d.addEventListener("cancel", onCancel);
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("cancel", onCancel);
      d.removeEventListener("keydown", onKey);
    };
  }, [ir, fechar]);

  // Arrastar no toque: a fotografia acompanha o dedo; soltar além de 64px troca.
  const x0 = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    x0.current = e.clientX;
  };
  const onMove = (e: React.PointerEvent) => {
    if (x0.current === null || !frame.current) return;
    frame.current.style.translate = `${(e.clientX - x0.current) * 0.55}px 0`;
  };
  const onUp = (e: React.PointerEvent) => {
    if (x0.current === null) return;
    const dx = e.clientX - x0.current;
    x0.current = null;
    if (frame.current) frame.current.style.translate = "";
    if (Math.abs(dx) > 64) ir(dx < 0 ? 1 : -1);
  };

  const atual = idx === null ? null : fotos[idx];

  return (
    <dialog
      ref={dlg}
      className="nk-lb"
      aria-label="Portfólio"
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("nk-lb__stage")) fechar();
      }}
    >
      {atual && (
        <>
          <div className="nk-lb__ghost" aria-hidden="true">
            <Image key={`g-${atual.id}`} src={atual.src} alt="" width={atual.largura} height={atual.altura} sizes="96px" quality={40} />
          </div>
          <div className="nk-lb__top">
            <p className="nk-lb__count" aria-live="polite">
              {pad(idx! + 1)} <span>/ {pad(total)}</span>
            </p>
            <button type="button" className="nk-lb__close" onClick={fechar} autoFocus>
              Fechar
            </button>
          </div>
          <div className="nk-lb__stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <div
              ref={frame}
              key={atual.id}
              className="nk-lb__frame"
              data-dir={dir}
              style={{ aspectRatio: `${atual.largura} / ${atual.altura}`, ["--ar" as string]: atual.largura / atual.altura }}
            >
              {prev && <img className="nk-lb__prev" src={prev} alt="" aria-hidden="true" />}
              <Image
                className="nk-lb__img"
                data-ready={pronta ? "" : undefined}
                src={atual.src}
                alt={atual.alt}
                width={atual.largura}
                height={atual.altura}
                sizes="(min-width: 900px) 60vw, 100vw"
                quality={85}
                onLoad={() => setPronta(true)}
              />
            </div>
          </div>
          {total > 1 && (
            <div className="nk-lb__nav">
              <button type="button" onClick={() => ir(-1)} aria-label="Fotografia anterior">
                <svg viewBox="0 0 28 12" fill="none" aria-hidden="true">
                  <path d="M28 6H2M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1" />
                </svg>
              </button>
              <button type="button" onClick={() => ir(1)} aria-label="Próxima fotografia">
                <svg viewBox="0 0 28 12" fill="none" aria-hidden="true">
                  <path d="M0 6h26M21 1l5 5-5 5" stroke="currentColor" strokeWidth="1" />
                </svg>
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
