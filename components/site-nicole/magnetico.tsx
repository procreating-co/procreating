"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hover magnético discreto: o botão acompanha o ponteiro em até ~6px e volta com mola.
 * Só com mouse e sem movimento reduzido; no toque, nada muda.
 */
export function Magnetico({ children, forca = 0.18 }: { children: ReactNode; forca?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * forca;
      const y = (e.clientY - (r.top + r.height / 2)) * forca * 1.4;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => (el.style.transform = `translate(${Math.max(-8, Math.min(8, x))}px, ${Math.max(-6, Math.min(6, y))}px)`));
    };
    const sair = () => {
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", sair);
    return () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", sair);
      cancelAnimationFrame(raf);
    };
  }, [forca]);
  return (
    <span ref={ref} className="sn-mag">
      {children}
    </span>
  );
}
