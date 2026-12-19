"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Foto } from "./conteudo";
import { abrirCamada, fecharCamada, reduzMovimento } from "./camadas";

const EASE = "cubic-bezier(0.7, 0, 0.2, 1)";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Visualização ampliada do bloco 02 — a mesma interação da LP atual
 * (`components/site-nicolekaspary/gallery.tsx`): qualquer botão com `data-ampliar="<índice>"` abre;
 * a fotografia sai exatamente do recorte clicado (FLIP com escala + clip-path) e volta a ele ao
 * fechar. Setas, teclado (← → Esc), arrastar no toque; foco preso no diálogo e devolvido ao fechar.
 */
export function Ampliar({ fotos }: { fotos: Foto[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const quadro = useRef<HTMLDivElement>(null);
  const origem = useRef<HTMLElement | null>(null);
  const fechando = useRef(false);
  const [idx, setIdx] = useState<number | null>(null);
  const total = fotos.length;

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
      setIdx(i);
      d.showModal();
      abrirCamada("ampliar");
      const img = el.querySelector("img");
      if (reduzMovimento() || !img) return;
      const de = img.getBoundingClientRect();
      requestAnimationFrame(() => {
        if (quadro.current) flip(de, quadro.current, false);
        d.animate([{ backgroundColor: "rgba(0,0,0,0)" }, { backgroundColor: "rgba(0,0,0,1)" }], { duration: 500, easing: "ease-out" });
      });
    },
    [flip],
  );

  const fechar = useCallback(() => {
    const d = dlg.current;
    if (!d?.open || fechando.current) return;
    const el = origem.current;
    const de = el?.querySelector("img")?.getBoundingClientRect();
    const visivel = de && de.bottom > 0 && de.top < window.innerHeight && de.width > 0;
    const mesma = el && Number(el.dataset.ampliar) === idx;
    if (reduzMovimento() || !quadro.current || !visivel || !mesma) return d.close();
    fechando.current = true;
    const a = flip(de!, quadro.current, true);
    d.animate([{ backgroundColor: "rgba(0,0,0,1)" }, { backgroundColor: "rgba(0,0,0,0)" }], { duration: 620, easing: EASE, fill: "both" });
    const fim = () => {
      fechando.current = false;
      d.getAnimations().forEach((x) => x.cancel());
      d.close();
    };
    if (a) a.finished.then(fim, fim);
    else fim();
  }, [flip, idx]);

  const ir = useCallback((delta: 1 | -1) => setIdx((i) => (i === null || total < 2 ? i : (i + delta + total) % total)), [total]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-ampliar]");
      if (!el) return;
      e.preventDefault();
      abrir(Number(el.dataset.ampliar), el);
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

  const x0 = useRef<number | null>(null);
  const toque = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") x0.current = e.clientX;
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (x0.current !== null && quadro.current) quadro.current.style.translate = `${(e.clientX - x0.current) * 0.55}px 0`;
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (x0.current === null) return;
      const dx = e.clientX - x0.current;
      x0.current = null;
      if (quadro.current) quadro.current.style.translate = "";
      if (Math.abs(dx) > 64) ir(dx < 0 ? 1 : -1);
    },
  };

  const f = idx === null ? null : fotos[idx];
  return (
    <dialog
      ref={dlg}
      className="sn-amp"
      aria-label="Cases, fotos e vídeos"
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("sn-amp__palco")) fechar();
      }}
    >
      {f && (
        <>
          <div className="sn-amp__topo">
            <p aria-live="polite">
              {pad(idx! + 1)} <span>/ {pad(total)}</span>
            </p>
            <button type="button" className="sn-amp__fechar" onClick={fechar} autoFocus>
              Fechar
            </button>
          </div>
          <div className="sn-amp__palco" {...toque} onPointerCancel={toque.onPointerUp}>
            <div ref={quadro} key={f.id} className="sn-amp__quadro" style={{ aspectRatio: `${f.largura} / ${f.altura}`, ["--ar" as string]: f.largura / f.altura }}>
              <Image src={f.src} alt={f.alt} width={f.largura} height={f.altura} sizes="(min-width: 900px) 60vw, 100vw" quality={85} />
              {f.ia && <span className="sn-selo sn-selo--amp">Ilustração gerada por IA · provisória</span>}
            </div>
          </div>
          {total > 1 && (
            <div className="sn-amp__nav">
              <button type="button" onClick={() => ir(-1)} aria-label="Imagem anterior">
                ←
              </button>
              <button type="button" onClick={() => ir(1)} aria-label="Próxima imagem">
                →
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
