"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_VIDEO } from "./content";

type Conn = { saveData?: boolean; effectiveType?: string };

/**
 * Filme do hero. Ordem: HTML/CSS → pôster (servidor, LCP) → vídeo só após a hidratação,
 * apenas UMA orientação, nunca em economia de dados / 2G / movimento reduzido.
 * Só reproduz enquanto o hero está visível.
 */
export function HeroMedia() {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [tocando, setTocando] = useState(false);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: Conn }).connection;
    const economia = conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "");
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (economia || reduz) {
      document.querySelector(".nk")?.setAttribute("data-motion", "paused");
      return;
    }
    const retrato = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    const mp4 = (retrato ? HERO_VIDEO.vertical : HERO_VIDEO.horizontal).mp4;
    // O pôster já ocupa a tela: o filme só entra depois do carregamento e da hidratação,
    // em um momento ocioso, para não disputar a thread principal.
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
      const pausado = document.querySelector(".nk")?.getAttribute("data-motion") === "paused";
      if (e.isIntersecting && !pausado) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <div className="nk-hero__media" data-playing={tocando && !falhou ? "true" : undefined}>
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

/** Controle discreto do filme (pausar / reproduzir). */
export function MotionToggle() {
  const [pausado, setPausado] = useState(false);
  useEffect(() => {
    if (document.querySelector(".nk")?.getAttribute("data-motion") === "paused") setPausado(true);
  }, []);
  const alternar = () => {
    const root = document.querySelector(".nk");
    const v = document.querySelector<HTMLVideoElement>(".nk-hero__media video");
    const novo = !pausado;
    setPausado(novo);
    if (novo) {
      root?.setAttribute("data-motion", "paused");
      v?.pause();
    } else {
      root?.removeAttribute("data-motion");
      v?.play().catch(() => {});
    }
  };
  return (
    <button type="button" className="nk-pause" aria-pressed={pausado} onClick={alternar}>
      <span className="nk-pause__ico" aria-hidden="true" data-state={pausado ? "play" : "pause"} />
      <span className="nk-sr">{pausado ? "Reproduzir o filme" : "Pausar o filme"}</span>
    </button>
  );
}
