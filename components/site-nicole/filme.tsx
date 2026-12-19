"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_VIDEO } from "./conteudo";

type Conn = { saveData?: boolean; effectiveType?: string };
const raiz = () => document.querySelector<HTMLElement>(".sn");

/**
 * Filme do hero — o mesmo vídeo da LP (`/clientes/nicolekaspary/lp1`).
 * Pôster no servidor (LCP) → vídeo só depois do carregamento, em momento ocioso, apenas UMA
 * orientação; nunca em economia de dados, 2G ou movimento reduzido. Só toca enquanto visível.
 */
export function Filme() {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [tocando, setTocando] = useState(false);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: Conn }).connection;
    const economia = conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "");
    if (economia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raiz()?.setAttribute("data-filme", "pausado");
      return;
    }
    const mp4 = (window.matchMedia("(max-aspect-ratio: 1/1)").matches ? HERO_VIDEO.vertical : HERO_VIDEO.horizontal).mp4;
    let idle = 0;
    let timer = 0;
    const iniciar = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) idle = ric(() => setSrc(mp4), { timeout: 2000 });
      else timer = window.setTimeout(() => setSrc(mp4), 600);
    };
    if (document.readyState === "complete") iniciar();
    else window.addEventListener("load", iniciar, { once: true });
    return () => {
      window.removeEventListener("load", iniciar);
      if (idle) (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && raiz()?.getAttribute("data-filme") !== "pausado") v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <div className="sn-hero__midia" data-tocando={tocando && !falhou ? "" : undefined}>
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={HERO_VIDEO.vertical.poster} width={720} height={1280} />
        <img src={HERO_VIDEO.horizontal.poster} alt="" width={1280} height={720} fetchPriority="high" decoding="async" />
      </picture>
      {src && !falhou && (
        <video
          ref={ref}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          onPlaying={() => setTocando(true)}
          onError={() => setFalhou(true)}
        />
      )}
    </div>
  );
}

/** Pausar / reproduzir o filme (WCAG 2.2.2). */
export function PausarFilme() {
  const [pausado, setPausado] = useState(false);
  useEffect(() => {
    if (raiz()?.getAttribute("data-filme") === "pausado") setPausado(true);
  }, []);
  const alternar = () => {
    const v = document.querySelector<HTMLVideoElement>(".sn-hero__midia video");
    const novo = !pausado;
    setPausado(novo);
    if (novo) {
      raiz()?.setAttribute("data-filme", "pausado");
      v?.pause();
    } else {
      raiz()?.removeAttribute("data-filme");
      v?.play().catch(() => {});
    }
  };
  return (
    <button type="button" className="sn-pausa" aria-pressed={pausado} onClick={alternar}>
      <span className="sn-pausa__ico" aria-hidden="true" data-estado={pausado ? "play" : "pause"} />
      <span className="sn-sr">{pausado ? "Reproduzir o filme" : "Pausar o filme"}</span>
    </button>
  );
}
